import hmac
import os
import re
import secrets
import sqlite3
import time
import uuid
from collections import defaultdict
from contextlib import asynccontextmanager
from datetime import datetime, timedelta, timezone
from pathlib import Path
from typing import Literal, Optional

from fastapi import Depends, FastAPI, File, Form, Header, HTTPException, Query, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field

from database import DB_PATH, generate_receipt_number, get_conn, init_db, row_to_dict
from push_utils import get_or_create_vapid_keys, send_web_push

BASE_DIR = Path(__file__).resolve().parent
FRONTEND_DIR = BASE_DIR.parent / "frontend"
UPLOADS_DIR = BASE_DIR / "uploads"
AUDIO_DIR = UPLOADS_DIR / "voice_reminders"
UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
AUDIO_DIR.mkdir(parents=True, exist_ok=True)


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


_FAILED_LOGIN_ATTEMPTS: dict[str, list[float]] = defaultdict(list)
_RATE_LIMIT_MAX_FAILS = 5
_RATE_LIMIT_WINDOW_SEC = 300


def log_audit(
    conn: sqlite3.Connection,
    actor_role: str,
    action: str,
    target_type: str,
    target_id: str,
    details: str = "",
) -> None:
    conn.execute(
        """
        INSERT INTO audit_logs (actor_role, action, target_type, target_id, details, created_at)
        VALUES (?, ?, ?, ?, ?, ?)
        """,
        (actor_role, action, target_type, str(target_id), details, _now_iso()),
    )


def _get_session_role(conn: sqlite3.Connection, token: Optional[str]) -> Optional[str]:
    if not token:
        return None
    row = conn.execute(
        "SELECT role, expires_at, revoked FROM role_sessions WHERE token = ?",
        (token.strip(),),
    ).fetchone()
    if not row or row["revoked"]:
        return None
    if row["expires_at"] <= _now_iso():
        return None
    return row["role"]


def require_role(*allowed_roles: str):
    def _dep(x_role_token: Optional[str] = Header(default=None, alias="X-Role-Token")) -> str:
        if not x_role_token:
            raise HTTPException(status_code=401, detail="Missing role token")
        init_db()
        conn = get_conn()
        try:
            role = _get_session_role(conn, x_role_token)
        finally:
            conn.close()
        if not role:
            raise HTTPException(status_code=401, detail="Invalid or expired role session")
        if role not in allowed_roles:
            raise HTTPException(status_code=403, detail="Insufficient role permissions")
        return role

    return _dep


def _validate_file_magic(content: bytes, allow_pdf: bool = False) -> str:
    if content.startswith(b"\x89PNG\r\n\x1a\n"):
        return ".png"
    if content.startswith(b"\xff\xd8\xff"):
        return ".jpg"
    if len(content) >= 12 and content[:4] == b"RIFF" and content[8:12] == b"WEBP":
        return ".webp"
    if allow_pdf and content.startswith(b"%PDF-"):
        return ".pdf"
    allowed = "PNG, JPEG, WEBP, or PDF" if allow_pdf else "PNG, JPEG, or WEBP"
    raise HTTPException(status_code=400, detail=f"Invalid file signature. Allowed formats: {allowed}")


@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        init_db()
        print(f"[Mana Gudi] SQLite database initialized successfully ({DB_PATH.name}).")
    except Exception as exc:
        print(f"[Mana Gudi] ERROR: SQLite init failed on startup: {exc}")
    yield


app = FastAPI(title="Mana Gudi API", version="1.0.0", lifespan=lifespan)


@app.exception_handler(sqlite3.Error)
async def sqlite_exception_handler(request: Request, exc: sqlite3.Error):
    return JSONResponse(
        status_code=503,
        content={"detail": "Database connection unavailable", "error": str(exc)},
    )


app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=False,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.mount("/uploads", StaticFiles(directory=str(UPLOADS_DIR)), name="uploads")


# ---------- Pydantic Models ----------

class HouseUpdate(BaseModel):
    resident_name: Optional[str] = None
    resident_name_te: Optional[str] = None
    phone: Optional[str] = None
    status: Optional[Literal["paid", "pending"]] = None


class PaymentCreate(BaseModel):
    house_number: int = Field(..., ge=1)
    amount: int = Field(..., ge=50)
    payment_mode: Literal["cash", "upi"] = "cash"
    collected_by: str = "Temple Organizer"
    notes: str = ""
    upi_ref: str = ""
    status: Optional[Literal["paid", "verification_pending"]] = None


class DevoteeLoginRequest(BaseModel):
    name: str = Field(..., min_length=2)
    phone: str = Field(..., min_length=10)


class ExpenseCreate(BaseModel):
    where_it_went: str = Field(..., min_length=2)
    where_it_went_te: str = ""
    amount: int = Field(..., ge=1)
    why: str = ""
    why_te: str = ""
    source: str = "cash"
    bill_url: str = ""
    status: Literal["logged", "pending_review"] = "logged"
    submitted_by: str = "Temple Organizer"
    logged_by: str = "Temple Organizer"
    month_key: Optional[str] = None
    category_id: Optional[int] = None


class ExpenseApprove(BaseModel):
    where_it_went: Optional[str] = None
    amount: Optional[int] = Field(default=None, ge=1)
    why: Optional[str] = None
    source: Literal["cash", "bank"] = "cash"
    bill_url: Optional[str] = None
    logged_by: str = "Account Writer"
    category_id: Optional[int] = None


class EventCreate(BaseModel):
    title: str = Field(..., min_length=2)
    title_te: str = ""
    event_type: Literal["pooja", "bhajan", "festival", "annadanam"] = "pooja"
    event_date: str
    event_time: str
    location: str = "Main Sanctum, Mana Gudi"
    description: str = ""
    description_te: str = ""
    created_by: str = "Temple Organizer"


class VoiceReminderRequest(BaseModel):
    house_number: int = Field(..., ge=1, le=100)


class AutoDialerCompleteRequest(BaseModel):
    status: Literal["completed", "retry"] = "completed"
    notes: str = ""


class RoleLoginRequest(BaseModel):
    role: Literal["role1", "role2"]
    pin: str = Field(..., min_length=4, max_length=12)


class DevoteeCreate(BaseModel):
    house_number: int = Field(..., ge=1)
    full_name: str = Field(..., min_length=2)
    full_name_te: str = ""
    phone: str = ""
    relation: str = "Member"
    is_primary: int = 0


class CommitteeCreate(BaseModel):
    name: str = Field(..., min_length=2)
    role_title: str = Field(..., min_length=2)
    phone: str = ""
    term_start: str = ""
    term_end: str = ""


class StaffCreate(BaseModel):
    name: str = Field(..., min_length=2)
    role_type: str = Field(..., min_length=2)
    phone: str = ""
    assigned_area: str = ""


class EventUpdate(BaseModel):
    title: Optional[str] = None
    title_te: Optional[str] = None
    event_type: Optional[Literal["pooja", "bhajan", "festival", "annadanam"]] = None
    event_date: Optional[str] = None
    event_time: Optional[str] = None
    location: Optional[str] = None
    description: Optional[str] = None
    description_te: Optional[str] = None


class GalleryPhotoCreate(BaseModel):
    image_url: str = Field(..., min_length=1)
    caption: str = ""


class SmsReminderLogRequest(BaseModel):
    house_number: int = Field(..., ge=1)
    mode: str = "direct_sms"


# ---------- Auth & Config Routes ----------

@app.post("/api/auth/role-login")
def role_login(payload: RoleLoginRequest, request: Request):
    init_db()
    client_ip = (request.client.host if request.client else "") or "unknown"
    now_ts = time.time()
    recent_fails = [t for t in _FAILED_LOGIN_ATTEMPTS[client_ip] if now_ts - t < _RATE_LIMIT_WINDOW_SEC]
    _FAILED_LOGIN_ATTEMPTS[client_ip] = recent_fails
    if len(recent_fails) >= _RATE_LIMIT_MAX_FAILS:
        raise HTTPException(status_code=429, detail="Too many failed PIN attempts. Try again in 5 minutes.")

    expected_pin = (
        (os.getenv("ORGANIZER_PIN") or "1346").strip()
        if payload.role == "role1"
        else (os.getenv("ACCOUNTS_PIN") or "1436").strip()
    )
    if not hmac.compare_digest(payload.pin.strip(), expected_pin):
        _FAILED_LOGIN_ATTEMPTS[client_ip].append(now_ts)
        raise HTTPException(status_code=401, detail="Invalid PIN")

    _FAILED_LOGIN_ATTEMPTS.pop(client_ip, None)
    token = secrets.token_urlsafe(32)
    now_dt = datetime.now(timezone.utc)
    expires_dt = now_dt + timedelta(hours=12)

    conn = get_conn()
    try:
        conn.execute(
            "DELETE FROM role_sessions WHERE expires_at <= ? OR revoked = 1",
            (now_dt.isoformat(),),
        )
        conn.execute(
            """
            INSERT INTO role_sessions (token, role, created_at, expires_at, revoked)
            VALUES (?, ?, ?, ?, 0)
            """,
            (token, payload.role, now_dt.isoformat(), expires_dt.isoformat()),
        )
        log_audit(conn, payload.role, "role_login", "session", payload.role, f"ip={client_ip}")
        conn.commit()
        return {"token": token, "role": payload.role}
    finally:
        conn.close()


