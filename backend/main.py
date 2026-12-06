import html
import os
import re
import uuid
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from pathlib import Path
from typing import Literal, Optional

from bson import ObjectId
from fastapi import FastAPI, File, Form, HTTPException, Query, Request, UploadFile
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse, JSONResponse
from fastapi.staticfiles import StaticFiles
from pydantic import BaseModel, Field
from pymongo.errors import PyMongoError

from database import DB_NAME, get_client, get_db, init_db

BASE_DIR = Path(__file__).resolve().parent
FRONTEND_DIR = BASE_DIR.parent / "frontend"
UPLOADS_DIR = BASE_DIR / "uploads"
AUDIO_DIR = UPLOADS_DIR / "voice_reminders"
UPLOADS_DIR.mkdir(parents=True, exist_ok=True)
AUDIO_DIR.mkdir(parents=True, exist_ok=True)

PLAN_AMOUNTS = {
    "monthly": 50,
    "6m": 300,
    "1y": 600,
}

PLAN_LABELS = {
    "monthly": "Monthly (₹50)",
    "6m": "6 Months Advance (₹300)",
    "1y": "1 Year Advance (₹600)",
}


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def _serialize(doc: dict) -> dict:
    if doc and "_id" in doc:
        doc["id"] = str(doc.pop("_id"))
    return doc


@asynccontextmanager
async def lifespan(app: FastAPI):
    try:
        init_db()
        print(f"[Mana Gudi] MongoDB connected and initialized successfully (db={get_db().name}).")
    except Exception as exc:
        print(f"[Mana Gudi] ERROR: MongoDB connection/init failed on startup: {exc}")
    yield


app = FastAPI(title="Mana Gudi API", version="1.0.0", lifespan=lifespan)


@app.exception_handler(PyMongoError)
async def pymongo_exception_handler(request: Request, exc: PyMongoError):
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


class DevoteeLoginRequest(BaseModel):
    name: str = Field(..., min_length=2)
    phone: str = Field(..., min_length=10)


class ExpenseCreate(BaseModel):
    where_it_went: str = Field(..., min_length=2)
    where_it_went_te: str = ""
    amount: int = Field(..., ge=1)
    why: str = Field(..., min_length=2)
    why_te: str = ""
    source: Literal["cash", "bank"] = "cash"
    bill_url: str = ""
    status: Literal["logged", "pending_review"] = "logged"
    submitted_by: str = "Account Writer"
    logged_by: str = "Account Writer"
    month_key: Optional[str] = None


class ExpenseApprove(BaseModel):
    where_it_went: Optional[str] = None
    amount: Optional[int] = Field(default=None, ge=1)
    why: Optional[str] = None
    source: Literal["cash", "bank"] = "cash"
    bill_url: Optional[str] = None
    logged_by: str = "Account Writer"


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


# ---------- Routes ----------

@app.post("/api/auth/devotee-login")
def devotee_login(payload: DevoteeLoginRequest):
    """Register or log in a devotee/house by Name and 10-digit Indian phone number."""
    db = get_db()
    init_db()

    digits = re.sub(r"\D", "", payload.phone)
    if len(digits) == 12 and digits.startswith("91"):
        digits = digits[2:]
    if len(digits) != 10 or digits[0] not in "6789":
        raise HTTPException(status_code=400, detail="Enter a valid 10-digit Indian mobile number")

    normalized_phone = f"+91{digits}"
    name_clean = payload.name.strip()
    now = _now_iso()

    existing = db.houses.find_one({"phone": {"$in": [normalized_phone, digits]}})
    if existing:
        existing_name = (existing.get("resident_name") or "").strip()
        if not existing_name and name_clean:
            existing = db.houses.find_one_and_update(
                {"_id": existing["_id"]},
                {
                    "$set": {
                        "resident_name": name_clean,
                        "resident_name_te": existing.get("resident_name_te") or name_clean,
                        "updated_at": now,
                    }
                },
                return_document=True,
            )
        return {"house": _serialize(existing), "is_new": False}

    last_house = db.houses.find_one(sort=[("house_number", -1)])
    next_num = (last_house["house_number"] if last_house else 0) + 1
    new_house = {
        "house_number": next_num,
        "house_code": f"H-{next_num:03d}",
        "resident_name": name_clean,
        "resident_name_te": name_clean,
        "phone": normalized_phone,
        "status": "pending",
        "plan_type": None,
        "paid_until": None,
        "last_paid_amount": 0,
        "last_payment_mode": None,
        "last_paid_at": None,
        "created_at": now,
        "updated_at": now,
    }
    inserted = db.houses.insert_one(new_house)
    new_house["_id"] = inserted.inserted_id
    return {"house": _serialize(new_house), "is_new": True}


