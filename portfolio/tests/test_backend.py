"""Unit tests for the portfolio backend modules."""

from pathlib import Path
import sys
import tempfile
import unittest

PORTFOLIO_ROOT = Path(__file__).resolve().parent.parent
if str(PORTFOLIO_ROOT) not in sys.path:
    sys.path.insert(0, str(PORTFOLIO_ROOT))

from backend.data import get_projects, get_skills
from backend.db import init_db, list_messages, save_message
from backend.server import validate_contact_payload


class PortfolioBackendTests(unittest.TestCase):
    """Covers data filtering, payload validation, and SQLite persistence."""

    def test_get_projects_filters_by_category(self) -> None:
        all_projects = get_projects()
        backend_only = get_projects("backend")
        self.assertGreater(len(all_projects), len(backend_only))
        self.assertTrue(all(p["category"] == "backend" for p in backend_only))

    def test_get_skills_non_empty(self) -> None:
        skills = get_skills()
        self.assertGreaterEqual(len(skills), 3)
        self.assertTrue(all("group" in s and s["items"] for s in skills))

    def test_validate_contact_payload_rejects_invalid_inputs(self) -> None:
        cleaned, error = validate_contact_payload(
            {"name": "A", "email": "bad-email", "subject": "Hi", "message": "Short"}
        )
        self.assertIsNone(cleaned)
        self.assertIsNotNone(error)

    def test_validate_contact_payload_accepts_valid_input(self) -> None:
        cleaned, error = validate_contact_payload(
            {
                "name": " Varshith ",
                "email": "varshith@example.com",
                "subject": "Portfolio Inquiry",
                "message": "Interested in collaborating on a full-stack app.",
            }
        )
        self.assertIsNone(error)
        self.assertEqual(cleaned["name"], "Varshith")
        self.assertEqual(cleaned["email"], "varshith@example.com")

    def test_sqlite_save_and_list_messages(self) -> None:
        with tempfile.TemporaryDirectory() as tmp_dir:
            db_path = Path(tmp_dir) / "test_portfolio.db"
            init_db(db_path)

            saved = save_message(
                name="Alice",
                email="alice@example.com",
                subject="Hello",
                message="Testing SQLite persistence layer.",
                db_path=db_path,
            )
            messages = list_messages(db_path)

            self.assertEqual(len(messages), 1)
            self.assertEqual(messages[0]["id"], saved["id"])
            self.assertEqual(messages[0]["email"], "alice@example.com")


if __name__ == "__main__":
    unittest.main()