@app.post("/api/auth/role-logout")
def role_logout(x_role_token: Optional[str] = Header(default=None, alias="X-Role-Token")):
    if not x_role_token:
        return {"message": "Logged out"}
    init_db()
    conn = get_conn()
    try:
        conn.execute("UPDATE role_sessions SET revoked = 1 WHERE token = ?", (x_role_token.strip(),))
        conn.commit()
        return {"message": "Logged out"}
    finally:
        conn.close()


@app.get("/api/auth/me")
def get_current_role_session(current_role: str = Depends(require_role("role1", "role2"))):
    return {"role": current_role, "authenticated": True}


@app.get("/api/audit-logs")
def list_audit_logs(current_role: str = Depends(require_role("role1", "role2"))):
    init_db()
    conn = get_conn()
    try:
        rows = conn.execute(
            "SELECT * FROM audit_logs ORDER BY id DESC LIMIT 50"
        ).fetchall()
        return {"logs": [row_to_dict(r) for r in rows]}
    finally:
        conn.close()


@app.post("/api/auth/devotee-login")
def devotee_login(payload: DevoteeLoginRequest):
    """Register or log in a devotee/house by Name and 10-digit Indian phone number."""
    init_db()
    digits = re.sub(r"\D", "", payload.phone)
    if len(digits) == 12 and digits.startswith("91"):
        digits = digits[2:]
    if len(digits) != 10 or digits[0] not in "6789":
        raise HTTPException(status_code=400, detail="Enter a valid 10-digit Indian mobile number")

    normalized_phone = f"+91{digits}"
    name_clean = payload.name.strip()
    now = _now_iso()

    conn = get_conn()
    try:
        row = conn.execute(
            "SELECT * FROM houses WHERE phone IN (?, ?)",
            (normalized_phone, digits),
        ).fetchone()

        if row:
            existing = row_to_dict(row)
            if not (existing.get("resident_name") or "").strip() and name_clean:
                conn.execute(
                    "UPDATE houses SET resident_name = ?, resident_name_te = COALESCE(NULLIF(resident_name_te, ''), ?), updated_at = ? WHERE id = ?",
                    (name_clean, name_clean, now, int(existing["id"])),
                )
                conn.commit()
                row = conn.execute("SELECT * FROM houses WHERE id = ?", (int(existing["id"]),)).fetchone()
                existing = row_to_dict(row)
            return {"house": existing, "is_new": False}

        max_row = conn.execute("SELECT MAX(house_number) AS max_num FROM houses").fetchone()
        next_num = ((max_row["max_num"] if max_row and max_row["max_num"] is not None else 0)) + 1
        house_code = f"H-{next_num:03d}"

        cur = conn.execute(
            """
            INSERT INTO houses (
                house_number, house_code, resident_name, resident_name_te, phone,
                status, plan_type, paid_until, last_paid_amount, last_payment_mode,
                last_paid_at, created_at, updated_at
            ) VALUES (?, ?, ?, ?, ?, 'pending', NULL, NULL, 0, NULL, NULL, ?, ?)
            """,
            (next_num, house_code, name_clean, name_clean, normalized_phone, now, now),
        )
        conn.commit()
        new_row = conn.execute("SELECT * FROM houses WHERE id = ?", (cur.lastrowid,)).fetchone()
        return {"house": row_to_dict(new_row), "is_new": True}
    finally:
        conn.close()


@app.get("/api/upi-config")
def get_upi_config():
    init_db()
    conn = get_conn()
    try:
        row = conn.execute("SELECT upi_id, payee_name, qr_url FROM settings WHERE id = 'temple_config'").fetchone()
        if not row:
            return {"upi_id": "", "payee_name": "", "qr_url": ""}
        return {
            "upi_id": row["upi_id"] or "",
            "payee_name": row["payee_name"] or "",
            "qr_url": row["qr_url"] or "",
        }
    finally:
        conn.close()


@app.post("/api/upi-config")
async def update_upi_config(
    upi_id: str = Form(""),
    payee_name: str = Form(""),
    qr_file: Optional[UploadFile] = File(default=None),
    actor_role: str = Depends(require_role("role1")),
):
    init_db()
    upi_clean = upi_id.strip()
    payee_clean = payee_name.strip()
    now = _now_iso()
    qr_url: Optional[str] = None

    if qr_file is not None and qr_file.filename:
        content = await qr_file.read()
        if len(content) > 5 * 1024 * 1024:
            raise HTTPException(status_code=400, detail="QR image too large (max 5MB)")
        ext = _validate_file_magic(content, allow_pdf=False)
        filename = f"temple_qr_{uuid.uuid4().hex[:10]}{ext}"
        (UPLOADS_DIR / filename).write_bytes(content)
        qr_url = f"/uploads/{filename}"

    conn = get_conn()
    try:
        if qr_url is not None:
            conn.execute(
                "UPDATE settings SET upi_id = ?, payee_name = ?, qr_url = ?, updated_at = ? WHERE id = 'temple_config'",
                (upi_clean, payee_clean, qr_url, now),
            )
        else:
            conn.execute(
                "UPDATE settings SET upi_id = ?, payee_name = ?, updated_at = ? WHERE id = 'temple_config'",
                (upi_clean, payee_clean, now),
            )
        log_audit(conn, actor_role, "update_upi_config", "settings", "temple_config", f"upi_id={upi_clean}")
        conn.commit()
        row = conn.execute("SELECT upi_id, payee_name, qr_url FROM settings WHERE id = 'temple_config'").fetchone()
        return {
            "message": "Temple UPI & QR settings saved",
            "upi_id": row["upi_id"] if row else upi_clean,
            "payee_name": row["payee_name"] if row else payee_clean,
            "qr_url": row["qr_url"] if row else (qr_url or ""),
        }
    finally:
        conn.close()


@app.get("/api/health")
def health_check():
    try:
        init_db()
        conn = get_conn()
        try:
            conn.execute("SELECT 1").fetchone()
        finally:
            conn.close()
        return JSONResponse(
            status_code=200,
            content={
                "status": "ok",
                "db": "connected",
                "version": "prd-complete-v10",
                "db_connected": True,
                "db_type": "sqlite",
                "database": DB_PATH.name,
            },
        )
    except Exception as exc:
        return JSONResponse(
            status_code=503,
            content={"status": "error", "db_connected": False, "db_type": "sqlite", "error": str(exc)},
        )


# ---------- Dashboard & Houses Routes ----------

@app.get("/api/dashboard")
def get_dashboard(role: Optional[str] = Query(default="role1")):
    init_db()
    conn = get_conn()
    try:
        cash_in = conn.execute(
            "SELECT COALESCE(SUM(amount), 0) AS total FROM payments WHERE payment_mode = 'cash' AND (status = 'paid' OR status IS NULL)"
        ).fetchone()["total"]
        bank_in = conn.execute(
            "SELECT COALESCE(SUM(amount), 0) AS total FROM payments WHERE payment_mode = 'upi' AND (status = 'paid' OR status IS NULL)"
        ).fetchone()["total"]
        cash_out = conn.execute(
            "SELECT COALESCE(SUM(amount), 0) AS total FROM expenses WHERE status = 'logged' AND source = 'cash'"
        ).fetchone()["total"]
        bank_out = conn.execute(
            "SELECT COALESCE(SUM(amount), 0) AS total FROM expenses WHERE status = 'logged' AND source = 'bank'"
        ).fetchone()["total"]
        total_expenses = conn.execute(
            "SELECT COALESCE(SUM(amount), 0) AS total FROM expenses WHERE status = 'logged'"
        ).fetchone()["total"]

        cash_in_hand = cash_in - cash_out
        bank_balance = bank_in - bank_out
        total_collected = cash_in + bank_in
        total_balance = total_collected - total_expenses
        upcoming_events_count = conn.execute("SELECT COUNT(*) AS cnt FROM events").fetchone()["cnt"]

        response = {
            "cash_in_hand": cash_in_hand,
            "bank_balance": bank_balance,
            "total_balance": total_balance,
            "total_collected": total_collected,
            "total_expenses": total_expenses,
            "cash_collected": cash_in,
            "upi_collected": bank_in,
            "cash_spent": cash_out,
            "bank_spent": bank_out,
            "upcoming_events_count": upcoming_events_count,
        }

        if role != "role3":
            counts = {"paid": 0, "advance": 0, "pending": 0, "verification_pending": 0}
            for r in conn.execute("SELECT status, COUNT(*) AS cnt FROM houses GROUP BY status").fetchall():
                if r["status"] in counts:
                    counts[r["status"]] = r["cnt"]

            pending_bills = conn.execute(
                "SELECT COUNT(*) AS cnt FROM expenses WHERE status = 'pending_review'"
            ).fetchone()["cnt"]
            total_devotees = conn.execute("SELECT COUNT(*) AS cnt FROM devotees").fetchone()["cnt"]
            response.update({
                "houses_paid": counts["paid"],
                "houses_advance": counts["advance"],
                "houses_pending": counts["pending"],
                "houses_verifying": counts["verification_pending"],
                "total_houses": sum(counts.values()),
                "total_devotees": total_devotees,
                "pending_bills_count": pending_bills,
            })

        return response
    finally:
        conn.close()