@app.get("/api/upi-config")
def get_upi_config():
    db = get_db()
    init_db()
    cfg = db.settings.find_one({"_id": "temple_config"}) or {}
    return {
        "upi_id": cfg.get("upi_id", ""),
        "payee_name": cfg.get("payee_name", ""),
        "qr_url": cfg.get("qr_url", ""),
    }


@app.post("/api/upi-config")
async def update_upi_config(
    upi_id: str = Form(""),
    payee_name: str = Form(""),
    qr_file: Optional[UploadFile] = File(default=None),
):
    db = get_db()
    init_db()
    updates = {
        "upi_id": upi_id.strip(),
        "payee_name": payee_name.strip(),
        "updated_at": _now_iso(),
    }

    if qr_file is not None and qr_file.filename:
        ext = Path(qr_file.filename).suffix.lower()
        if ext not in {".png", ".jpg", ".jpeg", ".webp"}:
            ext = ".png"
        content = await qr_file.read()
        if len(content) > 5 * 1024 * 1024:
            raise HTTPException(status_code=400, detail="QR image too large (max 5MB)")
        filename = f"temple_qr_{uuid.uuid4().hex[:10]}{ext}"
        (UPLOADS_DIR / filename).write_bytes(content)
        updates["qr_url"] = f"/uploads/{filename}"

    db.settings.update_one(
        {"_id": "temple_config"},
        {"$set": updates},
        upsert=True,
    )
    cfg = db.settings.find_one({"_id": "temple_config"}) or {}
    return {
        "message": "Temple UPI & QR settings saved",
        "upi_id": cfg.get("upi_id", updates["upi_id"]),
        "payee_name": cfg.get("payee_name", updates["payee_name"]),
        "qr_url": cfg.get("qr_url", ""),
    }


@app.get("/api/health")
def health_check():
    try:
        client = get_client()
        client.admin.command("ping")
        return JSONResponse(
            status_code=200,
            content={"status": "ok", "db_connected": True, "database": DB_NAME},
        )
    except Exception as exc:
        return JSONResponse(
            status_code=503,
            content={"status": "error", "db_connected": False, "error": str(exc)},
        )


@app.get("/api/dashboard")
def get_dashboard(role: Optional[str] = Query(default="role1")):
    db = get_db()
    init_db()

    # Aggregate payments by mode
    cash_in = 0
    bank_in = 0
    for row in db.payments.aggregate([
        {"$group": {"_id": "$payment_mode", "total": {"$sum": "$amount"}}}
    ]):
        if row["_id"] == "cash":
            cash_in = row["total"]
        elif row["_id"] == "upi":
            bank_in = row["total"]

    # Aggregate logged expenses by source
    cash_out = 0
    bank_out = 0
    for row in db.expenses.aggregate([
        {"$match": {"status": "logged"}},
        {"$group": {"_id": "$source", "total": {"$sum": "$amount"}}}
    ]):
        if row["_id"] == "cash":
            cash_out = row["total"]
        elif row["_id"] == "bank":
            bank_out = row["total"]

    cash_in_hand = cash_in - cash_out
    bank_balance = bank_in - bank_out
    total_balance = cash_in_hand + bank_balance

    upcoming_events_count = db.events.count_documents({})

    response = {
        "cash_in_hand": cash_in_hand,
        "bank_balance": bank_balance,
        "total_balance": total_balance,
        "total_collected": cash_in + bank_in,
        "total_expenses": cash_out + bank_out,
        "cash_collected": cash_in,
        "upi_collected": bank_in,
        "cash_spent": cash_out,
        "bank_spent": bank_out,
        "upcoming_events_count": upcoming_events_count,
    }

    # Omit paid/pending house breakdown for Role 3 (Community view)
    if role != "role3":
        counts = {"paid": 0, "advance": 0, "pending": 0}
        for row in db.houses.aggregate([
            {"$group": {"_id": "$status", "count": {"$sum": 1}}}
        ]):
            if row["_id"] in counts:
                counts[row["_id"]] = row["count"]

        response.update({
            "houses_paid": counts["paid"],
            "houses_advance": counts["advance"],
            "houses_pending": counts["pending"],
            "total_houses": sum(counts.values()),
            "pending_bills_count": db.expenses.count_documents({"status": "pending_review"}),
        })

    return response


