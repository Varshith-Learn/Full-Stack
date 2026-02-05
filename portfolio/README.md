# Developer Portfolio (Full-Stack)

A responsive full-stack portfolio web application with a semantic HTML/CSS/JavaScript frontend and a zero-dependency Python REST API + SQLite backend.

## Structure

- `frontend/index.html` — Semantic page layout with navigation, hero, skills, projects, and contact form
- `frontend/styles.css` — Responsive Grid/Flexbox layout with light/dark theme variables
- `frontend/app.js` — Dynamic rendering, category filtering, theme persistence, and form submission
- `backend/data.py` — Seed data and category filtering helpers for projects and skills
- `backend/db.py` — SQLite persistence for contact messages (`portfolio.db`)
- `backend/server.py` — Static file hosting + JSON REST API server
- `tests/test_backend.py` — `unittest` suite for filtering, validation, and SQLite storage

## Running Locally

From the `portfolio/` directory:

```bash
python backend/server.py
```

Then open `http://127.0.0.1:8000` in your browser. You can set a custom port with `PORT=3000`.

## API Endpoints

- `GET /api/health` — Health check (`{"status": "ok"}`)
- `GET /api/projects` — List all projects (supports `?category=full-stack|frontend|backend`)
- `GET /api/skills` — List grouped technical skills
- `POST /api/contact` — Validate and store a contact message (`name`, `email`, `subject`, `message`)
- `GET /api/messages` — Retrieve stored contact messages

## Running Tests

```bash
python -m unittest discover -s tests -v
```
