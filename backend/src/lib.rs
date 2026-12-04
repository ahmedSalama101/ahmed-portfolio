pub mod contact;
pub mod data;

use std::sync::{
    atomic::{AtomicU64, Ordering},
    Arc,
};

use axum::{
    extract::{DefaultBodyLimit, State},
    http::{header, Method, StatusCode},
    response::{IntoResponse, Response},
    routing::{get, post},
    Json, Router,
};
use serde::Serialize;
use serde_json::json;
use tokio::{io::AsyncWriteExt, sync::Mutex};
use tower_http::{cors::CorsLayer, trace::TraceLayer};

use contact::{validate, ContactRequest};

#[derive(Clone)]
pub struct AppState {
    /// Optional JSON Lines file where accepted messages are appended.
    pub inbox_path: Option<Arc<str>>,
    pub received: Arc<AtomicU64>,
    write_lock: Arc<Mutex<()>>,
    contact_email: Arc<str>,
    /// Also write each accepted message to the log (useful on hosts without disk).
    log_messages: bool,
}

impl AppState {
    pub fn new(inbox_path: Option<String>, contact_email: String) -> Self {
        let log_messages = std::env::var("LOG_MESSAGES").map(|v| v == "true").unwrap_or(false);
        Self {
            inbox_path: inbox_path.map(Into::into),
            received: Arc::new(AtomicU64::new(0)),
            write_lock: Arc::new(Mutex::new(())),
            contact_email: contact_email.into(),
            log_messages,
        }
    }
}

pub fn app(state: AppState, allowed_origins: &[String]) -> Router {
    let origins: Vec<_> = allowed_origins
        .iter()
        .filter_map(|o| o.parse().ok())
        .collect();
    let cors = CorsLayer::new()
        .allow_origin(origins)
        .allow_methods([Method::GET, Method::POST, Method::OPTIONS])
        .allow_headers([header::CONTENT_TYPE]);

    Router::new()
        .route("/api/health", get(health))
        .route("/api/profile", get(profile))
        .route("/api/skills", get(skills))
        .route("/api/projects", get(projects))
        .route("/api/projects/:slug", get(project_by_slug))
        .route("/api/contact", post(contact))
        .layer(DefaultBodyLimit::max(32 * 1024))
        .layer(cors)
        .layer(TraceLayer::new_for_http())
        .with_state(state)
}

async fn health() -> impl IntoResponse {
    Json(json!({ "status": "ok", "service": "portfolio-api", "version": env!("CARGO_PKG_VERSION") }))
}

async fn profile(State(s): State<AppState>) -> impl IntoResponse {
    let mut v = serde_json::to_value(data::profile()).unwrap_or_default();
    v["contact_email"] = json!(s.contact_email.as_ref());
    Json(v)
}

async fn skills() -> impl IntoResponse {
    Json(data::skills())
}

async fn projects() -> impl IntoResponse {
    Json(data::projects())
}

async fn project_by_slug(axum::extract::Path(slug): axum::extract::Path<String>) -> Response {
    match data::projects().into_iter().find(|p| p.slug == slug) {
        Some(p) => Json(p).into_response(),
        None => (StatusCode::NOT_FOUND, Json(json!({ "error": "project not found" }))).into_response(),
    }
}

#[derive(Serialize)]
struct Accepted {
    status: &'static str,
    message: &'static str,
}

async fn contact(State(s): State<AppState>, payload: Result<Json<ContactRequest>, axum::extract::rejection::JsonRejection>) -> Response {
    let Json(req) = match payload {
        Ok(p) => p,
        Err(_) => {
            return (
                StatusCode::BAD_REQUEST,
                Json(json!({ "error": "invalid_json", "message": "Request body must be valid JSON." })),
            )
                .into_response()
        }
    };

    let ok = Accepted { status: "received", message: "Thanks, your message was sent." };

    // Honeypot: pretend success so bots learn nothing.
    if !req.website.trim().is_empty() {
        return (StatusCode::ACCEPTED, Json(ok)).into_response();
    }

    let errors = validate(&req);
    if !errors.is_empty() {
        return (
            StatusCode::UNPROCESSABLE_ENTITY,
            Json(json!({ "error": "validation_failed", "fields": errors })),
        )
            .into_response();
    }

    s.received.fetch_add(1, Ordering::Relaxed);
    tracing::info!(from = %req.email.trim(), "contact message accepted");
    if s.log_messages {
        tracing::info!(
            name = %req.name.trim(),
            email = %req.email.trim(),
            subject = %req.subject.trim(),
            message = %req.message.trim(),
            "contact message content"
        );
    }

    if let Some(path) = &s.inbox_path {
        let line = json!({
            "name": req.name.trim(),
            "email": req.email.trim(),
            "subject": req.subject.trim(),
            "message": req.message.trim(),
        })
        .to_string();
        let _guard = s.write_lock.lock().await;
        let res = async {
            let mut f = tokio::fs::OpenOptions::new().create(true).append(true).open(path.as_ref()).await?;
            f.write_all(line.as_bytes()).await?;
            f.write_all(b"\n").await
        }
        .await;
        if let Err(e) = res {
            tracing::error!(error = %e, "could not store contact message");
            return (
                StatusCode::INTERNAL_SERVER_ERROR,
                Json(json!({ "error": "storage_failed", "message": "Could not save your message. Please email directly." })),
            )
                .into_response();
        }
    }

    (StatusCode::ACCEPTED, Json(ok)).into_response()
}