@app.get("/api/houses")
def list_houses(
    status: Optional[str] = Query(default=None),
    q: Optional[str] = Query(default=None),
):
    db = get_db()
    init_db()
    query: dict = {}
    if status and status != "all":
        query["status"] = status
    if q:
        q_clean = q.strip()
        if q_clean.isdigit():
            query["$or"] = [
                {"house_number": int(q_clean)},
                {"house_code": {"$regex": q_clean, "$options": "i"}},
                {"phone": {"$regex": q_clean, "$options": "i"}},
            ]
        else:
            query["$or"] = [
                {"resident_name": {"$regex": q_clean, "$options": "i"}},
                {"resident_name_te": {"$regex": q_clean, "$options": "i"}},
                {"house_code": {"$regex": q_clean, "$options": "i"}},
            ]

    houses = [_serialize(h) for h in db.houses.find(query).sort("house_number", 1)]
    return {"houses": houses, "count": len(houses)}


@app.get("/api/houses/{house_id}")
def get_single_house(house_id: str):
    """Fetch a single house record by number (1-100) or code (H-001..H-100)."""
    db = get_db()
    init_db()

    cleaned = house_id.strip().upper()
    if cleaned.startswith("H-"):
        cleaned = cleaned[2:]
    if not cleaned.isdigit():
        raise HTTPException(status_code=400, detail="Invalid house ID")

    house_number = int(cleaned)
    if house_number < 1:
        raise HTTPException(status_code=404, detail="House not found")

    house = db.houses.find_one({"house_number": house_number}, {"phone": 0})
    if not house:
        raise HTTPException(status_code=404, detail="House not found")
    return _serialize(house)


@app.patch("/api/houses/{house_number}")
def update_house(house_number: int, payload: HouseUpdate):
    db = get_db()
    updates = {k: v for k, v in payload.model_dump().items() if v is not None}
    if not updates:
        raise HTTPException(status_code=400, detail="No fields provided to update")
    updates["updated_at"] = _now_iso()
    res = db.houses.find_one_and_update(
        {"house_number": house_number},
        {"$set": updates},
        return_document=True,
    )
    if not res:
        raise HTTPException(status_code=404, detail="House not found")
    return _serialize(res)


@app.get("/api/payments")
def list_payments(house_number: Optional[int] = Query(default=None), limit: int = 50):
    db = get_db()
    query = {"house_number": house_number} if house_number else {}
    items = [_serialize(p) for p in db.payments.find(query).sort("created_at", -1).limit(limit)]
    return {"payments": items}


@app.post("/api/payments")
def create_payment(payload: PaymentCreate):
    db = get_db()
    house = db.houses.find_one({"house_number": payload.house_number})
    if not house:
        raise HTTPException(status_code=404, detail="House not found")

    amount = payload.amount
    now = _now_iso()
    current_month = datetime.now(timezone.utc).strftime("%Y-%m")

    notes = payload.notes.strip() or f"Temple Contribution (₹{amount})"
    if payload.upi_ref:
        notes = f"{notes} (UPI Ref: {payload.upi_ref})"

    payment_doc = {
        "house_number": house["house_number"],
        "house_code": house["house_code"],
        "resident_name": house["resident_name"],
        "resident_name_te": house.get("resident_name_te", house["resident_name"]),
        "amount": amount,
        "payment_mode": payload.payment_mode,
        "collected_by": payload.collected_by,
        "month_label": current_month,
        "notes": notes,
        "created_at": now,
    }
    inserted = db.payments.insert_one(payment_doc)
    payment_doc["_id"] = inserted.inserted_id

    updated_house = db.houses.find_one_and_update(
        {"house_number": payload.house_number},
        {
            "$set": {
                "status": "paid",
                "paid_until": current_month,
                "last_paid_amount": amount,
                "last_payment_mode": payload.payment_mode,
                "last_paid_at": now,
                "updated_at": now,
            }
        },
        return_document=True,
    )

    return {
        "message": "Payment recorded successfully",
        "payment": _serialize(payment_doc),
        "house": _serialize(updated_house),
    }


