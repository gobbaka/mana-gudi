# Mana Gudi (మన గుడి) — Community Temple & 100-House Management PWA

An elder-friendly, mobile-first Telugu + English Progressive Web App (PWA) for managing a 100-house community temple, built with **FastAPI**, **PyMongo (MongoDB)**, and vanilla **HTML/CSS/JS**.

## Features by Role

1. **Role 1 — Temple Organizer & Collector**
   - Record offline cash payments (`₹50` Monthly, `₹300` 6M Advance, `₹600` 1Y Advance).
   - View & filter the 100-house status grid (`Paid`, `Advance`, `Pending`).
   - Trigger a **15-second polite Telugu voice reminder** preview for unpaid houses.
   - Post upcoming Pooja, Bhajan, Festival, and Annadanam schedules.
   - Pass expense bills (with optional bill photo upload/URL) to the Account Writer.

2. **Role 2 — Account Writer**
   - Review and approve bills passed by the Organizer (deducting from `Cash` or `Bank`).
   - Log temple expenses ("where it went, how much, and why") with bill photo upload or URL.
   - Generate a printable **Monthly Summary & Receipt** report.

3. **Role 3 — Community Members (100 Houses)**
   - View live **Total Temple Balance** (`Bank + Cash in Hand`).
   - Check individual house payment status and pay via **UPI (`managudi@upi`)** with instant status & balance updates.
   - View upcoming Poojas & Bhajans and transparent temple expenses with bill receipts.

---

## Project Structure

```text
mana-gudi/
├── backend/
│   ├── .env               # (Your existing MongoDB config: MONGODB_URI, DB_NAME=mana_gudi)
│   ├── requirements.txt
│   ├── database.py        # PyMongo connection & auto-seeding of 100 houses
│   └── main.py            # FastAPI REST API + CORS + bill uploads
├── frontend/
│   ├── index.html         # Mobile-first PWA UI with Telugu/English toggle
│   ├── styles.css
│   ├── app.js
│   ├── manifest.json
│   └── sw.js
└── README.md
```

---

## How to Run Locally

### 1. Configure `backend/.env`
Ensure `backend/.env` contains your MongoDB connection details (do not commit secrets):
```env
MONGODB_URI=mongodb://localhost:27017
DB_NAME=mana_gudi
```

### 2. Install Backend Dependencies & Start FastAPI
```bash
cd backend
pip install -r requirements.txt
uvicorn main:app --reload --host 127.0.0.1 --port 8080
```
On startup, `database.py` automatically creates indexes and initializes the **100 houses** (`H-001` to `H-100`) if the `houses` collection is empty.

### 3. Open the App
FastAPI serves the `frontend/` PWA directly at `/` with CORS enabled:
- **App URL:** `http://127.0.0.1:8080`
- **API Docs:** `http://127.0.0.1:8080/docs`
