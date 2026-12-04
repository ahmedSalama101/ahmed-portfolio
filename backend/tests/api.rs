use axum::{body::Body, http::{Request, StatusCode}};
use http_body_util::BodyExt;
use portfolio_api::{app, AppState};
use serde_json::{json, Value};
use tower::ServiceExt;

fn router() -> axum::Router {
    app(AppState::new(None, "me@example.com".into()), &["http://localhost:3000".into()])
}

async fn call(req: Request<Body>) -> (StatusCode, Value) {
    let res = router().oneshot(req).await.unwrap();
    let status = res.status();
    let bytes = res.into_body().collect().await.unwrap().to_bytes();
    (status, serde_json::from_slice(&bytes).unwrap_or(Value::Null))
}

fn post(body: &str) -> Request<Body> {
    Request::post("/api/contact").header("content-type", "application/json").body(Body::from(body.to_string())).unwrap()
}

#[tokio::test]
async fn health_ok() {
    let (s, v) = call(Request::get("/api/health").body(Body::empty()).unwrap()).await;
    assert_eq!(s, StatusCode::OK);
    assert_eq!(v["status"], "ok");
}

#[tokio::test]
async fn lists_projects_and_finds_by_slug() {
    let (s, v) = call(Request::get("/api/projects").body(Body::empty()).unwrap()).await;
    assert_eq!(s, StatusCode::OK);
    assert!(v.as_array().unwrap().len() >= 3);
    let (s, v) = call(Request::get("/api/projects/uruk").body(Body::empty()).unwrap()).await;
    assert_eq!(s, StatusCode::OK);
    assert_eq!(v["name"], "Uruk");
    let (s, _) = call(Request::get("/api/projects/nope").body(Body::empty()).unwrap()).await;
    assert_eq!(s, StatusCode::NOT_FOUND);
}

#[tokio::test]
async fn contact_accepts_valid() {
    let b = json!({"name":"Sara","email":"sara@example.com","subject":"Role","message":"We have an opening for you."}).to_string();
    let (s, v) = call(post(&b)).await;
    assert_eq!(s, StatusCode::ACCEPTED);
    assert_eq!(v["status"], "received");
}

#[tokio::test]
async fn contact_rejects_invalid_with_all_fields() {
    let (s, v) = call(post(r#"{"name":"","email":"bad","message":"hi"}"#)).await;
    assert_eq!(s, StatusCode::UNPROCESSABLE_ENTITY);
    assert_eq!(v["fields"].as_array().unwrap().len(), 3);
}

#[tokio::test]
async fn contact_rejects_malformed_json() {
    let (s, v) = call(post("{not json")).await;
    assert_eq!(s, StatusCode::BAD_REQUEST);
    assert_eq!(v["error"], "invalid_json");
}