def _mask_phone(phone: Optional[str]) -> str:
    digits = re.sub(r"\D", "", phone or "")
    if len(digits) >= 4:
        return f"+91XXXXXX{digits[-4:]}"
    return ""


@app.get("/api/houses")
def list_houses(
    status: Optional[str] = Query(default=None),
    q: Optional[str] = Query(default=None),
    x_role_token: Optional[str] = Header(default=None, alias="X-Role-Token"),
):
    init_db()
    conn = get_conn()
    try:
        role = _get_session_role(conn, x_role_token)
        is_privileged = role in ("role1", "role2")

        clauses = []
        params: list = []
        if status and status != "all":
            clauses.append("status = ?")
            params.append(status)
        if q:
            q_clean = q.strip()
            like = f"%{q_clean}%"
            if q_clean.isdigit():
                clauses.append("(house_number = ? OR house_code LIKE ? OR phone LIKE ?)")
                params.extend([int(q_clean), like, like])
            else:
                clauses.append("(resident_name LIKE ? OR resident_name_te LIKE ? OR house_code LIKE ?)")
                params.extend([like, like, like])

        where_sql = f"WHERE {' AND '.join(clauses)}" if clauses else ""
        rows = conn.execute(
            f"SELECT * FROM houses {where_sql} ORDER BY house_number ASC",
            params,
        ).fetchall()
        houses = []
        for r in rows:
            d = row_to_dict(r)
            if not is_privileged:
                d["phone"] = _mask_phone(d.get("phone"))
            houses.append(d)
        return {"houses": houses, "count": len(houses)}
    finally:
        conn.close()


def _parse_house_number(house_id: str) -> int:
    cleaned = house_id.strip().upper()
    if cleaned.startswith("H-"):
        cleaned = cleaned[2:]
    if not cleaned.isdigit():
        raise HTTPException(status_code=400, detail="Invalid house ID")
    house_number = int(cleaned)
    if house_number < 1:
        raise HTTPException(status_code=404, detail="House not found")
    return house_number


@app.get("/api/houses/{house_id}")
def get_single_house(house_id: str):
    """Fetch a single house record by number or code (e.g. 1 or H-001)."""
    init_db()
    house_number = _parse_house_number(house_id)
    conn = get_conn()
    try:
        row = conn.execute("SELECT * FROM houses WHERE house_number = ?", (house_number,)).fetchone()
        if not row:
            raise HTTPException(status_code=404, detail="House not found")
        d = row_to_dict(row)
        d.pop("phone", None)
        return d
    finally:
        conn.close()


@app.patch("/api/houses/{house_number}")
def update_house(
    house_number: int,
    payload: HouseUpdate,
    actor_role: str = Depends(require_role("role1")),
):
    init_db()
    updates = {k: v for k, v in payload.model_dump().items() if v is not None}
    if not updates:
        raise HTTPException(status_code=400, detail="No fields provided to update")
    updates["updated_at"] = _now_iso()

    conn = get_conn()
    try:
        existing = conn.execute("SELECT id FROM houses WHERE house_number = ?", (house_number,)).fetchone()
        if not existing:
            raise HTTPException(status_code=404, detail="House not found")
        set_clause = ", ".join(f"{k} = ?" for k in updates.keys())
        params = list(updates.values()) + [house_number]
        conn.execute(f"UPDATE houses SET {set_clause} WHERE house_number = ?", params)
        conn.commit()
        updated = conn.execute("SELECT * FROM houses WHERE house_number = ?", (house_number,)).fetchone()
        return row_to_dict(updated)
    finally:
        conn.close()


# ---------- Payments Routes ----------

@app.get("/api/payments")
def list_payments(
    house_number: Optional[int] = Query(default=None),
    status: Optional[str] = Query(default=None),
    limit: int = 50,
):
    init_db()
    conn = get_conn()
    try:
        clauses = []
        params: list = []
        if house_number:
            clauses.append("house_number = ?")
            params.append(house_number)
        if status:
            clauses.append("status = ?")
            params.append(status)
        where_sql = f"WHERE {' AND '.join(clauses)}" if clauses else ""
        params.append(limit)
        rows = conn.execute(
            f"SELECT * FROM payments {where_sql} ORDER BY created_at DESC LIMIT ?",
            params,
        ).fetchall()
        return {"payments": [row_to_dict(r) for r in rows]}
    finally:
        conn.close()


