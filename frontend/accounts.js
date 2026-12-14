const API_BASE =
  window.location.protocol === "file:" ||
  ((window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost") &&
    window.location.port !== "8080")
    ? "http://127.0.0.1:8080"
    : "";

const ACCOUNTS_TOKEN_KEY = "mana_gudi_role2_token";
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
    r2PendingUpiTitle: "⏳ Pending UPI Confirmations",
    r2PendingBillsTitle: "📥 Bills Passed by Organizer",
    r2LogExpenseTitle: "📒 Record Temple Expense",
    whereItWentLabel: "Title / Category (Where it went)",
    amountLabel: "Amount (₹)",
    paidFromLabel: "Paid From",
    dateLabel: "Date",
    categoryLabel: "Category / విభాగం (Optional)",
    exportCsvBtn: "📥 Export CSV",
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
    selectMonthLabel: "Select Month",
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
    r2PendingUpiTitle: "⏳ పెండింగ్ UPI ధృవీకరణలు",
    r2PendingBillsTitle: "📥 నిర్వాహకులు పంపిన బిల్లులు",
    r2LogExpenseTitle: "📒 ఆలయ ఖర్చు నమోదు చేయండి",
    whereItWentLabel: "విభాగం / ఎక్కడికి వెళ్ళింది",
    amountLabel: "మొత్తం (₹)",
    paidFromLabel: "చెల్లించిన ఖాతా",
    dateLabel: "తేదీ",
    categoryLabel: "విభాగం / Category (ఐచ్ఛికం)",
    exportCsvBtn: "📥 CSV డౌన్‌లోడ్",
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
    selectMonthLabel: "నెల ఎంచుకోండి",
    printBtn: "🖨 ప్రింట్ / PDF సేవ్",
  },
};

const state = {
  lang: "en",
  activeTab: "overview",
  unlocked: Boolean(sessionStorage.getItem(ACCOUNTS_TOKEN_KEY)),
  dashboard: null,
  payments: [],
  expenses: [],
  expenseCategories: [],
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
  const token = sessionStorage.getItem(ACCOUNTS_TOKEN_KEY);
  const headers = { ...(options.headers || {}) };
  if (token) headers["X-Role-Token"] = token;
  const res = await fetch(`${API_BASE}${path}`, { cache: "no-store", ...options, headers });
  if (!res.ok) {
    if ((res.status === 401 || res.status === 403) && path !== "/api/auth/role-login") {
      sessionStorage.removeItem(ACCOUNTS_TOKEN_KEY);
      state.unlocked = false;
      updateGateUI();
    }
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
    const [dash, payRes, expRes, catRes] = await Promise.all([
      apiFetch("/api/dashboard?role=role2"),
      apiFetch("/api/payments?limit=100"),
      apiFetch("/api/expenses"),
      apiFetch("/api/expense-categories").catch(() => ({ categories: [] })),
    ]);
    state.dashboard = dash;
    state.payments = payRes.payments || [];
    state.expenses = expRes.expenses || [];
    state.expenseCategories = (catRes && catRes.categories) || [];
    state.expenseSummary = expRes.summary || {};

    localStorage.setItem(SHARED_PAYMENTS_KEY, JSON.stringify(state.payments));
    localStorage.setItem(SHARED_EXPENSES_KEY, JSON.stringify(state.expenses));
  } catch (err) {
    state.dashboard = { total_collected: 0, total_expenses: 0, total_balance: 0, cash_in_hand: 0, bank_balance: 0 };
    state.payments = [];
    state.expenses = [];
    state.expenseSummary = {};
    showToast(`Database unavailable: ${err.message}`);
  }

  populateExpenseCategorySelect();
  renderDashboard();
  renderExpenses();
  renderPendingUpiConfirmations();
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
  const logged = state.expenses.filter((e) => e.status === "logged");
  const sum = state.expenseSummary || {};
  if ($("r2CashSpent")) $("r2CashSpent").textContent = formatINR(sum.cash_total || 0);
  if ($("r2BankSpent")) $("r2BankSpent").textContent = formatINR(sum.bank_total || 0);
  if ($("r2LoggedCount")) $("r2LoggedCount").textContent = sum.logged_count || logged.length;
}

