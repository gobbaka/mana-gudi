import os
from datetime import datetime, timezone
from pathlib import Path
from dotenv import load_dotenv
from pymongo import MongoClient, ASCENDING, DESCENDING

# Load backend/.env without overwriting existing environment variables
ENV_PATH = Path(__file__).resolve().parent / ".env"
load_dotenv(dotenv_path=ENV_PATH, override=False)

MONGODB_URI = os.getenv("MONGODB_URI", "mongodb://localhost:27017")
DB_NAME = os.getenv("DB_NAME", "mana_gudi")

_client: MongoClient | None = None


def get_client() -> MongoClient:
    global _client
    if _client is None:
        _client = MongoClient(MONGODB_URI, serverSelectionTimeoutMS=5000)
    return _client


def get_db():
    return get_client()[DB_NAME]


SURNAMES = [
    ("Rao", "రావు"),
    ("Reddy", "రెడ్డి"),
    ("Sharma", "శర్మ"),
    ("Naidu", "నాయుడు"),
    ("Murthy", "మూర్తి"),
    ("Prasad", "ప్రసాద్"),
    ("Sastry", "శాస్త్రి"),
    ("Raju", "రాజు"),
    ("Goud", "గౌడ్"),
    ("Varma", "వర్మ"),
]

FIRST_NAMES = [
    ("Venkateswara", "వెంకటేశ్వర"),
    ("Lakshmi", "లక్ష్మి"),
    ("Sita Rama", "సీతారామ"),
    ("Subba", "సుబ్బా"),
    ("Padma", "పద్మ"),
    ("Narasimha", "నరసింహ"),
    ("Satyanarayana", "సత్యనారాయణ"),
    ("Annapurna", "అన్నపూర్ణ"),
    ("Krishna", "కృష్ణ"),
    ("Srinivasa", "శ్రీనివాస"),
]


def _now_iso() -> str:
    return datetime.now(timezone.utc).isoformat()


def init_db() -> None:
    """Initialize indexes and seed 100 houses (plus sample ledger/events) if empty."""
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

    # Ensure temple SIM bridge config exists
    if not db.settings.find_one({"_id": "temple_config"}):
        db.settings.insert_one({
            "_id": "temple_config",
            "caller_phone": "+918179775841",
            "test_receiver_phone": "+919381431855",
            "auto_dialer_active": False,
            "updated_at": _now_iso(),
        })

    if db.houses.count_documents({}) > 0:
        # Ensure H-001 has the test receiver phone (+919381431855) and pending status if still on old test seed
        h1 = db.houses.find_one({"house_number": 1})
        if h1 and h1.get("phone") in (None, "", "9848010001", "+918179775841"):
            db.houses.update_one(
                {"house_number": 1},
                {"$set": {"phone": "+919381431855", "status": "pending", "updated_at": _now_iso()}},
            )
        return

    now = _now_iso()
    current_month = datetime.now(timezone.utc).strftime("%Y-%m")
    houses = []
    payments = []

    for i in range(1, 101):
        fn_en, fn_te = FIRST_NAMES[(i - 1) % len(FIRST_NAMES)]
        sn_en, sn_te = SURNAMES[((i - 1) // len(FIRST_NAMES)) % len(SURNAMES)]
        resident_en = f"{fn_en} {sn_en}"
        resident_te = f"{fn_te} {sn_te}"
        house_code = f"H-{i:03d}"

        # Seed first 16 houses as already paid/advance so dashboard has realistic live totals
        status = "pending"
        plan_type = None
        paid_until = None
        last_paid_amount = 0
        last_payment_mode = None
        last_paid_at = None

        if 2 <= i <= 16:
            status = "paid"
            plan_type = "contribution"
            paid_until = current_month
            last_paid_amount = 50 if i <= 11 else (100 if i <= 14 else 250)
            last_payment_mode = "cash" if i % 2 == 1 else "upi"
            last_paid_at = now
            payments.append({
                "house_number": i,
                "house_code": house_code,
                "resident_name": resident_en,
                "resident_name_te": resident_te,
                "amount": last_paid_amount,
                "payment_mode": last_payment_mode,
                "collected_by": "Temple Organizer" if last_payment_mode == "cash" else "Self (UPI)",
                "month_label": current_month,
                "notes": f"Temple Contribution (₹{last_paid_amount})",
                "created_at": now,
            })

        houses.append({
            "house_number": i,
            "house_code": house_code,
            "resident_name": resident_en,
            "resident_name_te": resident_te,
            "phone": "+919381431855" if i == 1 else f"+9198480{10000 + i:05d}",
            "status": status,
            "plan_type": plan_type,
            "paid_until": paid_until,
            "last_paid_amount": last_paid_amount,
            "last_payment_mode": last_payment_mode,
            "last_paid_at": last_paid_at,
            "updated_at": now,
        })

    db.houses.insert_many(houses)
    if payments:
        db.payments.insert_many(payments)

    if db.expenses.count_documents({}) == 0:
        db.expenses.insert_many([
            {
                "where_it_went": "Sri Lakshmi Flower & Pooja Mart",
                "where_it_went_te": "శ్రీ లక్ష్మి పూల & పూజా సామాగ్రి",
                "amount": 450,
                "why": "Fresh flowers, garlands, camphor & kumkum for Saturday Suprabhata Seva",
                "why_te": "శనివారం సుప్రభాత సేవ కోసం పూలు, మాలలు, కర్పూరం & కుంకుమ",
                "source": "cash",
                "bill_url": "",
                "status": "logged",
                "submitted_by": "Temple Organizer",
                "logged_by": "Account Writer",
                "month_key": current_month,
                "created_at": now,
            },
            {
                "where_it_went": "TSSPDCL Temple Electricity Bill",
                "where_it_went_te": "ఆలయ విద్యుత్ బిల్లు",
                "amount": 680,
                "why": "Monthly temple lighting and sound system electricity charges",
                "why_te": "ఆలయ దీపాలు మరియు సౌండ్ సిస్టమ్ నెలవారీ విద్యుత్ బిల్లు",
                "source": "bank",
                "bill_url": "",
                "status": "logged",
                "submitted_by": "Account Writer",
                "logged_by": "Account Writer",
                "month_key": current_month,
                "created_at": now,
            },
        ])

    if db.events.count_documents({}) == 0:
        db.events.insert_many([
            {
                "title": "Saturday Venkateswara Suprabhata & Archana",
                "title_te": "శనివారం శ్రీ వెంకటేశ్వర సుప్రభాతం & అర్చన",
                "event_type": "pooja",
                "event_date": "2026-12-12",
                "event_time": "06:30 AM",
                "location": "Main Sanctum, Mana Gudi",
                "description": "Morning abhishekam followed by community prasadam distribution.",
                "description_te": "ఉదయం అభిషేకం మరియు భక్తులకు ప్రసాద వితరణ.",
                "created_by": "Temple Organizer",
                "created_at": now,
            },
            {
                "title": "Pournami Lalitha Sahasranama & Bhajans",
                "title_te": "పౌర్ణమి లలితా సహస్రనామ పారాయణం & భజనలు",
                "event_type": "bhajan",
                "event_date": "2026-12-15",
                "event_time": "06:00 PM",
                "location": "Temple Mandapam",
                "description": "Evening devotional bhajans by community elders and families.",
                "description_te": "సాయంత్రం కాలనీ పెద్దలు మరియు కుటుంబ సభ్యులచే భక్తి భజనలు.",
                "created_by": "Temple Organizer",
                "created_at": now,
            },
        ])