@app.post("/api/payments")
def create_payment(payload: PaymentCreate):
    init_db()
    conn = get_conn()
    try:
        house_row = conn.execute(
            "SELECT * FROM houses WHERE house_number = ?",
            (payload.house_number,),
        ).fetchone()
        if not house_row:
            raise HTTPException(status_code=404, detail="House not found")
        house = row_to_dict(house_row)

        amount = payload.amount
        now = _now_iso()
        current_month = datetime.now(timezone.utc).strftime("%Y-%m")
        upi_ref_clean = payload.upi_ref.strip()
        notes = payload.notes.strip() or f"Temple Contribution (₹{amount})"
        if upi_ref_clean:
            notes = f"{notes} (UTR: {upi_ref_clean})"

        # Role 3 self-submitted UPI confirmations default to verification_pending
        pay_status = payload.status or ("verification_pending" if payload.payment_mode == "upi" else "paid")
        receipt_num = generate_receipt_number(conn) if pay_status == "paid" else ""

        cur = conn.execute(
            """
            INSERT INTO payments (
                house_number, house_code, resident_name, resident_name_te,
                amount, payment_mode, collected_by, month_label, notes, upi_ref, status, receipt_number, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                house["house_number"],
                house["house_code"],
                house["resident_name"],
                house.get("resident_name_te") or house["resident_name"],
                amount,
                payload.payment_mode,
                payload.collected_by,
                current_month,
                notes,
                upi_ref_clean,
                pay_status,
                receipt_num,
                now,
            ),
        )
        if pay_status == "paid":
            conn.execute(
                """
                UPDATE houses SET
                    status = 'paid',
                    paid_until = ?,
                    last_paid_amount = ?,
                    last_payment_mode = ?,
                    last_paid_at = ?,
                    updated_at = ?
                WHERE house_number = ?
                """,
                (current_month, amount, payload.payment_mode, now, now, payload.house_number),
            )
        else:
            conn.execute(
                """
                UPDATE houses SET
                    status = 'verification_pending',
                    last_paid_amount = ?,
                    last_payment_mode = ?,
                    last_paid_at = ?,
                    updated_at = ?
                WHERE house_number = ? AND status != 'paid'
                """,
                (amount, payload.payment_mode, now, now, payload.house_number),
            )
        conn.commit()

        payment_row = conn.execute("SELECT * FROM payments WHERE id = ?", (cur.lastrowid,)).fetchone()
        updated_house = conn.execute("SELECT * FROM houses WHERE house_number = ?", (payload.house_number,)).fetchone()
        return {
            "message": "Verification pending" if pay_status == "verification_pending" else "Payment recorded successfully",
            "payment": row_to_dict(payment_row),
            "house": row_to_dict(updated_house),
        }
    finally:
        conn.close()


def _recompute_house_from_paid_payments(conn: sqlite3.Connection, house_number: int) -> None:
    latest_paid = conn.execute(
        "SELECT * FROM payments WHERE house_number = ? AND (status = 'paid' OR status IS NULL) ORDER BY created_at DESC LIMIT 1",
        (house_number,),
    ).fetchone()
    now = _now_iso()
    if latest_paid:
        conn.execute(
            """
            UPDATE houses SET
                status = 'paid',
                paid_until = ?,
                last_paid_amount = ?,
                last_payment_mode = ?,
                last_paid_at = ?,
                updated_at = ?
            WHERE house_number = ?
            """,
            (
                latest_paid["month_label"] or "",
                latest_paid["amount"],
                latest_paid["payment_mode"],
                latest_paid["created_at"],
                now,
                house_number,
            ),
        )
    else:
        conn.execute(
            """
            UPDATE houses SET
                status = 'pending',
                paid_until = '',
                last_paid_amount = 0,
                last_payment_mode = '',
                last_paid_at = NULL,
                updated_at = ?
            WHERE house_number = ?
            """,
            (now, house_number),
        )


@app.patch("/api/payments/{payment_id}/approve")
def approve_payment(
    payment_id: str,
    actor_role: str = Depends(require_role("role1", "role2")),
):
    init_db()
    if not payment_id.isdigit():
        raise HTTPException(status_code=400, detail="Invalid payment ID")
    conn = get_conn()
    try:
        pay_row = conn.execute("SELECT * FROM payments WHERE id = ?", (int(payment_id),)).fetchone()
        if not pay_row:
            raise HTTPException(status_code=404, detail="Payment not found")
        if (pay_row["status"] or "paid") != "verification_pending":
            raise HTTPException(status_code=409, detail="Payment is already processed")
        now = _now_iso()
        receipt_num = (pay_row["receipt_number"] or "").strip() if "receipt_number" in pay_row.keys() else ""
        if not receipt_num:
            receipt_num = generate_receipt_number(conn)
        conn.execute(
            "UPDATE payments SET status = 'paid', receipt_number = ? WHERE id = ?",
            (receipt_num, int(payment_id)),
        )
        conn.execute(
            """
            UPDATE houses SET
                status = 'paid',
                paid_until = ?,
                last_paid_amount = ?,
                last_payment_mode = ?,
                last_paid_at = ?,
                updated_at = ?
            WHERE house_number = ?
            """,
            (
                pay_row["month_label"] or datetime.now(timezone.utc).strftime("%Y-%m"),
                pay_row["amount"],
                pay_row["payment_mode"],
                pay_row["created_at"],
                now,
                pay_row["house_number"],
            ),
        )
        log_audit(conn, actor_role, "approve_payment", "payment", payment_id, f"house={pay_row['house_code']}, amount={pay_row['amount']}, receipt={receipt_num}")
        conn.commit()
        updated_pay = conn.execute("SELECT * FROM payments WHERE id = ?", (int(payment_id),)).fetchone()
        updated_house = conn.execute("SELECT * FROM houses WHERE house_number = ?", (pay_row["house_number"],)).fetchone()
        return {
            "message": "Payment approved",
            "payment": row_to_dict(updated_pay),
            "house": row_to_dict(updated_house),
        }
    finally:
        conn.close()


@app.patch("/api/payments/{payment_id}/reject")
def reject_payment(
    payment_id: str,
    actor_role: str = Depends(require_role("role1", "role2")),
):
    init_db()
    if not payment_id.isdigit():
        raise HTTPException(status_code=400, detail="Invalid payment ID")
    conn = get_conn()
    try:
        pay_row = conn.execute("SELECT * FROM payments WHERE id = ?", (int(payment_id),)).fetchone()
        if not pay_row:
            raise HTTPException(status_code=404, detail="Payment not found")
        if (pay_row["status"] or "paid") != "verification_pending":
            raise HTTPException(status_code=409, detail="Payment is already processed")
        conn.execute("UPDATE payments SET status = 'rejected' WHERE id = ?", (int(payment_id),))
        _recompute_house_from_paid_payments(conn, pay_row["house_number"])
        log_audit(conn, actor_role, "reject_payment", "payment", payment_id, f"house={pay_row['house_code']}, amount={pay_row['amount']}")
        conn.commit()
        updated_pay = conn.execute("SELECT * FROM payments WHERE id = ?", (int(payment_id),)).fetchone()
        updated_house = conn.execute("SELECT * FROM houses WHERE house_number = ?", (pay_row["house_number"],)).fetchone()
        return {
            "message": "Payment rejected",
            "payment": row_to_dict(updated_pay),
            "house": row_to_dict(updated_house),
        }
    finally:
        conn.close()


@app.delete("/api/payments/{payment_id}")
def delete_payment(
    payment_id: str,
    actor_role: str = Depends(require_role("role1")),
):
    init_db()
    if not payment_id.isdigit():
        raise HTTPException(status_code=400, detail="Invalid payment ID")
    conn = get_conn()
    try:
        pay_row = conn.execute("SELECT * FROM payments WHERE id = ?", (int(payment_id),)).fetchone()
        if not pay_row:
            raise HTTPException(status_code=404, detail="Payment not found")
        house_number = pay_row["house_number"]

        conn.execute("DELETE FROM payments WHERE id = ?", (int(payment_id),))
        _recompute_house_from_paid_payments(conn, house_number)
        log_audit(conn, actor_role, "delete_payment", "payment", payment_id, f"house={pay_row['house_code']}, amount={pay_row['amount']}")

        conn.commit()
        return {"message": "Payment deleted"}
    finally:
        conn.close()


# ---------- Expenses & Bill Upload Routes ----------

@app.get("/api/expense-categories")
def list_expense_categories():
    init_db()
    conn = get_conn()
    try:
        rows = conn.execute(
            "SELECT * FROM expense_categories WHERE is_active = 1 ORDER BY id ASC"
        ).fetchall()
        return {"categories": [row_to_dict(r) for r in rows]}
    finally:
        conn.close()


@app.get("/api/expenses")
def list_expenses(
    month: Optional[str] = Query(default=None),
    status: Optional[str] = Query(default=None),
    role: Optional[str] = Query(default=None),
):
    if role == "role3":
        return {"expenses": [], "summary": {"cash_total": 0, "bank_total": 0, "grand_total": 0, "logged_count": 0, "pending_review_count": 0, "category_breakdown": []}}
    init_db()
    conn = get_conn()
    try:
        clauses = []
        params: list = []
        if month:
            clauses.append("e.month_key = ?")
            params.append(month)
        if status:
            clauses.append("e.status = ?")
            params.append(status)

        where_sql = f"WHERE {' AND '.join(clauses)}" if clauses else ""
        rows = conn.execute(
            f"""
            SELECT e.*, c.name AS category_name, c.name_te AS category_name_te
            FROM expenses e
            LEFT JOIN expense_categories c ON e.category_id = c.id
            {where_sql}
            ORDER BY e.created_at DESC
            """,
            params,
        ).fetchall()
        items = [row_to_dict(r) for r in rows]

        cash_total = sum(e["amount"] for e in items if e.get("status") == "logged" and e.get("source") == "cash")
        bank_total = sum(e["amount"] for e in items if e.get("status") == "logged" and e.get("source") == "bank")
        pending_count = sum(1 for e in items if e.get("status") == "pending_review")

        cat_map: dict[str, dict] = {}
        for e in items:
            if e.get("status") != "logged":
                continue
            cid = e.get("category_id")
            cname = e.get("category_name") or "Uncategorized"
            cname_te = e.get("category_name_te") or cname
            key = str(cid) if cid is not None else "none"
            if key not in cat_map:
                cat_map[key] = {
                    "category_id": cid,
                    "category_name": cname,
                    "category_name_te": cname_te,
                    "total": 0,
                }
            cat_map[key]["total"] += int(e.get("amount") or 0)

        return {
            "expenses": items,
            "summary": {
                "cash_total": cash_total,
                "bank_total": bank_total,
                "grand_total": cash_total + bank_total,
                "logged_count": sum(1 for e in items if e.get("status") == "logged"),
                "pending_review_count": pending_count,
                "category_breakdown": list(cat_map.values()),
            },
        }
    finally:
        conn.close()


@app.get("/api/expenses/public-summary")
def public_expense_category_summary():
    """Public read-only aggregated category totals for logged expenses (no itemized items or receipts)."""
    init_db()
    conn = get_conn()
    try:
        rows = conn.execute(
            """
            SELECT e.category_id, COALESCE(c.name, 'Other') AS category_name,
                   COALESCE(c.name_te, COALESCE(c.name, 'ఇతర ఖర్చులు')) AS category_name_te,
                   COALESCE(SUM(e.amount), 0) AS total
            FROM expenses e
            LEFT JOIN expense_categories c ON e.category_id = c.id
            WHERE e.status = 'logged'
            GROUP BY e.category_id, category_name, category_name_te
            ORDER BY total DESC
            """
        ).fetchall()
        breakdown = [dict(r) for r in rows]
        return {"category_breakdown": breakdown, "grand_total": sum(b["total"] for b in breakdown)}
    finally:
        conn.close()


@app.post("/api/expenses")
def create_expense(
    payload: ExpenseCreate,
    actor_role: str = Depends(require_role("role1", "role2")),
):
    init_db()
    now = _now_iso()
    month_key = payload.month_key or datetime.now(timezone.utc).strftime("%Y-%m")
    where_clean = payload.where_it_went.strip()
    where_te = payload.where_it_went_te.strip() or where_clean
    why_clean = payload.why.strip() or where_clean
    why_te = payload.why_te.strip() or why_clean
    source_clean = payload.source if payload.source in ("cash", "bank") else "cash"

    conn = get_conn()
    try:
        if payload.category_id is not None:
            cat_row = conn.execute(
                "SELECT id FROM expense_categories WHERE id = ?",
                (payload.category_id,),
            ).fetchone()
            if not cat_row:
                raise HTTPException(status_code=400, detail="Invalid expense category ID")

        cur = conn.execute(
            """
            INSERT INTO expenses (
                where_it_went, where_it_went_te, amount, why, why_te,
                source, bill_url, status, submitted_by, logged_by, month_key, category_id, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                where_clean,
                where_te,
                payload.amount,
                why_clean,
                why_te,
                source_clean,
                payload.bill_url.strip(),
                "logged",
                payload.submitted_by,
                payload.logged_by,
                month_key,
                payload.category_id,
                now,
            ),
        )
        log_audit(conn, actor_role, "create_expense", "expense", str(cur.lastrowid), f"where={where_clean}, amount={payload.amount}")
        conn.commit()
        row = conn.execute(
            """
            SELECT e.*, c.name AS category_name, c.name_te AS category_name_te
            FROM expenses e
            LEFT JOIN expense_categories c ON e.category_id = c.id
            WHERE e.id = ?
            """,
            (cur.lastrowid,),
        ).fetchone()
        return {"message": "Expense saved", "expense": row_to_dict(row)}
    finally:
        conn.close()


