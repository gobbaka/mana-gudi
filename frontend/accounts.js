const API_BASE =
  window.location.protocol === "file:" ||
  ((window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost") &&
    window.location.port !== "8080")
    ? "http://127.0.0.1:8080"
    : "";

// Configurable 4-digit Accounts PIN (Role 2)
const ACCOUNTS_PIN = "1436";
const ACCOUNTS_UNLOCK_KEY = "mana_gudi_role2_unlocked";
const SHARED_PAYMENTS_KEY = "mana_gudi_local_payments";
const SHARED_EXPENSES_KEY = "mana_gudi_local_expenses";
const CLIENT_SCHEMA_KEY = "mana_gudi_schema_v";
const CLIENT_SCHEMA_VERSION = "prod-v2";

if (localStorage.getItem(CLIENT_SCHEMA_KEY) !== CLIENT_SCHEMA_VERSION) {
  localStorage.removeItem("mana_gudi_shared_houses");
  localStorage.removeItem(SHARED_PAYMENTS_KEY);
  localStorage.removeItem(SHARED_EXPENSES_KEY);
  localStorage.removeItem("mana_gudi_shared_dialer");
  localStorage.setItem(CLIENT_SCHEMA_KEY, CLIENT_SCHEMA_VERSION);
}

const I18N = {
  en: {
    accountsTitle: "Mana Gudi — Accounts",
    accountsSubtitle: "Role 2: అకౌంట్స్",
    lockBtn: "🔒 Lock",
    pinGateTitle: "🔐 Accounts Access (Role 2)",
    pinGateSubtitle: "Enter the 4-digit Accounts PIN to view the financial ledger, contributions, and expenses.",
    pinLabel: "4-Digit PIN",
    unlockBtn: "Unlock Accounts View",
    totalCollectedLabel: "Total Income",
    totalSpentLabel: "Total Expense",
    netBalanceLabel: "Net Balance",
    tabOverview: "ఖాతా సారాంశం",
    tabAddExpense: "ఖర్చు నమోదు",
    tabLedger: "లెడ్జర్",
    r2SummaryTitle: "📊 Collections vs. Expenses Breakdown",
    generateReceiptBtn: "🧾 Monthly Receipt",
    cashInHandLabel: "Cash in Hand",
    bankBalanceLabel: "Bank (UPI)",
    cashSpentLabel: "Spent from Cash",
    bankSpentLabel: "Spent from Bank",
    entriesCountLabel: "Total Logged Expense Bills",
    r2PendingBillsTitle: "📥 Bills Passed by Organizer",
    r2LogExpenseTitle: "📒 Record Temple Expense",
    whereItWentLabel: "Title / Category (Where it went)",
    amountLabel: "Amount (₹)",
    paidFromLabel: "Paid From",
    dateLabel: "Date",
    whyLabel: "Notes / Purpose",
    billPhotoUploadLabel: "Upload Bill Photo (Optional)",
    billUrlLabel: "Or Bill Photo URL",
    logExpenseBtn: "Save Expense & Update Balance",
    fullLedgerTitle: "📜 Full Financial Ledger (Date & Time)",
    filterAll: "All",
    filterIncome: "Income",
    filterExpense: "Expense",
    closeBtn: "Close",
    receiptTitle: "🛕 Mana Gudi — Monthly Financial Summary",
    printBtn: "🖨 Print / Save PDF",
  },
  te: {
    accountsTitle: "మన గుడి — అకౌంట్స్",
    accountsSubtitle: "రోల్ 2: ఆలయ ఖాతాల విభాగం",
    lockBtn: "🔒 లాక్",
    pinGateTitle: "🔐 అకౌంట్స్ ప్రవేశం (రోల్ 2)",
    pinGateSubtitle: "ఆర్థిక లెడ్జర్, విరాళాలు మరియు ఖర్చులు చూడటానికి 4-అంకెల PIN నమోదు చేయండి.",
    pinLabel: "4-అంకెల PIN",
    unlockBtn: "అన్‌లాక్ చేయండి",
    totalCollectedLabel: "మొత్తం ఆదాయం",
    totalSpentLabel: "మొత్తం ఖర్చు",
    netBalanceLabel: "నిల్వ / Balance",
    tabOverview: "ఖాతా సారాంశం",
    tabAddExpense: "ఖర్చు నమోదు",
    tabLedger: "లెడ్జర్",
    r2SummaryTitle: "📊 ఆదాయం మరియు ఖర్చుల వివరాలు",
    generateReceiptBtn: "🧾 నెలవారీ రసీదు",
    cashInHandLabel: "చేతిలో నగదు",
    bankBalanceLabel: "బ్యాంక్ (UPI)",
    cashSpentLabel: "నగదు నుండి ఖర్చు",
    bankSpentLabel: "బ్యాంక్ నుండి ఖర్చు",
    entriesCountLabel: "నమోదైన ఖర్చు బిల్లులు",
    r2PendingBillsTitle: "📥 నిర్వాహకులు పంపిన బిల్లులు",
    r2LogExpenseTitle: "📒 ఆలయ ఖర్చు నమోదు చేయండి",
    whereItWentLabel: "విభాగం / ఎక్కడికి వెళ్ళింది",
    amountLabel: "మొత్తం (₹)",
    paidFromLabel: "చెల్లించిన ఖాతా",
    dateLabel: "తేదీ",
    whyLabel: "వివరాలు / కారణం",
    billPhotoUploadLabel: "బిల్లు ఫోటో అప్‌లోడ్",
    billUrlLabel: "లేదా బిల్లు ఫోటో URL",
    logExpenseBtn: "ఖర్చు సేవ్ చేయండి",
    fullLedgerTitle: "📜 పూర్తి ఆర్థిక లెడ్జర్ (తేదీ & సమయం)",
    filterAll: "అన్నీ",
    filterIncome: "ఆదాయం",
    filterExpense: "ఖర్చు",
    closeBtn: "మూసివేయండి",
    receiptTitle: "🛕 మన గుడి — నెలవారీ ఆర్థిక నివేదిక",
    printBtn: "🖨 ప్రింట్ / PDF సేవ్",
  },
};

const state = {
  lang: "en",
  activeTab: "overview",
  unlocked: sessionStorage.getItem(ACCOUNTS_UNLOCK_KEY) === "1",
  dashboard: null,
  payments: [],
  expenses: [],
  expenseSummary: null,
  ledgerFilter: "all",
  ledgerSearch: "",
};

const $ = (id) => document.getElementById(id);

function showToast(msg) {
  const el = $("toast");
  el.textContent = msg;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 3200);
}

