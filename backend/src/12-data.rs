//! Static portfolio content served by the API.

use serde::Serialize;

#[derive(Debug, Clone, Serialize)]
pub struct Profile {
    pub name: &'static str,
    pub title: &'static str,
    pub location: &'static str,
    pub summary: &'static str,
    pub highlights: &'static [&'static str],
    pub github: &'static str,
    pub strengths: &'static [&'static str],
    pub learning: &'static [Learning],
}

#[derive(Debug, Clone, Serialize)]
pub struct Learning {
    pub name: &'static str,
    pub provider: &'static str,
}

#[derive(Debug, Clone, Serialize)]
pub struct SkillGroup {
    pub category: &'static str,
    pub items: &'static [&'static str],
}

#[derive(Debug, Clone, Serialize)]
pub struct Project {
    pub slug: &'static str,
    pub name: &'static str,
    pub kind: &'static str,
    pub description: &'static str,
    pub stack: &'static [&'static str],
    pub visibility: &'static str,
    pub repo_url: Option<&'static str>,
}

pub fn profile() -> Profile {
    Profile {
        name: "Ahmed Salama",
        title: "Self-taught Full-Stack Developer",
        location: "Alexandria, Egypt (open to Cairo)",
        summary: "I taught myself to code while working full time in a professional kitchen. \
                  I build full-stack web apps from scratch, learn fast, and stay calm under pressure. \
                  I am looking for my first software role where I can keep growing on a real team.",
        highlights: &[
            "Full-stack apps with Next.js, React and TypeScript on the front end and Django on the back end",
            "Harvard CS50 and MIT web.lab completed on my own",
            "Two years of daily work under pressure in a fast-paced kitchen",
        ],
        github: "https://github.com/ahmedSalama101",
        strengths: &[
            "Fast learner",
            "Curious, with learning as a daily habit",
            "Works well under pressure",
            "Enjoys solving problems",
        ],
        learning: &[
            Learning { name: "CS50: Introduction to Computer Science", provider: "Harvard" },
            Learning { name: "web.lab: Web Programming", provider: "MIT" },
        ],
    }
}

pub fn skills() -> Vec<SkillGroup> {
    vec![
        SkillGroup {
            category: "Frontend",
            items: &["TypeScript", "React", "Next.js", "HTML", "CSS"],
        },
        SkillGroup {
            category: "Backend",
            items: &["Python", "Django", "Rust", "Axum", "REST APIs"],
        },
        SkillGroup {
            category: "Tooling",
            items: &["Git", "GitHub", "Docker"],
        },
        SkillGroup {
            category: "Foundations",
            items: &["Computer science basics", "Problem solving", "Web fundamentals"],
        },
    ]
}

pub fn projects() -> Vec<Project> {
    vec![
        Project {
            slug: "uruk",
            name: "Uruk",
            kind: "Personal project, front end",
            description: "A personal web application built with Next.js, React and TypeScript. \
                          The source code is private, so I am happy to walk through it live in an interview.",
            stack: &["Next.js", "React", "TypeScript"],
            visibility: "private",
            repo_url: None,
        },
        Project {
            slug: "pangea",
            name: "Pangea",
            kind: "Personal project, back end",
            description: "A personal back-end project built with Python and Django. \
                          The source code is private, so I am happy to walk through it live in an interview.",
            stack: &["Python", "Django"],
            visibility: "private",
            repo_url: None,
        },
        Project {
            slug: "ahmed-portfolio",
            name: "This portfolio",
            kind: "Open source, full stack",
            description: "The site you are looking at. A Next.js front end talks to a Rust (Axum) API \
                          that serves the content and validates the contact form. Runs with one Docker Compose command.",
            stack: &["Next.js", "TypeScript", "Rust", "Axum", "Docker"],
            visibility: "public",
            repo_url: Some("https://github.com/ahmedSalama101/ahmed-portfolio"),
        },
    ]
}