@app.patch("/api/expenses/{expense_id}/approve")
def approve_expense(
    expense_id: str,
    payload: ExpenseApprove,
    actor_role: str = Depends(require_role("role1", "role2")),
):
    init_db()
    if not expense_id.isdigit():
        raise HTTPException(status_code=400, detail="Invalid expense ID")
    exp_id = int(expense_id)

    conn = get_conn()
    try:
        existing = conn.execute("SELECT * FROM expenses WHERE id = ?", (exp_id,)).fetchone()
        if not existing:
            raise HTTPException(status_code=404, detail="Expense not found")

        if payload.category_id is not None:
            cat_row = conn.execute(
                "SELECT id FROM expense_categories WHERE id = ?",
                (payload.category_id,),
            ).fetchone()
            if not cat_row:
                raise HTTPException(status_code=400, detail="Invalid expense category ID")

        updates = {"status": "logged", "source": payload.source, "logged_by": payload.logged_by}
        if payload.where_it_went:
            updates["where_it_went"] = payload.where_it_went.strip()
        if payload.amount is not None:
            updates["amount"] = payload.amount
        if payload.why:
            updates["why"] = payload.why.strip()
        if payload.bill_url is not None:
            updates["bill_url"] = payload.bill_url.strip()
        if payload.category_id is not None:
            updates["category_id"] = payload.category_id

        set_clause = ", ".join(f"{k} = ?" for k in updates.keys())
        conn.execute(f"UPDATE expenses SET {set_clause} WHERE id = ?", list(updates.values()) + [exp_id])
        log_audit(conn, actor_role, "approve_expense", "expense", expense_id, f"source={payload.source}")
        conn.commit()
        row = conn.execute(
            """
            SELECT e.*, c.name AS category_name, c.name_te AS category_name_te
            FROM expenses e
            LEFT JOIN expense_categories c ON e.category_id = c.id
            WHERE e.id = ?
            """,
            (exp_id,),
        ).fetchone()
        return {"message": "Expense approved and logged", "expense": row_to_dict(row)}
    finally:
        conn.close()


@app.post("/api/upload-bill")
async def upload_bill(
    file: UploadFile = File(...),
    actor_role: str = Depends(require_role("role1", "role2")),
):
    content = await file.read()
    if len(content) > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File too large (max 5MB)")
    ext = _validate_file_magic(content, allow_pdf=True)
    filename = f"bill_{uuid.uuid4().hex[:10]}{ext}"
    dest = UPLOADS_DIR / filename
    dest.write_bytes(content)
    return {"bill_url": f"/uploads/{filename}", "filename": filename}


# ---------- Events Routes ----------

@app.get("/api/events")
def list_events():
    init_db()
    conn = get_conn()
    try:
        rows = conn.execute("SELECT * FROM events ORDER BY event_date ASC").fetchall()
        return {"events": [row_to_dict(r) for r in rows]}
    finally:
        conn.close()


def _dispatch_push_to_subscriptions(
    conn: sqlite3.Connection,
    subs: list[sqlite3.Row],
    title: str,
    body: str,
    url: str = "/",
    tag: str = "mana-gudi",
) -> dict:
    if not subs:
        return {"sent": 0, "failed": 0, "total_subscribers": 0}
    pub_key, priv_pem = get_or_create_vapid_keys(conn)
    sent = 0
    failed = 0
    payload = {"title": title, "body": body, "url": url, "tag": tag}
    for sub in subs:
        ok, status_code = send_web_push(
            endpoint=sub["endpoint"],
            p256dh_b64=sub["p256dh"],
            auth_b64=sub["auth"],
            payload=payload,
            vapid_public_b64=pub_key,
            vapid_private_pem=priv_pem,
        )
        if ok:
            sent += 1
        else:
            failed += 1
            if status_code in (404, 410):
                conn.execute("DELETE FROM push_subscriptions WHERE endpoint = ?", (sub["endpoint"],))
    conn.commit()
    return {"sent": sent, "failed": failed, "total_subscribers": len(subs)}


@app.post("/api/events")
def create_event(
    payload: EventCreate,
    actor_role: str = Depends(require_role("role1")),
):
    init_db()
    now = _now_iso()
    title_clean = payload.title.strip()
    title_te = payload.title_te.strip() or title_clean
    desc_clean = payload.description.strip()
    desc_te = payload.description_te.strip() or desc_clean
    loc_clean = payload.location.strip()

    conn = get_conn()
    try:
        cur = conn.execute(
            """
            INSERT INTO events (
                title, title_te, event_type, event_date, event_time,
                location, description, description_te, created_by, created_at
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
            """,
            (
                title_clean,
                title_te,
                payload.event_type,
                payload.event_date,
                payload.event_time,
                loc_clean,
                desc_clean,
                desc_te,
                payload.created_by,
                now,
            ),
        )
        log_audit(conn, actor_role, "create_event", "event", str(cur.lastrowid), f"title={title_clean}, date={payload.event_date}")
        conn.commit()
        row = conn.execute("SELECT * FROM events WHERE id = ?", (cur.lastrowid,)).fetchone()
        return {"message": "Event posted", "event": row_to_dict(row)}
    finally:
        conn.close()


@app.patch("/api/events/{event_id}")
def update_event(
    event_id: str,
    payload: EventUpdate,
    actor_role: str = Depends(require_role("role1")),
):
    init_db()
    if not event_id.isdigit():
        raise HTTPException(status_code=400, detail="Invalid event ID")
    ev_id = int(event_id)
    updates = {k: v.strip() if isinstance(v, str) else v for k, v in payload.model_dump().items() if v is not None}
    if not updates:
        raise HTTPException(status_code=400, detail="No fields provided to update")

    conn = get_conn()
    try:
        existing = conn.execute("SELECT id FROM events WHERE id = ?", (ev_id,)).fetchone()
        if not existing:
            raise HTTPException(status_code=404, detail="Event not found")
        set_clause = ", ".join(f"{k} = ?" for k in updates.keys())
        conn.execute(f"UPDATE events SET {set_clause} WHERE id = ?", list(updates.values()) + [ev_id])
        log_audit(conn, actor_role, "update_event", "event", event_id, str(list(updates.keys())))
        conn.commit()
        row = conn.execute("SELECT * FROM events WHERE id = ?", (ev_id,)).fetchone()
        return {"message": "Event updated", "event": row_to_dict(row)}
    finally:
        conn.close()


@app.delete("/api/events/{event_id}")
def delete_event(
    event_id: str,
    actor_role: str = Depends(require_role("role1")),
):
    init_db()
    if not event_id.isdigit():
        raise HTTPException(status_code=400, detail="Invalid event ID")
    conn = get_conn()
    try:
        cur = conn.execute("DELETE FROM events WHERE id = ?", (int(event_id),))
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Event not found")
        log_audit(conn, actor_role, "delete_event", "event", event_id)
        conn.commit()
        return {"message": "Event deleted"}
    finally:
        conn.close()


# ---------- Web Push & System Notification Routes ----------

class PushSubscriptionKeys(BaseModel):
    p256dh: str
    auth: str


class PushSubscriptionPayload(BaseModel):
    endpoint: str
    keys: PushSubscriptionKeys


class PushSubscribeRequest(BaseModel):
    house_number: Optional[int] = None
    phone: str = ""
    subscription: PushSubscriptionPayload
    user_agent: str = ""


class PushUnsubscribeRequest(BaseModel):
    endpoint: str


@app.get("/api/push/vapid-public-key")
def get_vapid_public_key():
    init_db()
    conn = get_conn()
    try:
        pub_key, _ = get_or_create_vapid_keys(conn)
        return {"publicKey": pub_key}
    finally:
        conn.close()


