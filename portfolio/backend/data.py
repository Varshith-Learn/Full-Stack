"""Seed data for portfolio projects and technical skills."""

PROJECTS = [
    {
        "id": "portfolio-platform",
        "title": "Full-Stack Developer Portfolio",
        "summary": (
            "Responsive portfolio web app powered by a custom Python HTTP server "
            "and SQLite contact-message persistence."
        ),
        "category": "full-stack",
        "tech_stack": ["HTML5", "CSS3", "JavaScript", "Python", "SQLite"],
        "repo_url": "https://github.com/Varshith-Learn/Full-Stack",
        "featured": True,
    },
    {
        "id": "task-tracker-api",
        "title": "RESTful Task Tracker API",
        "summary": (
            "Lightweight task management service with filtering, status updates, "
            "and structured JSON validation."
        ),
        "category": "backend",
        "tech_stack": ["Python", "SQLite", "REST", "Unittest"],
        "repo_url": "https://github.com/Varshith-Learn/Full-Stack",
        "featured": True,
    },
    {
        "id": "analytics-dashboard-ui",
        "title": "Metrics Dashboard Interface",
        "summary": (
            "Accessible multi-card dashboard featuring CSS Grid layouts, "
            "theme switching, and live filtering."
        ),
        "category": "frontend",
        "tech_stack": ["HTML5", "CSS Grid", "JavaScript", "ARIA"],
        "repo_url": "https://github.com/Varshith-Learn/Full-Stack",
        "featured": False,
    },
    {
        "id": "expense-ledger",
        "title": "Personal Expense Ledger",
        "summary": (
            "End-to-end budget tracker supporting categorized transactions, "
            "monthly summaries, and CSV export."
        ),
        "category": "full-stack",
        "tech_stack": ["JavaScript", "Python", "SQLite", "CSS3"],
        "repo_url": "https://github.com/Varshith-Learn/Full-Stack",
        "featured": True,
    },
]

SKILLS = [
    {
        "group": "Frontend",
        "items": ["Semantic HTML5", "Modern CSS3", "Responsive Grid", "JavaScript (ES2023)", "Accessibility"],
    },
    {
        "group": "Backend",
        "items": ["Python", "REST API Design", "HTTP Semantics", "Input Validation", "Authentication"],
    },
    {
        "group": "Data & Tooling",
        "items": ["SQLite", "SQL Queries", "Git & GitHub", "Unit Testing", "CI Workflows"],
    },
]


def get_projects(category: str | None = None) -> list[dict]:
    """Return portfolio projects, optionally filtered by category."""
    if not category or category.lower() == "all":
        return list(PROJECTS)
    normalized = category.strip().lower()
    return [p for p in PROJECTS if p["category"] == normalized]


def get_skills() -> list[dict]:
    """Return grouped technical skills."""
    return list(SKILLS)
