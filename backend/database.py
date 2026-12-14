import os
import sqlite3
from datetime import datetime, timezone
from pathlib import Path

from dotenv import load_dotenv

# Load backend/.env without overwriting existing environment variables
ENV_PATH = Path(__file__).resolve().parent / ".env"
load_dotenv(dotenv_path=ENV_PATH, override=False)

BASE_DIR = Path(__file__).resolve().parent
DB_PATH = Path(os.getenv("SQLITE_DB_PATH", str(BASE_DIR / "mana_gudi.db")))


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def get_conn() -> sqlite3.Connection:
    conn = sqlite3.connect(str(DB_PATH), check_same_thread=False, timeout=15.0)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL;")
    conn.execute("PRAGMA foreign_keys=ON;")
    return conn


def row_to_dict(row: sqlite3.Row | None) -> dict | None:
    if row is None:
        return None
    d = dict(row)
    if "id" in d and d["id"] is not None:
        d["id"] = str(d["id"])
    return d


def init_db() -> None:
    """Initialize SQLite schema cleanly with zero dummy/test seed data."""
    conn = get_conn()
    try:
        conn.executescript(
            """
            CREATE TABLE IF NOT EXISTS settings (
                id TEXT PRIMARY KEY,
                upi_id TEXT NOT NULL DEFAULT '',
                payee_name TEXT NOT NULL DEFAULT '',
                qr_url TEXT NOT NULL DEFAULT '',
                caller_phone TEXT NOT NULL DEFAULT '',
                test_receiver_phone TEXT NOT NULL DEFAULT '',
                auto_dialer_active INTEGER NOT NULL DEFAULT 0,
                updated_at TEXT
            );

            CREATE TABLE IF NOT EXISTS houses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                house_number INTEGER UNIQUE NOT NULL,
                house_code TEXT NOT NULL,
                resident_name TEXT NOT NULL,
                resident_name_te TEXT,
                phone TEXT,
                status TEXT NOT NULL DEFAULT 'pending',
                plan_type TEXT,
                paid_until TEXT,
                last_paid_amount INTEGER NOT NULL DEFAULT 0,
                last_payment_mode TEXT,
                last_paid_at TEXT,
                created_at TEXT,
                updated_at TEXT
            );

            CREATE TABLE IF NOT EXISTS payments (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                house_number INTEGER NOT NULL,
                house_code TEXT NOT NULL,
                resident_name TEXT NOT NULL,
                resident_name_te TEXT,
                amount INTEGER NOT NULL,
                payment_mode TEXT NOT NULL,
                collected_by TEXT,
                month_label TEXT,
                notes TEXT,
                upi_ref TEXT NOT NULL DEFAULT '',
                status TEXT NOT NULL DEFAULT 'paid',
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS expenses (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                where_it_went TEXT NOT NULL,
                where_it_went_te TEXT,
                amount INTEGER NOT NULL,
                why TEXT NOT NULL,
                why_te TEXT,
                source TEXT NOT NULL DEFAULT 'cash',
                bill_url TEXT NOT NULL DEFAULT '',
                status TEXT NOT NULL DEFAULT 'logged',
                submitted_by TEXT,
                logged_by TEXT,
                month_key TEXT,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS events (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                title TEXT NOT NULL,
                title_te TEXT,
                event_type TEXT NOT NULL DEFAULT 'pooja',
                event_date TEXT NOT NULL,
                event_time TEXT NOT NULL,
                location TEXT,
                description TEXT,
                description_te TEXT,
                created_by TEXT,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS reminders (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                house_number INTEGER NOT NULL,
                house_code TEXT,
                phone TEXT,
                script_te TEXT,
                mode TEXT,
                audio_generated INTEGER DEFAULT 0,
                auto_call INTEGER DEFAULT 0,
                call_status TEXT,
                call_sid TEXT,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS auto_dialer_queue (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                order_idx INTEGER NOT NULL,
                house_number INTEGER NOT NULL UNIQUE,
                house_id TEXT NOT NULL,
                resident_name TEXT,
                resident_name_te TEXT,
                receiver_phone TEXT,
                audio_url TEXT,
                script_te TEXT,
                status TEXT NOT NULL DEFAULT 'queued',
                retry_count INTEGER NOT NULL DEFAULT 0,
                started_at TEXT,
                completed_at TEXT,
                created_at TEXT,
                updated_at TEXT
            );

            CREATE TABLE IF NOT EXISTS vapid_keys (
                id TEXT PRIMARY KEY,
                public_key TEXT NOT NULL,
                private_pem TEXT NOT NULL,
                created_at TEXT
            );

            CREATE TABLE IF NOT EXISTS push_subscriptions (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                house_number INTEGER,
                phone TEXT,
                endpoint TEXT UNIQUE NOT NULL,
                p256dh TEXT NOT NULL,
                auth TEXT NOT NULL,
                user_agent TEXT,
                created_at TEXT NOT NULL,
                updated_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS notifications (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                target_scope TEXT NOT NULL,
                target_house_number INTEGER,
                notif_type TEXT NOT NULL,
                title TEXT NOT NULL,
                body TEXT NOT NULL,
                url TEXT NOT NULL DEFAULT '/',
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS role_sessions (
                token TEXT PRIMARY KEY,
                role TEXT NOT NULL,
                created_at TEXT NOT NULL,
                expires_at TEXT NOT NULL,
                revoked INTEGER NOT NULL DEFAULT 0
            );

            CREATE TABLE IF NOT EXISTS audit_logs (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                actor_role TEXT NOT NULL,
                action TEXT NOT NULL,
                target_type TEXT NOT NULL,
                target_id TEXT NOT NULL,
                details TEXT,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS committees (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                role_title TEXT NOT NULL,
                phone TEXT,
                term_start TEXT,
                term_end TEXT,
                is_active INTEGER NOT NULL DEFAULT 1,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS staff_volunteers (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT NOT NULL,
                role_type TEXT NOT NULL,
                phone TEXT,
                assigned_area TEXT,
                is_active INTEGER NOT NULL DEFAULT 1,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS devotees (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                house_number INTEGER NOT NULL,
                full_name TEXT NOT NULL,
                full_name_te TEXT,
                phone TEXT,
                relation TEXT,
                is_primary INTEGER NOT NULL DEFAULT 0,
                created_at TEXT NOT NULL
            );

            CREATE TABLE IF NOT EXISTS expense_categories (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                name TEXT UNIQUE NOT NULL,
                name_te TEXT,
                is_active INTEGER NOT NULL DEFAULT 1
            );

            CREATE TABLE IF NOT EXISTS receipt_counters (
                year INTEGER PRIMARY KEY,
                last_seq INTEGER NOT NULL DEFAULT 0
            );

            CREATE TABLE IF NOT EXISTS gallery_photos (
                id INTEGER PRIMARY KEY AUTOINCREMENT,
                image_url TEXT NOT NULL,
                caption TEXT NOT NULL DEFAULT '',
                uploaded_by TEXT NOT NULL DEFAULT 'Temple Organizer',
                created_at TEXT NOT NULL
            );

            CREATE INDEX IF NOT EXISTS idx_houses_num ON houses(house_number);
            CREATE INDEX IF NOT EXISTS idx_payments_created ON payments(created_at DESC);
            CREATE INDEX IF NOT EXISTS idx_payments_house ON payments(house_number);
            CREATE INDEX IF NOT EXISTS idx_expenses_month ON expenses(month_key DESC, created_at DESC);
            CREATE INDEX IF NOT EXISTS idx_events_date ON events(event_date ASC);
            CREATE INDEX IF NOT EXISTS idx_push_house ON push_subscriptions(house_number);
            CREATE INDEX IF NOT EXISTS idx_notif_target ON notifications(target_scope, target_house_number);
            """
        )
        cur = conn.execute("SELECT id FROM settings WHERE id = 'temple_config'")
        if cur.fetchone() is None:
            conn.execute(
                """
                INSERT INTO settings (id, upi_id, payee_name, qr_url, caller_phone, test_receiver_phone, auto_dialer_active, updated_at)
                VALUES ('temple_config', '', '', '', '', '', 0, ?)
                """,
                (_now_iso(),),
            )
        # Seed default expense categories cleanly
        default_categories = [
            ("Pooja Samagri", "పూజా సామగ్రి"),
            ("Annadanam", "అన్నదానం"),
            ("Electricity & Water", "విద్యుత్ & నీరు"),
            ("Maintenance & Repairs", "నిర్వహణ & మరమ్మతులు"),
            ("Festival Arrangements", "ఉత్సవ ఏర్పాట్లు"),
            ("Priest Dakshina", "అర్చక దక్షిణ"),
            ("Other", "ఇతర ఖర్చులు"),
        ]
        conn.executemany(
            "INSERT OR IGNORE INTO expense_categories (name, name_te, is_active) VALUES (?, ?, 1)",
            default_categories,
        )

        # Safe schema migration for existing SQLite DBs
        pay_cols = {r[1] for r in conn.execute("PRAGMA table_info(payments)").fetchall()}
        if "upi_ref" not in pay_cols:
            conn.execute("ALTER TABLE payments ADD COLUMN upi_ref TEXT NOT NULL DEFAULT ''")
        if "status" not in pay_cols:
            conn.execute("ALTER TABLE payments ADD COLUMN status TEXT NOT NULL DEFAULT 'paid'")
        if "receipt_number" not in pay_cols:
            conn.execute("ALTER TABLE payments ADD COLUMN receipt_number TEXT NOT NULL DEFAULT ''")

        exp_cols = {r[1] for r in conn.execute("PRAGMA table_info(expenses)").fetchall()}
        if "category_id" not in exp_cols:
            conn.execute("ALTER TABLE expenses ADD COLUMN category_id INTEGER")

        conn.commit()
    finally:
        conn.close()


def generate_receipt_number(conn: sqlite3.Connection) -> str:
    """Atomically increment receipt_counters for the current year and return MG-YYYY-XXXX."""
    year = datetime.now(timezone.utc).year
    conn.execute(
        """
        INSERT INTO receipt_counters (year, last_seq) VALUES (?, 1)
        ON CONFLICT(year) DO UPDATE SET last_seq = last_seq + 1
        """,
        (year,),
    )
    seq = conn.execute("SELECT last_seq FROM receipt_counters WHERE year = ?", (year,)).fetchone()[0]
    return f"MG-{year}-{seq:04d}"