async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, options);
  if (!res.ok) {
    let errText = `Error ${res.status}`;
    try {
      const data = await res.json();
      errText = data.detail || errText;
    } catch (_) {}
    throw new Error(errText);
  }
  return res.json();
}

function formatINR(n) {
  return `₹${Number(n || 0).toLocaleString("en-IN")}`;
}

function formatDateTime(isoStr) {
  if (!isoStr) return "—";
  const dt = new Date(isoStr);
  if (Number.isNaN(dt.getTime())) return isoStr;
  return dt.toLocaleString("en-IN", {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });
}

function applyLanguage() {
  const dict = I18N[state.lang];
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (dict[key]) el.textContent = dict[key];
  });
  $("langToggle").textContent = state.lang === "en" ? "తెలుగు / EN" : "EN / తెలుగు";
  renderExpenses();
  renderFullLedger();
}

function switchAccountsTab(tabName) {
  state.activeTab = tabName;
  document.querySelectorAll(".admin-tab-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tabName);
  });
  document.querySelectorAll(".acc-tab-panel").forEach((panel) => {
    panel.classList.toggle("hidden", panel.id !== `tab-${tabName}`);
  });
}

function updateGateUI() {
  $("pinGate").classList.toggle("hidden", state.unlocked);
  $("accountsMain").classList.toggle("hidden", !state.unlocked);
  $("lockAccountsBtn").classList.toggle("hidden", !state.unlocked);
}