@app.get("/api/expenses")
def list_expenses(
    month: Optional[str] = Query(default=None),
    status: Optional[str] = Query(default=None),
):
    db = get_db()
    query: dict = {}
    if month:
        query["month_key"] = month
    if status:
        query["status"] = status

    items = [_serialize(e) for e in db.expenses.find(query).sort("created_at", -1)]

    cash_total = sum(e["amount"] for e in items if e.get("status") == "logged" and e.get("source") == "cash")
    bank_total = sum(e["amount"] for e in items if e.get("status") == "logged" and e.get("source") == "bank")
    pending_bills = [e for e in items if e.get("status") == "pending_review"]

    return {
        "expenses": items,
        "summary": {
            "cash_total": cash_total,
            "bank_total": bank_total,
            "grand_total": cash_total + bank_total,
            "logged_count": sum(1 for e in items if e.get("status") == "logged"),
            "pending_review_count": len(pending_bills),
        },
    }


@app.post("/api/expenses")
def create_expense(payload: ExpenseCreate):
    db = get_db()
    now = _now_iso()
    month_key = payload.month_key or datetime.now(timezone.utc).strftime("%Y-%m")
    doc = {
        "where_it_went": payload.where_it_went.strip(),
        "where_it_went_te": payload.where_it_went_te.strip() or payload.where_it_went.strip(),
        "amount": payload.amount,
        "why": payload.why.strip(),
        "why_te": payload.why_te.strip() or payload.why.strip(),
        "source": payload.source,
        "bill_url": payload.bill_url.strip(),
        "status": payload.status,
        "submitted_by": payload.submitted_by,
        "logged_by": payload.logged_by,
        "month_key": month_key,
        "created_at": now,
    }
    inserted = db.expenses.insert_one(doc)
    doc["_id"] = inserted.inserted_id
    return {"message": "Expense saved", "expense": _serialize(doc)}


@app.patch("/api/expenses/{expense_id}/approve")
def approve_expense(expense_id: str, payload: ExpenseApprove):
    db = get_db()
    if not ObjectId.is_valid(expense_id):
        raise HTTPException(status_code=400, detail="Invalid expense ID")

    updates: dict = {"status": "logged", "source": payload.source, "logged_by": payload.logged_by}
    if payload.where_it_went:
        updates["where_it_went"] = payload.where_it_went.strip()
    if payload.amount is not None:
        updates["amount"] = payload.amount
    if payload.why:
        updates["why"] = payload.why.strip()
    if payload.bill_url is not None:
        updates["bill_url"] = payload.bill_url.strip()

    res = db.expenses.find_one_and_update(
        {"_id": ObjectId(expense_id)},
        {"$set": updates},
        return_document=True,
    )
    if not res:
        raise HTTPException(status_code=404, detail="Expense not found")
    return {"message": "Expense approved and logged", "expense": _serialize(res)}


@app.post("/api/upload-bill")
async def upload_bill(file: UploadFile = File(...)):
    ext = Path(file.filename or "bill.jpg").suffix.lower()
    if ext not in {".png", ".jpg", ".jpeg", ".webp", ".pdf"}:
        ext = ".jpg"
    filename = f"bill_{uuid.uuid4().hex[:10]}{ext}"
    dest = UPLOADS_DIR / filename
    content = await file.read()
    if len(content) > 5 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="File too large (max 5MB)")
    dest.write_bytes(content)
    return {"bill_url": f"/uploads/{filename}", "filename": filename}


@app.get("/api/events")
def list_events():
    db = get_db()
    init_db()
    items = [_serialize(ev) for ev in db.events.find({}).sort("event_date", 1)]
    return {"events": items}


