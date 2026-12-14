"""End-to-end regression suite covering Phases 1–10 on an isolated temporary SQLite DB."""

import io
import os
import sys
import tempfile
from datetime import datetime, timezone
from pathlib import Path

BACKEND_DIR = Path(__file__).resolve().parent.parent
sys.path.insert(0, str(BACKEND_DIR))

from fastapi.testclient import TestClient  # noqa: E402
import database as dbmod  # noqa: E402
import main as mainmod  # noqa: E402


def run_e2e_regression() -> None:
    tmp = tempfile.NamedTemporaryFile(suffix=".db", delete=False)
    tmp.close()
    tmp_path = Path(tmp.name)

    orig_db = dbmod.DB_PATH
    dbmod.DB_PATH = tmp_path
    mainmod.DB_PATH = tmp_path
    dbmod.init_db()
    mainmod._FAILED_LOGIN_ATTEMPTS.clear()

    try:
        client = TestClient(mainmod.app)
        yr = datetime.now(timezone.utc).year

        # a) Health check
        h_res = client.get("/api/health")
        assert h_res.status_code == 200, h_res.text
        h_json = h_res.json()
        assert h_json["status"] == "ok" and h_json["db"] == "connected" and h_json["version"] == "prd-complete-v10", h_json

        # b) Devotee login & default dashboard behavior
        dev_res = client.post("/api/auth/devotee-login", json={"name": "Raju", "phone": "9876543210"})
        assert dev_res.status_code == 200, dev_res.text
        house = dev_res.json()["house"]
        hnum = house["house_number"]

        dash_default = client.get("/api/dashboard")
        assert dash_default.status_code == 200 and dash_default.json()["total_houses"] == 1, dash_default.json()

        # c) Role login, rate limit (429), RBAC (401/403), phone masking, role logout
        assert client.get("/api/houses").json()["houses"][0]["phone"] == "+91XXXXXX3210"
        assert client.post("/api/events", json={"title": "Unauth", "event_date": "2026-12-20", "event_time": "06:00 PM"}).status_code == 401

        for _ in range(5):
            assert client.post("/api/auth/role-login", json={"role": "role1", "pin": "0000"}).status_code == 401
        assert client.post("/api/auth/role-login", json={"role": "role1", "pin": "1346"}).status_code == 429

        mainmod._FAILED_LOGIN_ATTEMPTS.clear()
        t1 = client.post("/api/auth/role-login", json={"role": "role1", "pin": "1346"}).json()["token"]
        t2 = client.post("/api/auth/role-login", json={"role": "role2", "pin": "1436"}).json()["token"]

        assert client.get("/api/auth/me", headers={"X-Role-Token": t1}).json() == {"role": "role1", "authenticated": True}
        assert client.get("/api/houses", headers={"X-Role-Token": t1}).json()["houses"][0]["phone"] == "+919876543210"
        assert client.post("/api/events", json={"title": "Blocked", "event_date": "2026-12-20", "event_time": "06:00 PM"}, headers={"X-Role-Token": t2}).status_code == 403

        # d) Phase 4 CRUD: Devotees, Committees, Staff
        d_id = client.post("/api/devotees", json={"house_number": hnum, "full_name": "Lakshmi", "phone": "9876500001", "relation": "Spouse"}, headers={"X-Role-Token": t1}).json()["devotee"]["id"]
        assert client.get(f"/api/devotees?house_number={hnum}").json()["devotees"][0]["phone"] == "+91XXXXXX0001"
        assert client.get(f"/api/devotees?house_number={hnum}", headers={"X-Role-Token": t2}).json()["devotees"][0]["phone"] == "9876500001"
        c_id = client.post("/api/committees", json={"name": "Subba Rao", "role_title": "President"}, headers={"X-Role-Token": t1}).json()["member"]["id"]
        assert len(client.get("/api/committees").json()["committees"]) == 1
        s_id = client.post("/api/staff", json={"name": "Krishnaiah", "role_type": "Priest"}, headers={"X-Role-Token": t1}).json()["staff"]["id"]
        assert len(client.get("/api/staff", headers={"X-Role-Token": t2}).json()["staff"]) == 1

        # e) Phase 5: UPI submission (no receipt) -> Approval (MG-YYYY-0001) -> Duplicate 409 + Cash (MG-YYYY-0002)
        p_upi = client.post("/api/payments", json={"house_number": hnum, "amount": 50, "payment_mode": "upi", "upi_ref": "9988", "status": "verification_pending"}).json()["payment"]
        assert p_upi["status"] == "verification_pending" and p_upi["receipt_number"] == ""
        assert client.get("/api/dashboard?role=role3").json()["total_balance"] == 0

        app1 = client.patch(f"/api/payments/{p_upi['id']}/approve", headers={"X-Role-Token": t2})
        assert app1.status_code == 200 and app1.json()["payment"]["receipt_number"] == f"MG-{yr}-0001"
        assert client.patch(f"/api/payments/{p_upi['id']}/approve", headers={"X-Role-Token": t2}).status_code == 409

        p_cash = client.post("/api/payments", json={"house_number": hnum, "amount": 50, "payment_mode": "cash"}).json()["payment"]
        assert p_cash["status"] == "paid" and p_cash["receipt_number"] == f"MG-{yr}-0002"

        # f) Phase 6: Expense categories, magic-byte validation, category_breakdown
        cats = client.get("/api/expense-categories").json()["categories"]
        assert len(cats) == 7
        assert client.post("/api/upload-bill", files={"file": ("bad.png", io.BytesIO(b"not-png"), "image/png")}, headers={"X-Role-Token": t1}).status_code == 400
        up_ok = client.post("/api/upload-bill", files={"file": ("ok.png", io.BytesIO(b"\x89PNG\r\n\x1a\n1234"), "image/png")}, headers={"X-Role-Token": t1})
        assert up_ok.status_code == 200
        bill_url = up_ok.json()["bill_url"]
        created_bill = BACKEND_DIR / "uploads" / up_ok.json()["filename"]

        e_res = client.post("/api/expenses", json={"where_it_went": "Pooja Store", "amount": 15, "bill_url": bill_url, "category_id": int(cats[0]["id"])}, headers={"X-Role-Token": t1})
        assert e_res.status_code == 200 and e_res.json()["expense"]["category_name"] == "Pooja Samagri"
        exps = client.get("/api/expenses").json()
        assert exps["summary"]["category_breakdown"][0]["total"] == 15
        assert client.get("/api/expenses?role=role3").json()["expenses"] == []

        # Net balance = 50 + 50 - 15 = 85 across all 3 roles
        for role in ("role1", "role2", "role3"):
            assert client.get(f"/api/dashboard?role={role}").json()["total_balance"] == 85

        # g) Phase 7: Gallery CRUD, Event PATCH, public-summary
        g_id = client.post("/api/gallery", json={"image_url": bill_url, "caption": "Sanctum"}, headers={"X-Role-Token": t1}).json()["photo"]["id"]
        assert len(client.get("/api/gallery").json()["photos"]) == 1
        ev_id = client.post("/api/events", json={"title": "Bhajan", "event_date": "2026-12-20", "event_time": "06:00 PM"}, headers={"X-Role-Token": t1}).json()["event"]["id"]
        up_ev = client.patch(f"/api/events/{ev_id}", json={"title": "Maha Bhajan"}, headers={"X-Role-Token": t1}).json()["event"]
        assert up_ev["title"] == "Maha Bhajan"
        pub_sum = client.get("/api/expenses/public-summary").json()
        assert pub_sum["grand_total"] == 15 and "where_it_went" not in str(pub_sum) and "bill_url" not in str(pub_sum)

        # h) Phase 8: Reminders
        assert client.post("/api/reminders/log-sms", json={"house_number": hnum, "mode": "direct_sms"}, headers={"X-Role-Token": t1}).status_code == 200
        assert len(client.get("/api/reminders", headers={"X-Role-Token": t2}).json()["reminders"]) == 1

        # i) Phase 9: Monthly report, Admin JSON backup, Audit logs
        cur_m = datetime.now(timezone.utc).strftime("%Y-%m")
        rep = client.get(f"/api/reports/monthly?month={cur_m}", headers={"X-Role-Token": t2}).json()
        assert rep["total_collected"] == 100 and rep["total_expenses"] == 15 and rep["net_month_balance"] == 85

        bak = client.get("/api/admin/export-backup", headers={"X-Role-Token": t1}).json()
        assert len(bak["tables"]) == 12
        logs = client.get("/api/audit-logs", headers={"X-Role-Token": t1}).json()["logs"]
        assert any(l["action"] == "export_backup" for l in logs)

        # Cleanup created devotee/committee/staff/gallery & test logout revocation
        assert client.delete(f"/api/devotees/{d_id}", headers={"X-Role-Token": t1}).status_code == 200
        assert client.delete(f"/api/committees/{c_id}", headers={"X-Role-Token": t1}).status_code == 200
        assert client.delete(f"/api/staff/{s_id}", headers={"X-Role-Token": t1}).status_code == 200
        assert client.delete(f"/api/gallery/{g_id}", headers={"X-Role-Token": t1}).status_code == 200
        assert client.post("/api/auth/role-logout", headers={"X-Role-Token": t1}).status_code == 200
        assert client.get("/api/auth/me", headers={"X-Role-Token": t1}).status_code == 401

        if created_bill.exists():
            created_bill.unlink()
        print("ALL PHASES 1-10 E2E REGRESSION TESTS PASSED!")
    finally:
        dbmod.DB_PATH = orig_db
        mainmod.DB_PATH = orig_db
        if tmp_path.exists():
            tmp_path.unlink()


if __name__ == "__main__":
    run_e2e_regression()