async function loadAllData() {
  if (!state.unlocked) return;
  try {
    const [dash, payRes, expRes] = await Promise.all([
      apiFetch("/api/dashboard?role=role2"),
      apiFetch("/api/payments?limit=100"),
      apiFetch("/api/expenses"),
    ]);
    state.dashboard = dash;
    state.payments = payRes.payments || [];
    state.expenses = expRes.expenses || [];
    state.expenseSummary = expRes.summary || {};

    localStorage.setItem(SHARED_PAYMENTS_KEY, JSON.stringify(state.payments));
    localStorage.setItem(SHARED_EXPENSES_KEY, JSON.stringify(state.expenses));
  } catch (err) {
    state.payments = JSON.parse(localStorage.getItem(SHARED_PAYMENTS_KEY) || "[]");
    state.expenses = JSON.parse(localStorage.getItem(SHARED_EXPENSES_KEY) || "[]");
    const totalCollected = state.payments.reduce((s, p) => s + Number(p.amount || 0), 0);
    const totalExpenses = state.expenses.filter((e) => e.status === "logged").reduce((s, e) => s + Number(e.amount || 0), 0);
    state.dashboard = {
      total_collected: totalCollected,
      total_expenses: totalExpenses,
      total_balance: totalCollected - totalExpenses,
      cash_in_hand: 0,
      bank_balance: totalCollected - totalExpenses,
    };
    showToast(`Offline fallback: ${err.message}`);
  }

  renderDashboard();
  renderExpenses();
  renderFullLedger();
}

function renderDashboard() {
  const d = state.dashboard;
  if (!d) return;
  $("totalBalance").textContent = formatINR(d.total_balance);
  $("cashInHand").textContent = formatINR(d.cash_in_hand);
  $("bankBalance").textContent = formatINR(d.bank_balance);
  $("totalCollected").textContent = formatINR(d.total_collected);
  $("totalExpenses").textContent = formatINR(d.total_expenses);
}

function resolveBillUrl(url) {
  if (!url) return "";
  return url.startsWith("/uploads/") ? `${API_BASE}${url}` : url;
}

function renderExpenses() {
  const pending = state.expenses.filter((e) => e.status === "pending_review");
  const logged = state.expenses.filter((e) => e.status === "logged");

  $("pendingBillsBadge").textContent = pending.length;
  const pendingEl = $("pendingBillsList");
  if (!pending.length) {
    pendingEl.innerHTML = `<p style="color:var(--muted);margin:0;">${
      state.lang === "te" ? "పెండింగ్ బిల్లులు లేవు." : "No pending bills from organizer."
    }</p>`;
  } else {
    pendingEl.innerHTML = pending
      .map((e) => {
        const billHref = resolveBillUrl(e.bill_url);
        return `
          <div class="list-card">
            <div class="list-card-top">
              <div>
                <strong>${state.lang === "te" ? e.where_it_went_te || e.where_it_went : e.where_it_went}</strong>
                <div style="font-size:0.9rem;color:var(--muted);">${state.lang === "te" ? e.why_te || e.why : e.why}</div>
                ${billHref ? `<a href="${billHref}" target="_blank" style="font-size:0.85rem;">📎 View Bill</a>` : ""}
              </div>
              <span class="amount-tag">${formatINR(e.amount)}</span>
            </div>
            <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;">
              <button type="button" class="btn btn-primary btn-sm approve-bill-btn" data-id="${e.id}" data-source="cash">
                ${state.lang === "te" ? "నగదు నుండి ఆమోదించండి" : "Approve (From Cash)"}
              </button>
              <button type="button" class="btn btn-accent btn-sm approve-bill-btn" data-id="${e.id}" data-source="bank">
                ${state.lang === "te" ? "బ్యాంక్ నుండి ఆమోదించండి" : "Approve (From Bank)"}
              </button>
            </div>
          </div>
        `;
      })
      .join("");

    pendingEl.querySelectorAll(".approve-bill-btn").forEach((btn) => {
      btn.addEventListener("click", async () => {
        try {
          await apiFetch(`/api/expenses/${btn.dataset.id}/approve`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ source: btn.dataset.source, logged_by: "Account Writer" }),
          });
          showToast(state.lang === "te" ? "బిల్లు ఆమోదించబడింది!" : "Bill approved and logged!");
          await loadAllData();
        } catch (err) {
          showToast(err.message);
        }
      });
    });
  }

  const sum = state.expenseSummary || {};
  $("r2CashSpent").textContent = formatINR(sum.cash_total || 0);
  $("r2BankSpent").textContent = formatINR(sum.bank_total || 0);
  $("r2LoggedCount").textContent = sum.logged_count || logged.length;
}