@app.post("/api/events")
def create_event(payload: EventCreate):
    db = get_db()
    now = _now_iso()
    doc = {
        "title": payload.title.strip(),
        "title_te": payload.title_te.strip() or payload.title.strip(),
        "event_type": payload.event_type,
        "event_date": payload.event_date,
        "event_time": payload.event_time,
        "location": payload.location.strip(),
        "description": payload.description.strip(),
        "description_te": payload.description_te.strip() or payload.description.strip(),
        "created_by": payload.created_by,
        "created_at": now,
    }
    inserted = db.events.insert_one(doc)
    doc["_id"] = inserted.inserted_id
    return {"message": "Event posted", "event": _serialize(doc)}


@app.delete("/api/events/{event_id}")
def delete_event(event_id: str):
    db = get_db()
    if not ObjectId.is_valid(event_id):
        raise HTTPException(status_code=400, detail="Invalid event ID")
    res = db.events.delete_one({"_id": ObjectId(event_id)})
    if res.deleted_count == 0:
        raise HTTPException(status_code=404, detail="Event not found")
    return {"message": "Event deleted"}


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


def _build_reminder_scripts(house: dict) -> tuple[str, str]:
    name_te = house.get("resident_name_te") or house["resident_name"]
    name_en = house["resident_name"]
    house_code = house["house_code"]

    script_te = (
        f"నమస్కారం {name_te} గారు. మన గుడి ఆలయ కమిటీ నుండి వినతి. "
        f"మీ ఇల్లు {house_code} యొక్క ఈ నెల ₹50 ఆలయ సేవా విరాళం ఇంకా అందలేదు. "
        f"దయచేసి యూపీఐ ద్వారా లేదా ఆలయ నిర్వాహకులకు నగదు రూపంలో అందజేయగలరు. ధన్యవాదాలు."
    )
    script_en = (
        f"Namaskaram {name_en} garu. A polite reminder from the Mana Gudi Temple Committee. "
        f"This month's ₹50 temple seva contribution for house {house_code} is still pending. "
        f"Kindly pay via UPI or cash to the temple organizer. Thank you."
    )
    return script_te, script_en


def _get_custom_audio_path() -> Optional[Path]:
    for ext in (".mp3", ".wav", ".ogg", ".m4a", ".webm"):
        p = AUDIO_DIR / f"custom_reminder{ext}"
        if p.exists():
            return p
    return None


async def _generate_telugu_mp3(house_number: int, script_te: str) -> tuple[Optional[Path], Optional[str]]:
    dest = AUDIO_DIR / f"reminder_h{house_number:03d}.mp3"
    # 1. Try edge-tts (te-IN-ShrutiNeural)
    try:
        import edge_tts

        communicate = edge_tts.Communicate(script_te, "te-IN-ShrutiNeural")
        await communicate.save(str(dest))
        return dest, None
    except Exception as edge_exc:
        # 2. Fallback to gTTS
        try:
            from gtts import gTTS

            tts = gTTS(text=script_te, lang="te", slow=False)
            tts.save(str(dest))
            return dest, None
        except Exception as gtts_exc:
            if dest.exists():
                return dest, f"Using cached MP3 ({edge_exc})"
            return None, f"edge-tts: {edge_exc}; gTTS: {gtts_exc}"


def _get_temple_config(db) -> dict:
    cfg = db.settings.find_one({"_id": "temple_config"}) or {}
    return {
        "caller_phone": cfg.get("caller_phone", ""),
        "test_receiver_phone": cfg.get("test_receiver_phone", ""),
        "auto_dialer_active": bool(cfg.get("auto_dialer_active", False)),
    }


def _build_dialer_status(db) -> dict:
    cfg = _get_temple_config(db)
    queue = [_serialize(item) for item in db.auto_dialer_queue.find({}).sort("order", 1)]
    counts = {"queued": 0, "calling": 0, "completed": 0, "retry": 0}
    for item in queue:
        st = item.get("status", "queued")
        if st in counts:
            counts[st] += 1
    custom_audio = _get_custom_audio_path()
    return {
        "caller_phone": cfg["caller_phone"],
        "test_receiver_phone": cfg["test_receiver_phone"],
        "active": cfg["auto_dialer_active"],
        "custom_audio_active": custom_audio is not None,
        "custom_audio_name": custom_audio.name if custom_audio else None,
        "counts": counts,
        "queue": queue,
    }


