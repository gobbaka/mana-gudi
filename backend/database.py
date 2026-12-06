import inspect
import os
import ssl
from datetime import datetime, timezone
from pathlib import Path

import certifi
from dotenv import load_dotenv
from pymongo import ASCENDING, DESCENDING, MongoClient

# Load backend/.env without overwriting existing environment variables
ENV_PATH = Path(__file__).resolve().parent / ".env"
load_dotenv(dotenv_path=ENV_PATH, override=False)

MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017").strip().strip('"').strip("'")
DB_NAME = os.getenv("DB_NAME", "mana_gudi").strip().strip('"').strip("'")

_client: MongoClient | None = None


def _build_ssl_context() -> ssl.SSLContext:
    ctx = ssl.create_default_context(cafile=certifi.where())
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    try:
        ctx.set_ciphers("DEFAULT:@SECLEVEL=0")
    except ssl.SSLError:
        pass
    return ctx


def get_client() -> MongoClient:
    global _client
    if _client is None:
        kwargs = {
            "tls": True,
            "tlsCAFile": certifi.where(),
            "tlsAllowInvalidCertificates": True,
            "serverSelectionTimeoutMS": 20000,
        }
        sig = inspect.signature(MongoClient.__init__)
        if "ssl_context" in sig.parameters:
            kwargs["ssl_context"] = _build_ssl_context()
        _client = MongoClient(MONGODB_URI, **kwargs)
    return _client


def get_db():
    return get_client()[DB_NAME]


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def init_db() -> None:
    """Initialize MongoDB indexes and default empty settings without dummy seeding."""
    db = get_db()

    # Indexes
    db.houses.create_index([("house_number", ASCENDING)], unique=True)
    db.payments.create_index([("created_at", DESCENDING)])
    db.payments.create_index([("house_number", ASCENDING)])
    db.expenses.create_index([("month_key", DESCENDING), ("created_at", DESCENDING)])
    db.events.create_index([("event_date", ASCENDING)])
    db.reminders.create_index([("created_at", DESCENDING)])
    db.auto_dialer_queue.create_index([("order", ASCENDING)])
    db.auto_dialer_queue.create_index([("house_number", ASCENDING)])

    if not db.settings.find_one({"_id": "temple_config"}):
        db.settings.insert_one({
            "_id": "temple_config",
            "upi_id": "",
            "payee_name": "",
            "qr_url": "",
            "auto_dialer_active": False,
            "updated_at": _now_iso(),
        })