function renderFullLedger() {
  const el = $("fullLedgerList");
  if (!el) return;

  const incomeItems = state.payments.map((p) => ({
    type: "income",
    title: `${p.house_code || ""} — ${state.lang === "te" ? p.resident_name_te || p.resident_name : p.resident_name || "Devotee"}`,
    subtitle: `${(p.payment_mode || "cash").toUpperCase()} • ${p.notes || ""}`,
    amount: Number(p.amount || 0),
    created_at: p.created_at || "",
    bill_url: "",
  }));

  const expenseItems = state.expenses
    .filter((e) => e.status === "logged")
    .map((e) => ({
      type: "expense",
      title: state.lang === "te" ? e.where_it_went_te || e.where_it_went : e.where_it_went,
      subtitle: `${e.source === "bank" ? "BANK (UPI)" : "CASH"} • ${state.lang === "te" ? e.why_te || e.why : e.why}`,
      amount: Number(e.amount || 0),
      created_at: e.created_at || "",
      bill_url: resolveBillUrl(e.bill_url),
    }));

  const combined = [...incomeItems, ...expenseItems].sort((a, b) =>
    String(b.created_at).localeCompare(String(a.created_at))
  );

  const q = state.ledgerSearch.toLowerCase();
  const filtered = combined.filter((item) => {
    if (state.ledgerFilter !== "all" && item.type !== state.ledgerFilter) return false;
    if (!q) return true;
    return item.title.toLowerCase().includes(q) || item.subtitle.toLowerCase().includes(q);
  });

  if (!filtered.length) {
    el.innerHTML = `<p style="color:var(--muted);margin:0;">${
      state.lang === "te" ? "లావాదేవీలు లేవు." : "No matching ledger entries."
    }</p>`;
    return;
  }

  el.innerHTML = filtered
    .map((item) => {
      const isIncome = item.type === "income";
      const badgeCls = isIncome ? "badge-paid" : "badge-pending";
      const typeLabel = isIncome ? (state.lang === "te" ? "ఆదాయం" : "INCOME") : state.lang === "te" ? "ఖర్చు" : "EXPENSE";
      const amtColor = isIncome ? "var(--paid-text)" : "var(--pend-text)";
      const sign = isIncome ? "+" : "-";
      return `
        <div class="list-card">
          <div class="list-card-top">
            <div>
              <span class="badge ${badgeCls}" style="margin-bottom:4px;">${typeLabel}</span>
              <div><strong>${item.title}</strong></div>
              <div style="font-size:0.86rem;color:var(--muted);">${item.subtitle}</div>
              <div style="font-size:0.82rem;color:var(--primary-dark);font-weight:700;margin-top:2px;">🕒 ${formatDateTime(item.created_at)}</div>
              ${item.bill_url ? `<a href="${item.bill_url}" target="_blank" style="font-size:0.84rem;font-weight:700;">🧾 View Receipt</a>` : ""}
            </div>
            <span class="amount-tag" style="color:${amtColor};">${sign}${formatINR(item.amount)}</span>
          </div>
        </div>
      `;
    })
    .join("");
}

async function uploadOptionalBill(fileInput) {
  if (!fileInput.files || fileInput.files.length === 0) return "";
  const fd = new FormData();
  fd.append("file", fileInput.files[0]);
  const res = await apiFetch("/api/upload-bill", { method: "POST", body: fd });
  return res.bill_url || "";
}