function renderPendingUpiConfirmations() {
  const el = $("r2PendingUpiList");
  const badge = $("r2PendingUpiBadge");
  if (!el) return;
  const pending = (state.payments || []).filter((p) => p.status === "verification_pending");
  if (badge) badge.textContent = pending.length;
  if (!pending.length) {
    el.innerHTML = `<p style="color:var(--muted);margin:0;">${
      state.lang === "te" ? "ధృవీకరణ కోసం పెండింగ్ UPI చెల్లింపులు లేవు." : "No pending UPI confirmations."
    }</p>`;
    return;
  }
  const approveLabel = state.lang === "te" ? "✓ ఆమోదించు" : "✓ Approve";
  const rejectLabel = state.lang === "te" ? "✕ తిరస్కరించు" : "✕ Reject";
  el.innerHTML = pending
    .map((p) => {
      const name = state.lang === "te" ? p.resident_name_te || p.resident_name : p.resident_name;
      const utrHtml = p.upi_ref ? `<div style="font-size:0.84rem;color:var(--primary-dark);font-weight:700;">UTR / Ref: ${p.upi_ref}</div>` : "";
      return `
        <div class="list-card" style="border-color:#f59e0b;background:#fffbeb;">
          <div class="list-card-top">
            <div>
              <strong>${p.house_code} — ${name}</strong>
              ${utrHtml}
              <div style="font-size:0.82rem;color:var(--muted);margin-top:2px;">🕒 ${formatDateTime(p.created_at)}</div>
            </div>
            <span class="amount-tag" style="color:#b45309;">${formatINR(p.amount)}</span>
          </div>
          <div style="display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;">
            <button type="button" class="btn btn-primary btn-sm approve-upi-btn" data-id="${p.id}" style="flex:1;min-height:38px;">${approveLabel}</button>
            <button type="button" class="btn btn-outline btn-sm reject-upi-btn" data-id="${p.id}" style="flex:1;min-height:38px;border-color:#fca5a5;color:#b91c1c;">${rejectLabel}</button>
          </div>
        </div>
      `;
    })
    .join("");
}

function populateExpenseCategorySelect() {
  const sel = $("exCategory");
  if (!sel) return;
  const prev = sel.value;
  const defaultOpt = state.lang === "te" ? "-- విభాగం ఎంచుకోండి (ఐచ్ఛికం) --" : "-- Select Category (Optional) --";
  sel.innerHTML =
    `<option value="">${defaultOpt}</option>` +
    (state.expenseCategories || [])
      .map((c) => {
        const label = state.lang === "te" ? c.name_te || c.name : c.name;
        return `<option value="${c.id}">${label}</option>`;
      })
      .join("");
  if (prev) sel.value = prev;
}

function getFilteredLedgerItems() {
  const incomeItems = state.payments
    .filter((p) => !p.status || p.status === "paid")
    .map((p) => ({
      type: "income",
      title: `${p.house_code || ""} — ${state.lang === "te" ? p.resident_name_te || p.resident_name : p.resident_name || "Devotee"}`,
      subtitle: `${p.payment_mode === "upi" ? "ONLINE (UPI)" : (p.payment_mode || "cash").toUpperCase()}${p.receipt_number ? ` • Receipt #: ${p.receipt_number}` : ""} • ${p.notes || ""}`,
      category: "",
      amount: Number(p.amount || 0),
      created_at: p.created_at || "",
      bill_url: "",
    }));

  const expenseItems = state.expenses
    .filter((e) => e.status === "logged")
    .map((e) => ({
      type: "expense",
      title: state.lang === "te" ? e.where_it_went_te || e.where_it_went : e.where_it_went,
      subtitle: `${state.lang === "te" ? e.why_te || e.why : e.why}`,
      category: (state.lang === "te" ? e.category_name_te || e.category_name : e.category_name) || "",
      amount: Number(e.amount || 0),
      created_at: e.created_at || "",
      bill_url: resolveBillUrl(e.bill_url),
    }));

  const combined = [...incomeItems, ...expenseItems].sort((a, b) =>
    String(b.created_at).localeCompare(String(a.created_at))
  );

  const q = state.ledgerSearch.toLowerCase();
  return combined.filter((item) => {
    if (state.ledgerFilter !== "all" && item.type !== state.ledgerFilter) return false;
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.subtitle.toLowerCase().includes(q) ||
      item.category.toLowerCase().includes(q)
    );
  });
}