@app.post("/api/reminders/custom-audio")
async def upload_custom_audio(file: UploadFile = File(...)):
    ext = Path(file.filename or "custom.mp3").suffix.lower()
    if ext not in {".mp3", ".wav", ".ogg", ".m4a", ".webm"}:
        raise HTTPException(status_code=400, detail="Only .mp3, .wav, .ogg, .m4a, or .webm audio files are supported")
    content = await file.read()
    if len(content) > 10 * 1024 * 1024:
        raise HTTPException(status_code=400, detail="Audio file too large (max 10MB)")

    # Remove any previous custom audio override
    for old_ext in (".mp3", ".wav", ".ogg", ".m4a", ".webm"):
        old_p = AUDIO_DIR / f"custom_reminder{old_ext}"
        if old_p.exists():
            old_p.unlink()

    dest = AUDIO_DIR / f"custom_reminder{ext}"
    dest.write_bytes(content)
    return {"message": "Custom Telugu audio saved", "filename": dest.name, "audio_url": "/api/reminders/audio/1"}


@app.delete("/api/reminders/custom-audio")
def clear_custom_audio():
    removed = False
    for ext in (".mp3", ".wav", ".ogg", ".m4a", ".webm"):
        p = AUDIO_DIR / f"custom_reminder{ext}"
        if p.exists():
            p.unlink()
            removed = True
    return {"message": "Reverted to natural Telugu TTS (te-IN-ShrutiNeural)", "removed": removed}


@app.post("/api/reminders/voice/{house_id}")
async def trigger_voice_reminder(house_id: str):
    db = get_db()
    init_db()
    house_number = _parse_house_number(house_id)
    house = db.houses.find_one({"house_number": house_number})
    if not house:
        raise HTTPException(status_code=404, detail="House not found")

    script_te, script_en = _build_reminder_scripts(house)
    custom = _get_custom_audio_path()
    audio_err = None
    if custom:
        audio_path = custom
    else:
        audio_path, audio_err = await _generate_telugu_mp3(house_number, script_te)

    phone = (house.get("phone") or "").strip()
    return {
        "house_number": house["house_number"],
        "house_code": house["house_code"],
        "resident_name": house["resident_name"],
        "resident_name_te": house.get("resident_name_te") or house["resident_name"],
        "phone": phone,
        "duration_seconds": 15,
        "script_te": script_te,
        "script_en": script_en,
        "audio_url": f"/api/reminders/audio/{house_number}" if audio_path else None,
        "audio_generated": audio_path is not None,
        "custom_audio_active": custom is not None,
        "audio_error": audio_err,
    }


@app.get("/api/reminders/audio/{house_id}")
async def get_reminder_audio(house_id: str):
    db = get_db()
    init_db()
    house_number = _parse_house_number(house_id)
    house = db.houses.find_one({"house_number": house_number})
    if not house:
        raise HTTPException(status_code=404, detail="House not found")

    custom = _get_custom_audio_path()
    if custom:
        media_type = "audio/wav" if custom.suffix == ".wav" else "audio/mpeg"
        return FileResponse(path=str(custom), media_type=media_type, filename=custom.name)

    dest = AUDIO_DIR / f"reminder_h{house_number:03d}.mp3"
    if not dest.exists():
        script_te, _ = _build_reminder_scripts(house)
        dest, err = await _generate_telugu_mp3(house_number, script_te)
        if not dest:
            raise HTTPException(
                status_code=503,
                detail=f"Telugu MP3 audio unavailable ({err}); use browser speech fallback.",
            )

    return FileResponse(
        path=str(dest),
        media_type="audio/mpeg",
        filename=f"mana_gudi_h{house_number:03d}_te.mp3",
    )


@app.post("/api/reminders/voice-preview")
async def generate_voice_reminder(payload: VoiceReminderRequest):
    return await trigger_voice_reminder(str(payload.house_number))


# ---------- Hands-Free Auto-Dialer Queue (Android SIM Bridge) ----------