@app.post("/api/push/subscribe")
def subscribe_push(payload: PushSubscribeRequest):
    init_db()
    now = _now_iso()
    digits = re.sub(r"\D", "", payload.phone or "")
    if len(digits) == 12 and digits.startswith("91"):
        digits = digits[2:]
    phone_clean = f"+91{digits}" if len(digits) == 10 else (payload.phone or "").strip()

    conn = get_conn()
    try:
        conn.execute(
            """
            INSERT INTO push_subscriptions (house_number, phone, endpoint, p256dh, auth, user_agent, created_at, updated_at)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?)
            ON CONFLICT(endpoint) DO UPDATE SET
                house_number = COALESCE(excluded.house_number, push_subscriptions.house_number),
                phone = CASE WHEN excluded.phone != '' THEN excluded.phone ELSE push_subscriptions.phone END,
                p256dh = excluded.p256dh,
                auth = excluded.auth,
                user_agent = excluded.user_agent,
                updated_at = excluded.updated_at
            """,
            (
                payload.house_number,
                phone_clean,
                payload.subscription.endpoint,
                payload.subscription.keys.p256dh,
                payload.subscription.keys.auth,
                payload.user_agent[:200],
                now,
                now,
            ),
        )
        conn.commit()
        return {"message": "Subscribed to temple notifications"}
    finally:
        conn.close()


@app.post("/api/push/unsubscribe")
def unsubscribe_push(payload: PushUnsubscribeRequest):
    init_db()
    conn = get_conn()
    try:
        conn.execute("DELETE FROM push_subscriptions WHERE endpoint = ?", (payload.endpoint,))
        conn.commit()
        return {"message": "Unsubscribed"}
    finally:
        conn.close()


@app.get("/api/push/pending-for-house/{house_number}")
def get_pending_notifications_for_house(house_number: int, since_id: int = Query(default=0)):
    init_db()
    conn = get_conn()
    try:
        rows = conn.execute(
            """
            SELECT * FROM notifications
            WHERE id > ?
              AND (target_scope = 'all' OR (target_scope = 'house' AND target_house_number = ?))
            ORDER BY id ASC
            LIMIT 10
            """,
            (since_id, house_number),
        ).fetchall()
        return {"notifications": [row_to_dict(r) for r in rows]}
    finally:
        conn.close()


@app.post("/api/notifications/send-pending-reminders")
def send_pending_amount_reminders(actor_role: str = Depends(require_role("role1"))):
    init_db()
    now = _now_iso()
    conn = get_conn()
    try:
        rows = conn.execute(
            "SELECT * FROM houses WHERE status NOT IN ('paid', 'advance') ORDER BY house_number ASC"
        ).fetchall()
        pending_houses = [row_to_dict(r) for r in rows]

        targeted_house_codes: list[str] = []
        total_sent = 0
        total_failed = 0
        total_subs = 0

        for h in pending_houses:
            pending_amount = max(50, 50 - int(h.get("last_paid_amount") or 0))
            if pending_amount <= 0:
                continue
            targeted_house_codes.append(h["house_code"])
            notif_title = "మన గుడి చందా రిమైండర్"
            notif_body = f"మీ ఇంటి ({h['house_code']}) చందా ₹{pending_amount} పెండింగ్‌లో ఉంది. దయచేసి UPI లేదా నగదు ద్వారా చెల్లించండి."

            conn.execute(
                """
                INSERT INTO notifications (target_scope, target_house_number, notif_type, title, body, url, created_at)
                VALUES ('house', ?, 'pending_reminder', ?, ?, '/', ?)
                """,
                (h["house_number"], notif_title, notif_body, now),
            )

            phone_val = (h.get("phone") or "").strip()
            if phone_val:
                subs = conn.execute(
                    "SELECT * FROM push_subscriptions WHERE house_number = ? OR phone = ?",
                    (h["house_number"], phone_val),
                ).fetchall()
            else:
                subs = conn.execute(
                    "SELECT * FROM push_subscriptions WHERE house_number = ?",
                    (h["house_number"],),
                ).fetchall()

            stats = _dispatch_push_to_subscriptions(
                conn,
                subs,
                title=notif_title,
                body=notif_body,
                url="/",
                tag=f"pending-{h['house_number']}",
            )
            total_sent += stats["sent"]
            total_failed += stats["failed"]
            total_subs += stats["total_subscribers"]

        log_audit(conn, actor_role, "send_pending_reminders", "notification", "batch", f"houses={len(targeted_house_codes)}, sent={total_sent}")
        conn.commit()
        return {
            "message": "Pending reminders dispatched",
            "pending_houses_count": len(targeted_house_codes),
            "targeted_house_codes": targeted_house_codes,
            "sent": total_sent,
            "failed": total_failed,
            "total_subscribers": total_subs,
        }
    finally:
        conn.close()


# ---------- SMS / Reminder Queue Routes ----------

@app.get("/api/reminders")
def list_reminders(actor_role: str = Depends(require_role("role1", "role2"))):
    init_db()
    conn = get_conn()
    try:
        rows = conn.execute("SELECT * FROM reminders ORDER BY id DESC LIMIT 50").fetchall()
        return {"reminders": [row_to_dict(r) for r in rows]}
    finally:
        conn.close()


@app.post("/api/reminders/log-sms")
def log_sms_reminder(
    payload: SmsReminderLogRequest,
    actor_role: str = Depends(require_role("role1")),
):
    init_db()
    now = _now_iso()
    conn = get_conn()
    try:
        house_row = conn.execute(
            "SELECT * FROM houses WHERE house_number = ?",
            (payload.house_number,),
        ).fetchone()
        house = row_to_dict(house_row) if house_row else {}
        house_code = house.get("house_code") or f"H-{payload.house_number:03d}"
        phone = (house.get("phone") or "").strip()
        mode_clean = (payload.mode or "direct_sms").strip()[:40]

        cur = conn.execute(
            """
            INSERT INTO reminders (house_number, house_code, phone, script_te, mode, call_status, created_at)
            VALUES (?, ?, ?, '', ?, 'sent', ?)
            """,
            (payload.house_number, house_code, phone, mode_clean, now),
        )
        log_audit(conn, actor_role, "log_sms_reminder", "reminder", str(cur.lastrowid), f"house={house_code}, mode={mode_clean}")
        conn.commit()
        row = conn.execute("SELECT * FROM reminders WHERE id = ?", (cur.lastrowid,)).fetchone()
        return {"message": "Reminder logged", "reminder": row_to_dict(row)}
    finally:
        conn.close()

def _build_reminder_scripts(house: dict) -> tuple[str, str]:
    name_te = house.get("resident_name_te") or house["resident_name"]
    name_en = house["resident_name"]
    house_code = house["house_code"]

    script_te = (
        f"నమస్కారం {name_te} గారు. మన గుడి ఆలయ కమిటీ నుండి వినతి. "
        f"మీ ఇల్లు {house_code} యొక్క ₹50 కనీస ఆలయ సేవా విరాళం ఇంకా అందలేదు. "
        f"దయచేసి యూపీఐ ద్వారా లేదా ఆలయ నిర్వాహకులకు నగదు రూపంలో అందజేయగలరు. ధన్యవాదాలు."
    )
    script_en = (
        f"Namaskaram {name_en} garu. A polite reminder from the Mana Gudi Temple Committee. "
        f"The minimum ₹50 temple seva contribution for house {house_code} is still pending. "
        f"Kindly pay via UPI or cash to the temple organizer. Thank you."
    )
    return script_te, script_en


def _build_dialer_status(conn: sqlite3.Connection) -> dict:
    cfg_row = conn.execute(
        "SELECT caller_phone, test_receiver_phone, auto_dialer_active FROM settings WHERE id = 'temple_config'"
    ).fetchone()
    rows = conn.execute("SELECT * FROM auto_dialer_queue ORDER BY order_idx ASC").fetchall()
    queue = [row_to_dict(r) for r in rows]
    counts = {"queued": 0, "calling": 0, "completed": 0, "retry": 0}
    for item in queue:
        st = item.get("status", "queued")
        if st in counts:
            counts[st] += 1

    return {
        "caller_phone": (cfg_row["caller_phone"] if cfg_row else "") or "",
        "test_receiver_phone": (cfg_row["test_receiver_phone"] if cfg_row else "") or "",
        "active": bool(cfg_row["auto_dialer_active"]) if cfg_row else False,
        "custom_audio_active": False,
        "custom_audio_name": None,
        "counts": counts,
        "queue": queue,
    }


@app.get("/api/auto-dialer/status")
def get_auto_dialer_status():
    init_db()
    conn = get_conn()
    try:
        return _build_dialer_status(conn)
    finally:
        conn.close()