function renderFullLedger() {
  const el = $("fullLedgerList");
  if (!el) return;

  const filtered = getFilteredLedgerItems();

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
      const catBadge = item.category
        ? `<span class="badge badge-advance" style="margin-left:4px;margin-bottom:4px;">🏷️ ${item.category}</span>`
        : "";
      return `
        <div class="list-card">
          <div class="list-card-top">
            <div>
              <span class="badge ${badgeCls}" style="margin-bottom:4px;">${typeLabel}</span>${catBadge}
              <div><strong>${item.title}</strong></div>
              <div style="font-size:0.86rem;color:var(--muted);">${item.subtitle}</div>
              <div style="font-size:0.82rem;color:var(--primary-dark);font-weight:700;margin-top:2px;">🕒 ${formatDateTime(item.created_at)}</div>
              ${
                item.bill_url
                  ? item.bill_url.toLowerCase().endsWith(".pdf")
                    ? `<div style="margin-top:6px;"><a href="${item.bill_url}" target="_blank" style="font-size:0.84rem;font-weight:700;">🧾 View Bill PDF</a></div>`
                    : `<div style="margin-top:6px;"><a href="${item.bill_url}" target="_blank" style="display:inline-flex;align-items:center;gap:8px;text-decoration:none;font-size:0.82rem;font-weight:700;color:var(--primary-dark);"><img src="${item.bill_url}" alt="Bill" style="width:52px;height:52px;object-fit:cover;border-radius:8px;border:1px solid var(--border);" /><span>🧾 View Bill Photo</span></a></div>`
                  : ""
              }
            </div>
            <span class="amount-tag" style="color:${amtColor};">${sign}${formatINR(item.amount)}</span>
          </div>
        </div>
      `;
    })
    .join("");
}