function openMonthlyReceipt() {
  const d = state.dashboard || {};
  const sum = state.expenseSummary || {};
  const logged = state.expenses.filter((e) => e.status === "logged");

  $("receiptBody").innerHTML = `
    <div style="border:1px solid var(--border);border-radius:12px;padding:12px;margin-bottom:12px;background:#fffbeb;">
      <div><strong>Total Collected:</strong> ${formatINR(d.total_collected)} (Cash: ${formatINR(d.cash_collected)}, UPI: ${formatINR(d.upi_collected)})</div>
      <div><strong>Total Expenses:</strong> ${formatINR(sum.grand_total)} (Cash: ${formatINR(sum.cash_total)}, Bank: ${formatINR(sum.bank_total)})</div>
      <div style="font-size:1.1rem;margin-top:6px;"><strong>Net Balance: ${formatINR(d.total_balance)}</strong> (Cash: ${formatINR(d.cash_in_hand)}, Bank: ${formatINR(d.bank_balance)})</div>
    </div>
    <table style="width:100%;border-collapse:collapse;font-size:0.9rem;">
      <thead>
        <tr style="border-bottom:2px solid var(--border);text-align:left;">
          <th style="padding:6px 4px;">Where it went</th>
          <th style="padding:6px 4px;">Source</th>
          <th style="padding:6px 4px;text-align:right;">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${logged
          .map(
            (e) => `
          <tr style="border-bottom:1px solid var(--border);">
            <td style="padding:6px 4px;"><strong>${e.where_it_went}</strong><br><small style="color:var(--muted);">${e.why}</small></td>
            <td style="padding:6px 4px;">${e.source.toUpperCase()}</td>
            <td style="padding:6px 4px;text-align:right;font-weight:700;">${formatINR(e.amount)}</td>
          </tr>`
          )
          .join("")}
      </tbody>
    </table>
  `;
  $("receiptModal").classList.add("open");
}

function initHandlers() {
  $("langToggle").addEventListener("click", () => {
    state.lang = state.lang === "en" ? "te" : "en";
    applyLanguage();
  });

  document.querySelectorAll(".admin-tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchAccountsTab(btn.dataset.tab));
  });

  $("pinForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    if ($("pinInput").value.trim() !== ACCOUNTS_PIN) {
      $("pinError").textContent = state.lang === "te" ? "తప్పు PIN! మళ్ళీ ప్రయత్నించండి." : "Incorrect PIN. Try again.";
      $("pinError").classList.remove("hidden");
      return;
    }
    $("pinError").classList.add("hidden");
    $("pinInput").value = "";
    state.unlocked = true;
    sessionStorage.setItem(ACCOUNTS_UNLOCK_KEY, "1");
    updateGateUI();
    await loadAllData();
  });

  $("lockAccountsBtn").addEventListener("click", () => {
    state.unlocked = false;
    sessionStorage.removeItem(ACCOUNTS_UNLOCK_KEY);
    updateGateUI();
  });

  const todayStr = new Date().toISOString().slice(0, 10);
  if ($("exDate")) $("exDate").value = todayStr;

  $("expenseForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const dateVal = $("exDate").value || todayStr;
    const monthKey = dateVal.slice(0, 7);
    try {
      let billUrl = $("exBillUrl").value.trim();
      const uploaded = await uploadOptionalBill($("exFile"));
      if (uploaded) billUrl = uploaded;
      await apiFetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          where_it_went: $("exWhere").value,
          amount: Number($("exAmount").value),
          why: $("exWhy").value,
          source: $("exSource").value,
          bill_url: billUrl,
          month_key: monthKey,
          status: "logged",
          logged_by: "Account Writer",
        }),
      });
      e.target.reset();
      $("exDate").value = todayStr;
      showToast(state.lang === "te" ? "ఖర్చు నమోదు చేయబడింది!" : "Expense logged & balance updated!");
      await loadAllData();
    } catch (err) {
      showToast(err.message);
    }
  });

  $("ledgerSearchInput").addEventListener("input", (e) => {
    state.ledgerSearch = e.target.value;
    renderFullLedger();
  });
  $("ledgerFilterChips").querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      $("ledgerFilterChips").querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      state.ledgerFilter = chip.dataset.type;
      renderFullLedger();
    });
  });

  $("openReceiptBtn").addEventListener("click", openMonthlyReceipt);
  $("closeReceiptBtn").addEventListener("click", () => $("receiptModal").classList.remove("open"));
}

document.addEventListener("DOMContentLoaded", () => {
  initHandlers();
  updateGateUI();
  if (state.unlocked) {
    loadAllData();
  }
  window.addEventListener("storage", (e) => {
    if (state.unlocked && (e.key === SHARED_PAYMENTS_KEY || e.key === SHARED_EXPENSES_KEY)) {
      loadAllData();
    }
  });
});