@app.post("/api/auto-dialer/start")
def start_auto_dialer(actor_role: str = Depends(require_role("role1"))):
    init_db()
    conn = get_conn()
    try:
        pending_rows = conn.execute(
            "SELECT * FROM houses WHERE status = 'pending' ORDER BY house_number ASC"
        ).fetchall()
        conn.execute("DELETE FROM auto_dialer_queue")
        now = _now_iso()

        for idx, r in enumerate(pending_rows, start=1):
            h = row_to_dict(r)
            script_te, _ = _build_reminder_scripts(h)
            conn.execute(
                """
                INSERT INTO auto_dialer_queue (
                    order_idx, house_number, house_id, resident_name, resident_name_te,
                    receiver_phone, audio_url, script_te, status, retry_count, created_at, updated_at
                ) VALUES (?, ?, ?, ?, ?, ?, '', ?, 'queued', 0, ?, ?)
                """,
                (
                    idx,
                    h["house_number"],
                    h["house_code"],
                    h["resident_name"],
                    h.get("resident_name_te") or h["resident_name"],
                    (h.get("phone") or "").strip(),
                    script_te,
                    now,
                    now,
                ),
            )

        conn.execute(
            "UPDATE settings SET auto_dialer_active = 1, updated_at = ? WHERE id = 'temple_config'",
            (now,),
        )
        conn.commit()
        return _build_dialer_status(conn)
    finally:
        conn.close()


@app.post("/api/auto-dialer/stop")
def stop_auto_dialer(actor_role: str = Depends(require_role("role1"))):
    init_db()
    conn = get_conn()
    try:
        conn.execute(
            "UPDATE settings SET auto_dialer_active = 0, updated_at = ? WHERE id = 'temple_config'",
            (_now_iso(),),
        )
        conn.commit()
        return _build_dialer_status(conn)
    finally:
        conn.close()


@app.get("/api/auto-dialer/next")
def get_next_auto_dialer_call():
    init_db()
    conn = get_conn()
    try:
        cfg = conn.execute(
            "SELECT caller_phone, auto_dialer_active FROM settings WHERE id = 'temple_config'"
        ).fetchone()
        if not cfg or not cfg["auto_dialer_active"]:
            return {"has_next": False, "active": False, "message": "SMS queue is stopped."}

        next_row = conn.execute(
            "SELECT * FROM auto_dialer_queue WHERE status = 'queued' ORDER BY order_idx ASC LIMIT 1"
        ).fetchone()
        if not next_row:
            return {"has_next": False, "active": True, "message": "All queued houses have been processed."}

        now = _now_iso()
        conn.execute(
            "UPDATE auto_dialer_queue SET status = 'calling', started_at = ?, updated_at = ? WHERE id = ?",
            (now, now, next_row["id"]),
        )
        conn.commit()

        return {
            "has_next": True,
            "active": True,
            "house_id": next_row["house_id"],
            "house_number": next_row["house_number"],
            "resident_name": next_row["resident_name"],
            "caller_phone": cfg["caller_phone"] or "",
            "receiver_phone": next_row["receiver_phone"],
            "script_te": next_row["script_te"],
        }
    finally:
        conn.close()


@app.post("/api/auto-dialer/complete/{house_id}")
def complete_auto_dialer_call(
    house_id: str,
    payload: Optional[AutoDialerCompleteRequest] = None,
):
    init_db()
    house_number = _parse_house_number(house_id)
    req_status = payload.status if payload else "completed"
    now = _now_iso()

    conn = get_conn()
    try:
        item = conn.execute(
            "SELECT * FROM auto_dialer_queue WHERE house_number = ?",
            (house_number,),
        ).fetchone()
        if not item:
            raise HTTPException(status_code=404, detail="House not in SMS queue")

        if req_status == "retry":
            conn.execute(
                "UPDATE auto_dialer_queue SET status = 'queued', retry_count = retry_count + 1, updated_at = ? WHERE house_number = ?",
                (now, house_number),
            )
        else:
            conn.execute(
                "UPDATE auto_dialer_queue SET status = 'completed', completed_at = ?, updated_at = ? WHERE house_number = ?",
                (now, now, house_number),
            )

        conn.execute(
            """
            INSERT INTO reminders (house_number, house_code, phone, script_te, mode, call_status, created_at)
            VALUES (?, ?, ?, ?, 'direct_sms', ?, ?)
            """,
            (house_number, item["house_id"], item["receiver_phone"], item["script_te"], req_status, now),
        )
        conn.commit()
        return _build_dialer_status(conn)
    finally:
        conn.close()


class AdminResetRequest(BaseModel):
    pin: str = Field(..., min_length=4)


@app.post("/api/admin/reset-test-data")
def reset_test_data(
    payload: AdminResetRequest,
    actor_role: str = Depends(require_role("role1")),
):
    expected_pin = (os.getenv("ORGANIZER_PIN") or "1346").strip()
    if not hmac.compare_digest(payload.pin.strip(), expected_pin):
        raise HTTPException(status_code=403, detail="Invalid Organizer PIN")
    init_db()
    conn = get_conn()
    try:
        deleted = {}
        for table in ("payments", "expenses", "events", "houses", "auto_dialer_queue", "reminders"):
            cur = conn.execute(f"DELETE FROM {table}")
            deleted[table] = cur.rowcount
        log_audit(conn, actor_role, "reset_test_data", "database", "all", str(deleted))
        conn.commit()
        return {"message": "All test data cleared (settings & UPI config preserved)", "deleted": deleted}
    finally:
        conn.close()


# ---------- Phase 4: Devotees, Committees & Staff Registry ----------

@app.get("/api/devotees")
def list_devotees(
    house_number: Optional[int] = Query(default=None),
    x_role_token: Optional[str] = Header(default=None, alias="X-Role-Token"),
):
    init_db()
    conn = get_conn()
    try:
        role = _get_session_role(conn, x_role_token)
        is_privileged = role in ("role1", "role2")
        if house_number is not None:
            rows = conn.execute(
                "SELECT * FROM devotees WHERE house_number = ? ORDER BY is_primary DESC, id ASC",
                (house_number,),
            ).fetchall()
        else:
            rows = conn.execute(
                "SELECT * FROM devotees ORDER BY house_number ASC, is_primary DESC, id ASC"
            ).fetchall()
        items = []
        for r in rows:
            d = row_to_dict(r)
            if not is_privileged:
                d["phone"] = _mask_phone(d.get("phone"))
            items.append(d)
        return {"devotees": items}
    finally:
        conn.close()


@app.post("/api/devotees")
def create_devotee(
    payload: DevoteeCreate,
    actor_role: str = Depends(require_role("role1")),
):
    init_db()
    now = _now_iso()
    full_name = payload.full_name.strip()
    full_name_te = payload.full_name_te.strip() or full_name
    relation = payload.relation.strip() or "Member"
    phone = payload.phone.strip()

    conn = get_conn()
    try:
        cur = conn.execute(
            """
            INSERT INTO devotees (house_number, full_name, full_name_te, phone, relation, is_primary, created_at)
            VALUES (?, ?, ?, ?, ?, ?, ?)
            """,
            (payload.house_number, full_name, full_name_te, phone, relation, 1 if payload.is_primary else 0, now),
        )
        log_audit(conn, actor_role, "create_devotee", "devotee", str(cur.lastrowid), f"house={payload.house_number}, name={full_name}")
        conn.commit()
        row = conn.execute("SELECT * FROM devotees WHERE id = ?", (cur.lastrowid,)).fetchone()
        return {"message": "Devotee added", "devotee": row_to_dict(row)}
    finally:
        conn.close()


@app.delete("/api/devotees/{devotee_id}")
def delete_devotee(
    devotee_id: str,
    actor_role: str = Depends(require_role("role1")),
):
    init_db()
    if not devotee_id.isdigit():
        raise HTTPException(status_code=400, detail="Invalid devotee ID")
    conn = get_conn()
    try:
        cur = conn.execute("DELETE FROM devotees WHERE id = ?", (int(devotee_id),))
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Devotee not found")
        log_audit(conn, actor_role, "delete_devotee", "devotee", devotee_id)
        conn.commit()
        return {"message": "Devotee deleted"}
    finally:
        conn.close()


@app.get("/api/committees")
def list_committees():
    init_db()
    conn = get_conn()
    try:
        rows = conn.execute(
            "SELECT * FROM committees WHERE is_active = 1 ORDER BY id ASC"
        ).fetchall()
        return {"committees": [row_to_dict(r) for r in rows]}
    finally:
        conn.close()