function exportLedgerCsv() {
  const items = getFilteredLedgerItems();
  if (!items.length) {
    showToast(state.lang === "te" ? "ఎగుమతి చేయడానికి లావాదేవీలు లేవు" : "No ledger entries to export");
    return;
  }
  const csvEscape = (val) => `"${String(val ?? "").replace(/"/g, '""')}"`;
  const headers = ["Type", "Title", "Category", "Details", "Amount_INR", "DateTime_ISO"];
  const rows = items.map((i) =>
    [
      i.type.toUpperCase(),
      i.title,
      i.type === "expense" ? i.category || "Uncategorized" : i.category || "",
      i.subtitle,
      i.type === "income" ? i.amount : -i.amount,
      i.created_at,
    ]
      .map(csvEscape)
      .join(",")
  );
  const csvContent = "\uFEFF" + [headers.join(","), ...rows].join("\r\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `mana-gudi-ledger-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

async function uploadOptionalBill(fileInput) {
  if (!fileInput.files || fileInput.files.length === 0) return "";
  const fd = new FormData();
  fd.append("file", fileInput.files[0]);
  const res = await apiFetch("/api/upload-bill", { method: "POST", body: fd });
  return res.bill_url || "";
}

async function openMonthlyReceipt() {
  const monthInput = $("receiptMonthInput");
  const defaultMonth = new Date().toISOString().slice(0, 7);
  if (monthInput && !monthInput.value) {
    monthInput.value = defaultMonth;
  }
  const selectedMonth = (monthInput && monthInput.value) || defaultMonth;

  let rep = null;
  try {
    rep = await apiFetch(`/api/reports/monthly?month=${encodeURIComponent(selectedMonth)}`);
  } catch (err) {
    showToast(err.message);
    return;
  }

  const logged = rep.expenses || [];
  const breakdownHtml =
    rep.category_breakdown && rep.category_breakdown.length
      ? `<div style="margin-top:8px;font-size:0.86rem;"><strong>Categories:</strong> ${rep.category_breakdown
          .map((c) => `${state.lang === "te" ? c.category_name_te || c.category_name : c.category_name}: ${formatINR(c.total)}`)
          .join(" • ")}</div>`
      : "";

  $("receiptBody").innerHTML = `
    <div style="border:1px solid var(--border);border-radius:12px;padding:12px;margin-bottom:12px;background:#fffbeb;">
      <div style="font-weight:800;color:var(--primary-dark);margin-bottom:4px;">📅 Month: ${rep.month}</div>
      <div><strong>Total Collected (${rep.paid_payments_count}):</strong> ${formatINR(rep.total_collected)} (Cash: ${formatINR(rep.cash_collected)}, UPI: ${formatINR(rep.upi_collected)})</div>
      <div><strong>Total Expenses (${rep.logged_expenses_count}):</strong> ${formatINR(rep.total_expenses)}</div>
      <div style="font-size:1.1rem;margin-top:6px;"><strong>Net Month Balance: ${formatINR(rep.net_month_balance)}</strong></div>
      ${breakdownHtml}
    </div>
    <table style="width:100%;border-collapse:collapse;font-size:0.9rem;">
      <thead>
        <tr style="border-bottom:2px solid var(--border);text-align:left;">
          <th style="padding:6px 4px;">Where it went</th>
          <th style="padding:6px 4px;">Category</th>
          <th style="padding:6px 4px;text-align:right;">Amount</th>
        </tr>
      </thead>
      <tbody>
        ${
          logged.length
            ? logged
                .map(
                  (e) => `
          <tr style="border-bottom:1px solid var(--border);">
            <td style="padding:6px 4px;"><strong>${e.where_it_went}</strong><br><small style="color:var(--muted);">${e.why || ""}</small></td>
            <td style="padding:6px 4px;">${(state.lang === "te" ? e.category_name_te || e.category_name : e.category_name) || "—"}</td>
            <td style="padding:6px 4px;text-align:right;font-weight:700;">${formatINR(e.amount)}</td>
          </tr>`
                )
                .join("")
            : `<tr><td colspan="3" style="padding:10px 4px;color:var(--muted);">No expenses in ${rep.month}.</td></tr>`
        }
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
    const pinVal = $("pinInput").value.trim();
    try {
      const res = await apiFetch("/api/auth/role-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: "role2", pin: pinVal }),
      });
      $("pinError").classList.add("hidden");
      $("pinInput").value = "";
      sessionStorage.setItem(ACCOUNTS_TOKEN_KEY, res.token);
      state.unlocked = true;
      updateGateUI();
      await loadAllData();
    } catch (err) {
      $("pinError").textContent = err.message || (state.lang === "te" ? "తప్పు PIN! మళ్ళీ ప్రయత్నించండి." : "Incorrect PIN. Try again.");
      $("pinError").classList.remove("hidden");
    }
  });

  $("lockAccountsBtn").addEventListener("click", () => {
    apiFetch("/api/auth/role-logout", { method: "POST" }).catch(() => {});
    state.unlocked = false;
    sessionStorage.removeItem(ACCOUNTS_TOKEN_KEY);
    updateGateUI();
  });

  const todayStr = new Date().toISOString().slice(0, 10);
  if ($("exDate")) $("exDate").value = todayStr;

  $("expenseForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const dateVal = $("exDate").value || todayStr;
    const monthKey = dateVal.slice(0, 7);
    const workReason = $("exWhere").value.trim();
    const amount = Number($("exAmount").value);
    if (!workReason || !amount || amount < 1) {
      showToast(state.lang === "te" ? "ఏ పని మరియు ఖర్చు మొత్తం నమోదు చేయండి" : "Please enter work/reason and valid amount");
      return;
    }
    try {
      const catRaw = $("exCategory") ? $("exCategory").value : "";
      await apiFetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          where_it_went: workReason,
          amount,
          why: workReason,
          source: "cash",
          month_key: monthKey,
          category_id: catRaw ? Number(catRaw) : null,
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

  if ($("r2PendingUpiList")) {
    $("r2PendingUpiList").addEventListener("click", async (e) => {
      if (!state.unlocked) return;
      const appBtn = e.target.closest(".approve-upi-btn");
      const rejBtn = e.target.closest(".reject-upi-btn");
      const btn = appBtn || rejBtn;
      if (!btn) return;
      const id = btn.getAttribute("data-id");
      if (!id) return;
      try {
        btn.disabled = true;
        if (appBtn) {
          await apiFetch(`/api/payments/${encodeURIComponent(id)}/approve`, { method: "PATCH" });
          showToast(state.lang === "te" ? "UPI చెల్లింపు ఆమోదించబడింది!" : "UPI payment approved & added to balance!");
        } else {
          await apiFetch(`/api/payments/${encodeURIComponent(id)}/reject`, { method: "PATCH" });
          showToast(state.lang === "te" ? "చెల్లింపు తిరస్కరించబడింది." : "UPI payment rejected. House marked pending.");
        }
        await loadAllData();
      } catch (err) {
        btn.disabled = false;
        showToast(err.message);
      }
    });
  }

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

  if ($("exportLedgerCsvBtn")) {
    $("exportLedgerCsvBtn").addEventListener("click", exportLedgerCsv);
  }
  if ($("receiptMonthInput")) {
    $("receiptMonthInput").addEventListener("change", openMonthlyReceipt);
  }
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
  window.addEventListener("focus", () => {
    if (state.unlocked) loadAllData();
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && state.unlocked) loadAllData();
  });
});
