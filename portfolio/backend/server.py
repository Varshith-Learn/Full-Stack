"""HTTP server serving the portfolio frontend and REST API endpoints."""

from functools import partial
from http import HTTPStatus
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
import json
import os
from pathlib import Path
import re
import sys
from urllib.parse import parse_qs, urlparse

PORTFOLIO_ROOT = Path(__file__).resolve().parent.parent
FRONTEND_DIR = PORTFOLIO_ROOT / "frontend"
MAX_BODY_BYTES = 65_536
EMAIL_PATTERN = re.compile(r"^[^\s@]+@[^\s@]+\.[^\s@]+$")

if str(PORTFOLIO_ROOT) not in sys.path:
    sys.path.insert(0, str(PORTFOLIO_ROOT))

from backend.data import get_projects, get_skills
from backend.db import init_db, list_messages, save_message


def validate_contact_payload(payload: dict) -> tuple[dict | None, str | None]:
    """Validate incoming contact JSON payload and return cleaned data or an error."""
    if not isinstance(payload, dict):
        return None, "Request body must be a JSON object."

    name = str(payload.get("name", "")).strip()
    email = str(payload.get("email", "")).strip()
    subject = str(payload.get("subject", "")).strip()
    message = str(payload.get("message", "")).strip()

    if not (2 <= len(name) <= 80):
        return None, "Name must be between 2 and 80 characters."
    if len(email) > 120 or not EMAIL_PATTERN.match(email):
        return None, "A valid email address is required."
    if not (3 <= len(subject) <= 120):
        return None, "Subject must be between 3 and 120 characters."
    if not (10 <= len(message) <= 2000):
        return None, "Message must be between 10 and 2000 characters."

    return {
        "name": name,
        "email": email,
        "subject": subject,
        "message": message,
    }, None


class PortfolioHandler(SimpleHTTPRequestHandler):
    """Serves frontend assets and handles /api/* requests."""

    def send_json(self, status: int, body: dict | list) -> None:
        encoded = json.dumps(body).encode("utf-8")
        self.send_response(status)
        self.send_header("Content-Type", "application/json; charset=utf-8")
        self.send_header("X-Content-Type-Options", "nosniff")
        self.send_header("Content-Length", str(len(encoded)))
        self.end_headers()
        self.wfile.write(encoded)

    def do_GET(self) -> None:
        parsed = urlparse(self.path)
        if parsed.path == "/api/health":
            self.send_json(HTTPStatus.OK, {"status": "ok"})
            return

        if parsed.path == "/api/projects":
            params = parse_qs(parsed.query)
            category = params.get("category", [None])[0]
            self.send_json(HTTPStatus.OK, {"projects": get_projects(category)})
            return

        if parsed.path == "/api/skills":
            self.send_json(HTTPStatus.OK, {"skills": get_skills()})
            return

        if parsed.path == "/api/messages":
            messages = list_messages()
            self.send_json(HTTPStatus.OK, {"count": len(messages), "messages": messages})
            return

        if parsed.path.startswith("/api/"):
            self.send_json(HTTPStatus.NOT_FOUND, {"error": "Endpoint not found."})
            return

        if parsed.path == "/":
            self.path = "/index.html"
        super().do_GET()

    def do_POST(self) -> None:
        parsed = urlparse(self.path)
        if parsed.path != "/api/contact":
            self.send_json(HTTPStatus.NOT_FOUND, {"error": "Endpoint not found."})
            return

        try:
            length = int(self.headers.get("Content-Length", "0"))
        except ValueError:
            self.send_json(HTTPStatus.BAD_REQUEST, {"error": "Invalid Content-Length header."})
            return

        if length <= 0:
            self.send_json(HTTPStatus.BAD_REQUEST, {"error": "Request body cannot be empty."})
            return
        if length > MAX_BODY_BYTES:
            self.send_json(HTTPStatus.REQUEST_ENTITY_TOO_LARGE, {"error": "Payload exceeds 64 KB limit."})
            return

        raw = self.rfile.read(length)
        try:
            payload = json.loads(raw.decode("utf-8"))
        except (UnicodeDecodeError, json.JSONDecodeError):
            self.send_json(HTTPStatus.BAD_REQUEST, {"error": "Malformed JSON payload."})
            return

        cleaned, error = validate_contact_payload(payload)
        if error:
            self.send_json(HTTPStatus.BAD_REQUEST, {"error": error})
            return

        saved = save_message(**cleaned)
        self.send_json(
            HTTPStatus.CREATED,
            {"message": "Thanks! Your message has been received.", "record": saved},
        )


def run_server(host: str = "127.0.0.1", port: int = 8000) -> None:
    """Initialize SQLite storage and start the HTTP server."""
    init_db()
    handler = partial(PortfolioHandler, directory=str(FRONTEND_DIR))
    server = ThreadingHTTPServer((host, port), handler)
    print(f"Portfolio server running at http://{host}:{port}")
    try:
        server.serve_forever()
    except KeyboardInterrupt:
        print("\nShutting down server...")
    finally:
        server.server_close()


if __name__ == "__main__":
    port = int(os.environ.get("PORT", "8000"))
    run_server(port=port)
