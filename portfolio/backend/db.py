"""SQLite persistence layer for portfolio contact messages."""

from datetime import datetime, timezone
from pathlib import Path
import sqlite3

DEFAULT_DB_PATH = Path(__file__).resolve().parent / "portfolio.db"


def get_connection(db_path: Path | str = DEFAULT_DB_PATH) -> sqlite3.Connection:
    """Open a SQLite connection configured with row factory."""
    conn = sqlite3.connect(str(db_path))
    conn.row_factory = sqlite3.Row
    return conn


def init_db(db_path: Path | str = DEFAULT_DB_PATH) -> None:
    """Create the contact_messages table if it does not exist."""
    with get_connection(db_path) as conn:
        conn.execute(
            """
            CREATE TABLE IF NOT EXISTS contact_messages (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                email TEXT NOT NULL,
                subject TEXT NOT NULL,
                message TEXT NOT NULL,
                created_at TEXT NOT NULL
            )
            """
        )
        conn.commit()


def save_message(
    name: str,
    email: str,
    subject: str,
    message: str,
    db_path: Path | str = DEFAULT_DB_PATH,
) -> dict:
    """Persist a validated contact message and return the stored record."""
    init_db(db_path)
    created_at = datetime.now(timezone.utc).isoformat()
    with get_connection(db_path) as conn:
        cursor = conn.execute(
            """
            INSERT INTO contact_messages (name, email, subject, message, created_at)
            VALUES (?, ?, ?, ?, ?)
            """,
            (name, email, subject, message, created_at),
        )
        conn.commit()
        record_id = cursor.lastrowid

    return {
        "id": record_id,
        "name": name,
        "email": email,
        "subject": subject,
        "message": message,
        "created_at": created_at,
    }


def list_messages(db_path: Path | str = DEFAULT_DB_PATH) -> list[dict]:
    """Return all stored contact messages ordered newest first."""
    init_db(db_path)
    with get_connection(db_path) as conn:
        rows = conn.execute(
            """
            SELECT id, name, email, subject, message, created_at
            FROM contact_messages
            ORDER BY id DESC
            """
        ).fetchall()
    return [dict(row) for row in rows]