class AutoDialerCompleteRequest(BaseModel):
    status: Literal["completed", "retry"] = "completed"
    notes: str = ""


@app.get("/api/auto-dialer/status")
def get_auto_dialer_status():
    db = get_db()
    init_db()
    return _build_dialer_status(db)


@app.post("/api/auto-dialer/start")
def start_auto_dialer():
    db = get_db()
    init_db()
    pending_houses = list(db.houses.find({"status": "pending"}).sort("house_number", 1))
    db.auto_dialer_queue.delete_many({})

    now = _now_iso()
    if pending_houses:
        queue_docs = []
        for idx, h in enumerate(pending_houses, start=1):
            script_te, _ = _build_reminder_scripts(h)
            queue_docs.append({
                "order": idx,
                "house_number": h["house_number"],
                "house_id": h["house_code"],
                "resident_name": h["resident_name"],
                "resident_name_te": h.get("resident_name_te") or h["resident_name"],
                "receiver_phone": (h.get("phone") or "").strip(),
                "audio_url": f"/api/reminders/audio/{h['house_number']}",
                "script_te": script_te,
                "status": "queued",
                "retry_count": 0,
                "created_at": now,
                "updated_at": now,
            })
        db.auto_dialer_queue.insert_many(queue_docs)

    db.settings.update_one(
        {"_id": "temple_config"},
        {"$set": {"auto_dialer_active": True, "updated_at": now}},
        upsert=True,
    )
    return _build_dialer_status(db)


@app.post("/api/auto-dialer/stop")
def stop_auto_dialer():
    db = get_db()
    init_db()
    db.settings.update_one(
        {"_id": "temple_config"},
        {"$set": {"auto_dialer_active": False, "updated_at": _now_iso()}},
        upsert=True,
    )
    return _build_dialer_status(db)


@app.get("/api/auto-dialer/next")
def get_next_auto_dialer_call():
    db = get_db()
    init_db()
    cfg = _get_temple_config(db)
    if not cfg["auto_dialer_active"]:
        return {"has_next": False, "active": False, "message": "Auto-dialer queue is stopped."}

    now = _now_iso()
    next_item = db.auto_dialer_queue.find_one_and_update(
        {"status": "queued"},
        {"$set": {"status": "calling", "started_at": now, "updated_at": now}},
        sort=[("order", 1)],
        return_document=True,
    )
    if not next_item:
        return {"has_next": False, "active": True, "message": "All queued houses have been processed."}

    return {
        "has_next": True,
        "active": True,
        "house_id": next_item["house_id"],
        "house_number": next_item["house_number"],
        "resident_name": next_item["resident_name"],
        "caller_phone": cfg["caller_phone"],
        "receiver_phone": next_item["receiver_phone"],
        "audio_url": next_item["audio_url"],
        "script_te": next_item["script_te"],
    }


@app.post("/api/auto-dialer/complete/{house_id}")
def complete_auto_dialer_call(
    house_id: str,
    payload: Optional[AutoDialerCompleteRequest] = None,
):
    db = get_db()
    init_db()
    house_number = _parse_house_number(house_id)
    req_status = payload.status if payload else "completed"
    now = _now_iso()

    item = db.auto_dialer_queue.find_one({"house_number": house_number})
    if not item:
        raise HTTPException(status_code=404, detail="House not in auto-dialer queue")

    if req_status == "retry":
        db.auto_dialer_queue.update_one(
            {"house_number": house_number},
            {"$set": {"status": "queued", "updated_at": now}, "$inc": {"retry_count": 1}},
        )
    else:
        db.auto_dialer_queue.update_one(
            {"house_number": house_number},
            {"$set": {"status": "completed", "completed_at": now, "updated_at": now}},
        )

    db.reminders.insert_one({
        "house_number": house_number,
        "house_code": item["house_id"],
        "phone": item["receiver_phone"],
        "script_te": item["script_te"],
        "mode": "android_sim_bridge",
        "call_status": req_status,
        "created_at": now,
    })

    return _build_dialer_status(db)


if FRONTEND_DIR.exists():
    app.mount("/", StaticFiles(directory=str(FRONTEND_DIR), html=True), name="frontend")
