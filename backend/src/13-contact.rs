//! Contact form validation.

use serde::{Deserialize, Serialize};

pub const MAX_NAME: usize = 100;
pub const MAX_EMAIL: usize = 254;
pub const MAX_SUBJECT: usize = 150;
pub const MIN_MESSAGE: usize = 10;
pub const MAX_MESSAGE: usize = 5000;

#[derive(Debug, Clone, Deserialize, Serialize)]
pub struct ContactRequest {
    #[serde(default)]
    pub name: String,
    #[serde(default)]
    pub email: String,
    #[serde(default)]
    pub subject: String,
    #[serde(default)]
    pub message: String,
    /// Honeypot field. Real users never fill it in.
    #[serde(default)]
    pub website: String,
}

#[derive(Debug, Clone, Serialize, PartialEq, Eq)]
pub struct FieldError {
    pub field: &'static str,
    pub message: String,
}

pub fn is_valid_email(email: &str) -> bool {
    if email.len() > MAX_EMAIL || email.chars().any(|c| c.is_whitespace()) {
        return false;
    }
    let Some((local, domain)) = email.split_once('@') else {
        return false;
    };
    if local.is_empty() || local.len() > 64 || domain.contains('@') {
        return false;
    }
    let labels: Vec<&str> = domain.split('.').collect();
    labels.len() >= 2
        && labels
            .iter()
            .all(|l| !l.is_empty() && !l.starts_with('-') && !l.ends_with('-'))
        && labels.last().map(|t| t.len() >= 2).unwrap_or(false)
}

/// Returns every problem found, so the UI can show all of them at once.
pub fn validate(req: &ContactRequest) -> Vec<FieldError> {
    let mut errors = Vec::new();
    let name = req.name.trim();
    let subject = req.subject.trim();
    let message = req.message.trim();

    if name.is_empty() {
        errors.push(FieldError { field: "name", message: "Name is required.".into() });
    } else if name.chars().count() > MAX_NAME {
        errors.push(FieldError { field: "name", message: format!("Name must be at most {MAX_NAME} characters.") });
    }
    if !is_valid_email(req.email.trim()) {
        errors.push(FieldError { field: "email", message: "Enter a valid email address.".into() });
    }
    if subject.chars().count() > MAX_SUBJECT {
        errors.push(FieldError { field: "subject", message: format!("Subject must be at most {MAX_SUBJECT} characters.") });
    }
    let len = message.chars().count();
    if len < MIN_MESSAGE {
        errors.push(FieldError { field: "message", message: format!("Message must be at least {MIN_MESSAGE} characters.") });
    } else if len > MAX_MESSAGE {
        errors.push(FieldError { field: "message", message: format!("Message must be at most {MAX_MESSAGE} characters.") });
    }
    errors
}

#[cfg(test)]
mod tests {
    use super::*;

    fn ok() -> ContactRequest {
        ContactRequest {
            name: "Sara".into(),
            email: "sara@example.com".into(),
            subject: "Hello".into(),
            message: "We would like to talk about a role.".into(),
            website: String::new(),
        }
    }

    #[test]
    fn accepts_valid_request() {
        assert!(validate(&ok()).is_empty());
    }

    #[test]
    fn rejects_bad_email() {
        for bad in ["", "no-at", "a@b", "a@@b.com", "a b@c.com", "@c.com", "a@-c.com"] {
            let mut r = ok();
            r.email = bad.into();
            assert!(validate(&r).iter().any(|e| e.field == "email"), "{bad}");
        }
    }

    #[test]
    fn rejects_short_message_and_empty_name() {
        let mut r = ok();
        r.name = "   ".into();
        r.message = "hi".into();
        let fields: Vec<_> = validate(&r).iter().map(|e| e.field).collect();
        assert_eq!(fields, vec!["name", "message"]);
    }

    #[test]
    fn rejects_overlong_message() {
        let mut r = ok();
        r.message = "x".repeat(MAX_MESSAGE + 1);
        assert!(validate(&r).iter().any(|e| e.field == "message"));
    }
}