@app.post("/api/committees")
def create_committee_member(
    payload: CommitteeCreate,
    actor_role: str = Depends(require_role("role1")),
):
    init_db()
    now = _now_iso()
    name = payload.name.strip()
    role_title = payload.role_title.strip()
    conn = get_conn()
    try:
        cur = conn.execute(
            """
            INSERT INTO committees (name, role_title, phone, term_start, term_end, is_active, created_at)
            VALUES (?, ?, ?, ?, ?, 1, ?)
            """,
            (name, role_title, payload.phone.strip(), payload.term_start.strip(), payload.term_end.strip(), now),
        )
        log_audit(conn, actor_role, "create_committee", "committee", str(cur.lastrowid), f"name={name}, role={role_title}")
        conn.commit()
        row = conn.execute("SELECT * FROM committees WHERE id = ?", (cur.lastrowid,)).fetchone()
        return {"message": "Committee member added", "member": row_to_dict(row)}
    finally:
        conn.close()


@app.delete("/api/committees/{member_id}")
def delete_committee_member(
    member_id: str,
    actor_role: str = Depends(require_role("role1")),
):
    init_db()
    if not member_id.isdigit():
        raise HTTPException(status_code=400, detail="Invalid committee member ID")
    conn = get_conn()
    try:
        cur = conn.execute("DELETE FROM committees WHERE id = ?", (int(member_id),))
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Committee member not found")
        log_audit(conn, actor_role, "delete_committee", "committee", member_id)
        conn.commit()
        return {"message": "Committee member deleted"}
    finally:
        conn.close()


@app.get("/api/staff")
def list_staff(actor_role: str = Depends(require_role("role1", "role2"))):
    init_db()
    conn = get_conn()
    try:
        rows = conn.execute(
            "SELECT * FROM staff_volunteers WHERE is_active = 1 ORDER BY id ASC"
        ).fetchall()
        return {"staff": [row_to_dict(r) for r in rows]}
    finally:
        conn.close()


@app.post("/api/staff")
def create_staff_volunteer(
    payload: StaffCreate,
    actor_role: str = Depends(require_role("role1")),
):
    init_db()
    now = _now_iso()
    name = payload.name.strip()
    role_type = payload.role_type.strip()
    conn = get_conn()
    try:
        cur = conn.execute(
            """
            INSERT INTO staff_volunteers (name, role_type, phone, assigned_area, is_active, created_at)
            VALUES (?, ?, ?, ?, 1, ?)
            """,
            (name, role_type, payload.phone.strip(), payload.assigned_area.strip(), now),
        )
        log_audit(conn, actor_role, "create_staff", "staff", str(cur.lastrowid), f"name={name}, type={role_type}")
        conn.commit()
        row = conn.execute("SELECT * FROM staff_volunteers WHERE id = ?", (cur.lastrowid,)).fetchone()
        return {"message": "Staff/volunteer added", "staff": row_to_dict(row)}
    finally:
        conn.close()


@app.delete("/api/staff/{staff_id}")
def delete_staff_volunteer(
    staff_id: str,
    actor_role: str = Depends(require_role("role1")),
):
    init_db()
    if not staff_id.isdigit():
        raise HTTPException(status_code=400, detail="Invalid staff ID")
    conn = get_conn()
    try:
        cur = conn.execute("DELETE FROM staff_volunteers WHERE id = ?", (int(staff_id),))
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Staff/volunteer not found")
        log_audit(conn, actor_role, "delete_staff", "staff", staff_id)
        conn.commit()
        return {"message": "Staff/volunteer deleted"}
    finally:
        conn.close()


# ---------- Phase 7: Temple Gallery Persistence ----------

@app.get("/api/gallery")
def list_gallery_photos():
    init_db()
    conn = get_conn()
    try:
        rows = conn.execute("SELECT * FROM gallery_photos ORDER BY id DESC").fetchall()
        return {"photos": [row_to_dict(r) for r in rows]}
    finally:
        conn.close()


@app.post("/api/gallery")
def add_gallery_photo(
    payload: GalleryPhotoCreate,
    actor_role: str = Depends(require_role("role1")),
):
    init_db()
    now = _now_iso()
    image_url = payload.image_url.strip()
    caption = payload.caption.strip()
    conn = get_conn()
    try:
        cur = conn.execute(
            """
            INSERT INTO gallery_photos (image_url, caption, uploaded_by, created_at)
            VALUES (?, ?, 'Temple Organizer', ?)
            """,
            (image_url, caption, now),
        )
        log_audit(conn, actor_role, "add_gallery_photo", "gallery", str(cur.lastrowid), caption or image_url[:60])
        conn.commit()
        row = conn.execute("SELECT * FROM gallery_photos WHERE id = ?", (cur.lastrowid,)).fetchone()
        return {"message": "Photo added to gallery", "photo": row_to_dict(row)}
    finally:
        conn.close()


@app.delete("/api/gallery/{photo_id}")
def delete_gallery_photo(
    photo_id: str,
    actor_role: str = Depends(require_role("role1")),
):
    init_db()
    if not photo_id.isdigit():
        raise HTTPException(status_code=400, detail="Invalid photo ID")
    conn = get_conn()
    try:
        cur = conn.execute("DELETE FROM gallery_photos WHERE id = ?", (int(photo_id),))
        if cur.rowcount == 0:
            raise HTTPException(status_code=404, detail="Photo not found")
        log_audit(conn, actor_role, "delete_gallery_photo", "gallery", photo_id)
        conn.commit()
        return {"message": "Photo removed from gallery"}
    finally:
        conn.close()


# ---------- Phase 9: Monthly Reports & Admin Backup ----------

@app.get("/api/reports/monthly")
def get_monthly_report(
    month: Optional[str] = Query(default=None),
    actor_role: str = Depends(require_role("role1", "role2")),
):
    init_db()
    target_month = (month or datetime.now(timezone.utc).strftime("%Y-%m")).strip()
    conn = get_conn()
    try:
        pay_rows = conn.execute(
            """
            SELECT * FROM payments
            WHERE (status = 'paid' OR status IS NULL)
              AND (month_label = ? OR substr(created_at, 1, 7) = ?)
            """,
            (target_month, target_month),
        ).fetchall()
        pays = [row_to_dict(r) for r in pay_rows]
        cash_collected = sum(int(p.get("amount") or 0) for p in pays if p.get("payment_mode") == "cash")
        upi_collected = sum(int(p.get("amount") or 0) for p in pays if p.get("payment_mode") == "upi")
        total_collected = sum(int(p.get("amount") or 0) for p in pays)

        exp_rows = conn.execute(
            """
            SELECT e.*, c.name AS category_name, c.name_te AS category_name_te
            FROM expenses e
            LEFT JOIN expense_categories c ON e.category_id = c.id
            WHERE e.status = 'logged'
              AND (e.month_key = ? OR substr(e.created_at, 1, 7) = ?)
            ORDER BY e.created_at DESC
            """,
            (target_month, target_month),
        ).fetchall()
        exps = [row_to_dict(r) for r in exp_rows]
        cash_spent = sum(int(e.get("amount") or 0) for e in exps if e.get("source") == "cash")
        bank_spent = sum(int(e.get("amount") or 0) for e in exps if e.get("source") == "bank")
        total_expenses = sum(int(e.get("amount") or 0) for e in exps)

        cat_map: dict[str, dict] = {}
        for e in exps:
            cid = e.get("category_id")
            cname = e.get("category_name") or "Uncategorized"
            cname_te = e.get("category_name_te") or cname
            key = str(cid) if cid is not None else "none"
            if key not in cat_map:
                cat_map[key] = {
                    "category_id": cid,
                    "category_name": cname,
                    "category_name_te": cname_te,
                    "total": 0,
                }
            cat_map[key]["total"] += int(e.get("amount") or 0)

        return {
            "month": target_month,
            "cash_collected": cash_collected,
            "upi_collected": upi_collected,
            "total_collected": total_collected,
            "cash_spent": cash_spent,
            "bank_spent": bank_spent,
            "total_expenses": total_expenses,
            "net_month_balance": total_collected - total_expenses,
            "paid_payments_count": len(pays),
            "logged_expenses_count": len(exps),
            "category_breakdown": list(cat_map.values()),
            "expenses": exps,
        }
    finally:
        conn.close()


@app.get("/api/admin/export-backup")
def export_admin_backup(actor_role: str = Depends(require_role("role1"))):
    init_db()
    now = _now_iso()
    tables = (
        "settings",
        "houses",
        "payments",
        "expenses",
        "events",
        "committees",
        "staff_volunteers",
        "devotees",
        "expense_categories",
        "gallery_photos",
        "reminders",
        "audit_logs",
    )
    conn = get_conn()
    try:
        snapshot: dict = {"exported_at": now, "tables": {}}
        for tbl in tables:
            rows = conn.execute(f"SELECT * FROM {tbl}").fetchall()
            snapshot["tables"][tbl] = [row_to_dict(r) for r in rows]
        log_audit(conn, actor_role, "export_backup", "database", "json", f"tables={len(tables)}")
        conn.commit()
        return snapshot
    finally:
        conn.close()


if FRONTEND_DIR.exists():
    app.mount("/", StaticFiles(directory=str(FRONTEND_DIR), html=True), name="frontend")
