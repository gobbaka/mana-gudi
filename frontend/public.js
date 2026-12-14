const API_BASE =
  window.location.protocol === "file:" ||
  ((window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost") &&
    window.location.port !== "8080")
    ? "http://127.0.0.1:8080"
    : "";

// Configurable Temple UPI ID for Scanner & PhonePe / UPI Intent (populated from Role 1 /api/upi-config)
const TEMPLE_UPI_ID = "";
const TEMPLE_UPI_NAME = "";

const DEVOTEE_STORAGE_KEY = "mana_gudi_devotee";
const SHARED_HOUSES_KEY = "mana_gudi_shared_houses";
const LOCAL_PAYMENTS_KEY = "mana_gudi_local_payments";
const UPI_CONFIG_KEY = "mana_gudi_upi_config";
const GALLERY_STORAGE_KEY = "mana_gudi_gallery";
const CLIENT_SCHEMA_KEY = "mana_gudi_schema_v";
const CLIENT_SCHEMA_VERSION = "prod-v2";

if (localStorage.getItem(CLIENT_SCHEMA_KEY) !== CLIENT_SCHEMA_VERSION) {
  localStorage.removeItem(SHARED_HOUSES_KEY);
  localStorage.removeItem(LOCAL_PAYMENTS_KEY);
  localStorage.removeItem("mana_gudi_shared_dialer");
  localStorage.setItem(CLIENT_SCHEMA_KEY, CLIENT_SCHEMA_VERSION);
}

const I18N = {
  en: {
    appTitle: "Mana Gudi",
    appSubtitle: "Community Temple Seva",
    switchUserBtn: "Switch Account / Logout",
    loginTitle: "🙏 First-Time Account Setup",
    loginSubtitle: "Enter your Name and 10-digit mobile number once to create your Mana Gudi devotee account.",
    nameLabel: "Name (పేరు)",
    phoneLabel: "Phone Number (ఫోన్ నంబర్)",
    loginBtn: "Create Account & Continue",
    totalBalanceShort: "Temple Balance",
    tabContribute: "చందా",
    tabReceipts: "నా విరాళాలు",
    tabTemple: "గుడి & కార్యక్రమాలు",
    lastContributionLabel: "Latest Contribution",
    templeGalleryTitle: "🖼️ Temple Gallery (ఆలయ ఫోటోలు)",
    totalBalanceLabel: "Live Temple Balance (Bank + Cash)",
    cashInHandLabel: "Cash in Hand",
    bankBalanceLabel: "Bank (UPI)",
    myHouseTitle: "🏠 My House Status & Contribution",
    currentStatusLabel: "Current Status",
    upiPayHeading: "📷 Temple UPI Scanner (స్కానర్ / UPI చెల్లింపు)",
    upiIdLabel: "Temple UPI ID:",
    copyUpiBtn: "📋 Copy UPI ID",
    scanAnyUpiLabel: "Scan with PhonePe, GPay, Paytm or any UPI app",
    amountMin50Label: "Contribution Amount (₹50 Min)",
    payPhonePeBtn: "📱 Pay with PhonePe / UPI App",
    payUpiBtn: "✅ I Have Paid",
    upiReturnPrompt: "Completed payment in your UPI app? Tap \"I Have Paid\" above to submit for committee verification.",
    sevaReceiptTitle: "🪔 Seva Receipt (సేవా రసీదు)",
    receiptNoLabel: "Receipt No. / రసీదు నంబర్",
    receiptHouseLabel: "House & Devotee",
    receiptAmountLabel: "Contribution",
    receiptDateTimeLabel: "Date & Time",
    receiptModeLabel: "Mode / Ref",
    myHistoryTitle: "📜 My Contribution History (Date & Time)",
    upcomingEventsTitle: "🪔 Upcoming Poojas & Bhajans",
    fundsSummaryTitle: "🏛️ Temple Funds Summary",
    categorySummaryTitle: "📊 Category Expense Summary",
    committeeTitle: "🛕 Temple Committee",
  },
  te: {
    appTitle: "మన గుడి",
    appSubtitle: "కాలనీ ఆలయ సేవ",
    switchUserBtn: "ఖాతా మార్చండి / లాగౌట్",
    loginTitle: "🙏 మొదటిసారి ఖాతా సెటప్",
    loginSubtitle: "మన గుడి భక్తుల ఖాతా కోసం మీ పేరు మరియు 10-అంకెల ఫోన్ నంబర్ ఒక్కసారి నమోదు చేయండి.",
    nameLabel: "పేరు (Name)",
    phoneLabel: "ఫోన్ నంబర్ (Phone Number)",
    loginBtn: "ఖాతా ప్రారంభించండి",
    totalBalanceShort: "ఆలయ నిల్వ",
    tabContribute: "చందా",
    tabReceipts: "నా విరాళాలు",
    tabTemple: "గుడి & కార్యక్రమాలు",
    lastContributionLabel: "చివరి విరాళం",
    templeGalleryTitle: "🖼️ ఆలయ ఫోటోలు (Temple Gallery)",
    totalBalanceLabel: "ప్రస్తుత ఆలయ నిల్వ (బ్యాంక్ + నగదు)",
    cashInHandLabel: "చేతిలో నగదు",
    bankBalanceLabel: "బ్యాంక్ (UPI)",
    myHouseTitle: "🏠 నా ఇంటి స్థితి & విరాళం",
    currentStatusLabel: "ప్రస్తుత స్థితి",
    upiPayHeading: "📷 ఆలయ UPI స్కానర్ (స్కానర్ / UPI చెల్లింపు)",
    upiIdLabel: "ఆలయ UPI ఐడి:",
    copyUpiBtn: "📋 UPI కాపీ చేయండి",
    scanAnyUpiLabel: "PhonePe, GPay, Paytm లేదా ఏదైనా UPI యాప్‌తో స్కాన్ చేయండి",
    amountMin50Label: "విరాళం మొత్తం (కనీసం ₹50)",
    payPhonePeBtn: "📱 PhonePe / UPI యాప్‌తో చెల్లించండి",
    payUpiBtn: "✅ చెల్లించాను (I Have Paid)",
    upiReturnPrompt: "UPI యాప్‌లో చెల్లింపు పూర్తయిందా? కమిటీ ధృవీకరణ కోసం పై \"చెల్లించాను\" నొక్కండి.",
    sevaReceiptTitle: "🪔 సేవా రసీదు (Seva Receipt)",
    receiptNoLabel: "రసీదు నంబర్ (Receipt No.)",
    receiptHouseLabel: "ఇల్లు & భక్తులు",
    receiptAmountLabel: "విరాళం",
    receiptDateTimeLabel: "తేదీ & సమయం",
    receiptModeLabel: "విధానం / Ref",
    myHistoryTitle: "📜 నా విరాళాల చరిత్ర (తేదీ & సమయం)",
    upcomingEventsTitle: "🪔 రాబోయే పూజలు & భజనలు",
    fundsSummaryTitle: "🏛️ ఆలయ నిల్వ వివరాలు",
    categorySummaryTitle: "📊 విభాగాల వారీ ఖర్చులు",
    committeeTitle: "🛕 ఆలయ కమిటీ",
  },
};

const state = {
  lang: "en",
  activeTab: "contribute",
  devotee: null,
  dashboard: null,
  myPayments: [],
  events: [],
  committees: [],
  categorySummary: [],
  gallery: JSON.parse(localStorage.getItem(GALLERY_STORAGE_KEY) || "[]"),
  upiConfig: {
    upi_id: TEMPLE_UPI_ID,
    payee_name: TEMPLE_UPI_NAME,
    qr_url: "",
  },
};

function switchPublicTab(tabName) {
  state.activeTab = tabName;
  document.querySelectorAll(".admin-tab-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tabName);
  });
  document.querySelectorAll(".pub-tab-panel").forEach((panel) => {
    panel.classList.toggle("hidden", panel.id !== `tab-${tabName}`);
  });
}

const $ = (id) => document.getElementById(id);

function showToast(msg) {
  const el = $("toast");
  el.textContent = msg;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 3200);
}

async function apiFetch(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, { cache: "no-store", ...options });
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

function normalizeIndianPhone(raw) {
  let digits = String(raw || "").replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  if (digits.length !== 10 || !/^[6-9]\d{9}$/.test(digits)) return null;
  return `+91${digits}`;
}

function validateAmountMin50(inputEl, errEl) {
  const raw = inputEl.value.trim();
  const val = Number(raw);
  if (!raw || Number.isNaN(val) || val < 50) {
    errEl.textContent =
      state.lang === "te"
        ? "దయచేసి కనీసం ₹50 లేదా అంతకంటే ఎక్కువ మొత్తం నమోదు చేయండి."
        : "Minimum contribution is ₹50. Please enter ₹50 or more.";
    errEl.classList.remove("hidden");
    inputEl.focus();
    return null;
  }
  errEl.classList.add("hidden");
  errEl.textContent = "";
  return Math.floor(val);
}

function applyLanguage() {
  const dict = I18N[state.lang];
  document.querySelectorAll("[data-i18n]").forEach((el) => {
    const key = el.getAttribute("data-i18n");
    if (dict[key]) el.textContent = dict[key];
  });
  $("langToggle").textContent = state.lang === "en" ? "తెలుగు / EN" : "EN / తెలుగు";
  renderMyHouse();
  renderMyPayments();
  renderEvents();
  renderPubGallery();
  renderPubCategorySummary();
  renderPubCommittee();
}

function updateAuthView() {
  const loggedIn = Boolean(state.devotee && state.devotee.house_number && state.devotee.phone);
  $("loginSection").classList.toggle("hidden", loggedIn);
  $("devoteeDashboard").classList.toggle("hidden", !loggedIn);
}

async function loadDevoteeDashboard() {
  if (!state.devotee) return;
  try {
    let num = state.devotee.house_number;
    const codeOrNum = state.devotee.house_code || num;
    const savedName = state.devotee.resident_name || state.devotee.name;

    let houseRes;
    try {
      houseRes = await apiFetch(`/api/houses/${encodeURIComponent(codeOrNum)}`);
    } catch (_) {
      if (savedName && state.devotee.phone) {
        const loginRes = await apiFetch("/api/auth/devotee-login", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name: savedName, phone: state.devotee.phone }),
        });
        houseRes = loginRes.house;
      } else {
        throw new Error("House record not found");
      }
    }

    num = houseRes.house_number;
    const [dash, payRes, evRes, upiCfg, galRes, comRes, catSumRes] = await Promise.all([
      apiFetch("/api/dashboard?role=role3"),
      apiFetch(`/api/payments?house_number=${num}&limit=20`),
      apiFetch("/api/events"),
      apiFetch("/api/upi-config").catch(() => null),
      apiFetch("/api/gallery").catch(() => null),
      apiFetch("/api/committees").catch(() => ({ committees: [] })),
      apiFetch("/api/expenses/public-summary").catch(() => ({ category_breakdown: [] })),
    ]);
    state.dashboard = dash;
    state.devotee = {
      ...state.devotee,
      ...houseRes,
      resident_name: savedName || houseRes.resident_name,
    };
    localStorage.setItem(DEVOTEE_STORAGE_KEY, JSON.stringify(state.devotee));
    state.myPayments = payRes.payments || [];
    state.events = evRes.events || [];
    state.committees = (comRes && comRes.committees) || [];
    state.categorySummary = (catSumRes && catSumRes.category_breakdown) || [];
    if (galRes && Array.isArray(galRes.photos)) {
      state.gallery = galRes.photos;
      localStorage.setItem(GALLERY_STORAGE_KEY, JSON.stringify(state.gallery));
    }
    if (upiCfg) {
      state.upiConfig = upiCfg;
      localStorage.setItem(UPI_CONFIG_KEY, JSON.stringify(upiCfg));
    }
  } catch (err) {
    showToast(`Database unavailable: ${err.message}`);
  }

  renderDashboard();
  renderMyHouse();
  renderMyPayments();
  renderEvents();
  renderPubGallery();
  renderPubCategorySummary();
  renderPubCommittee();
  syncUpiQrAndLink();
}

function renderDashboard() {
  const d = state.dashboard;
  if (!d) return;
  $("totalBalance").textContent = formatINR(d.total_balance);
  $("cashInHand").textContent = formatINR(d.cash_in_hand);
  $("bankBalance").textContent = formatINR(d.bank_balance);
}

function renderMyHouse() {
  const h = state.devotee;
  if (!h) return;
  const name = state.lang === "te" ? h.resident_name_te || h.resident_name : h.resident_name;
  $("myHouseIdentity").textContent = `${h.house_code || "H-001"} — ${name}`;
  $("myHousePhone").textContent = `📞 ${h.phone || ""}`;

  const isPaid = h.status === "paid" || h.status === "advance";
  const isVerifyPending = h.status === "verification_pending";
  if (isVerifyPending) {
    $("myHouseStatusText").innerHTML = `<span class="badge" style="background:#fef3c7;color:#b45309;border:1px solid #f59e0b;padding:4px 10px;font-size:0.84rem;">⏳ ${
      state.lang === "te" ? "కమిటీ ధృవీకరణలో ఉంది" : "Verification Pending"
    }</span>`;
    $("myHouseMeta").textContent =
      state.lang === "te"
        ? `${formatINR(h.last_paid_amount || 50)} సమర్పించబడింది • కమిటీ ఆమోదం పెండింగ్`
        : `${formatINR(h.last_paid_amount || 50)} submitted • Awaiting committee approval`;
  } else {
    $("myHouseStatusText").textContent =
      state.lang === "te" ? (isPaid ? "చెల్లించారు" : "బాకీ") : isPaid ? "PAID" : "PENDING";
    $("myHouseStatusText").style.color = isPaid ? "var(--paid-text)" : "var(--pend-text)";

    if (isPaid && h.last_paid_amount > 0) {
      $("myHouseMeta").textContent = `${formatINR(h.last_paid_amount)} (${(h.last_payment_mode || "").toUpperCase()}) • ${formatDateTime(h.last_paid_at)}`;
    } else {
      $("myHouseMeta").textContent = state.lang === "te" ? "కనీసం ₹50 విరాళం పెండింగ్ ఉంది" : "Pending (₹50 minimum contribution)";
    }
  }
}

function buildUpiIntentUrl() {
  const upiId = (state.upiConfig && state.upiConfig.upi_id) || TEMPLE_UPI_ID;
  const payeeName = (state.upiConfig && state.upiConfig.payee_name) || TEMPLE_UPI_NAME;
  return `upi://pay?pa=${encodeURIComponent(upiId)}&pn=${encodeURIComponent(payeeName)}&cu=INR`;
}

function syncUpiQrAndLink() {
  const upiId = (state.upiConfig && state.upiConfig.upi_id) || TEMPLE_UPI_ID;
  const payeeName = (state.upiConfig && state.upiConfig.payee_name) || TEMPLE_UPI_NAME;
  const rawQr = (state.upiConfig && state.upiConfig.qr_url) || "";
  const qrSrc = rawQr
    ? rawQr.startsWith("/uploads/")
      ? `${API_BASE}${rawQr}`
      : rawQr
    : "";

  if ($("templeUpiIdText")) $("templeUpiIdText").textContent = upiId || "Not configured yet";
  if ($("copyUpiIdBtn")) $("copyUpiIdBtn").classList.toggle("hidden", !upiId);
  if ($("templePayeeNameText")) $("templePayeeNameText").textContent = payeeName;
  if ($("upiQrFallbackId")) $("upiQrFallbackId").textContent = upiId || "Set UPI in Admin";
  if ($("upiQrFallbackName")) $("upiQrFallbackName").textContent = payeeName;
  if ($("phonepeUpiLink")) {
    $("phonepeUpiLink").href = upiId ? buildUpiIntentUrl() : "#";
    $("phonepeUpiLink").classList.toggle("hidden", !upiId);
  }
  if ($("upiQrImg") && $("upiQrFallback")) {
    if (qrSrc) {
      $("upiQrImg").src = qrSrc;
      $("upiQrImg").classList.remove("hidden");
      $("upiQrFallback").classList.add("hidden");
    } else {
      $("upiQrImg").classList.add("hidden");
      $("upiQrFallback").classList.remove("hidden");
    }
  }
}

function showSevaReceipt(payment) {
  if (!payment || !$("sevaReceiptCard")) return;
  const h = state.devotee || {};
  const name = state.lang === "te" ? h.resident_name_te || h.resident_name : h.resident_name;
  $("srHouse").textContent = `${payment.house_code || h.house_code || ""} — ${name || ""}`;
  if ($("srReceiptNo")) {
    $("srReceiptNo").textContent = payment.receipt_number || (state.lang === "te" ? "ఆమోదం పెండింగ్" : "Pending Approval");
  }
  $("srAmount").textContent = formatINR(payment.amount);
  $("srDateTime").textContent = formatDateTime(payment.created_at);
  $("srMode").textContent = `${(payment.payment_mode || "upi").toUpperCase()}${payment.notes ? ` • ${payment.notes}` : ""}`;
  $("sevaReceiptCard").classList.remove("hidden");
}

function renderMyPayments() {
  const el = $("myPaymentsList");
  if (!state.myPayments.length) {
    el.innerHTML = `<p style="color:var(--muted);margin:0;">${
      state.lang === "te" ? "ఇంకా చెల్లింపులు నమోదు కాలేదు." : "No contributions recorded yet."
    }</p>`;
    return;
  }
  el.innerHTML = state.myPayments
    .map((p) => {
      const st = p.status || "paid";
      const stBadge =
        st === "verification_pending"
          ? `<span class="badge" style="background:#fef3c7;color:#b45309;border:1px solid #f59e0b;">⏳ ${
              state.lang === "te" ? "ధృవీకరణలో ఉంది" : "Verification Pending"
            }</span>`
          : st === "rejected"
          ? `<span class="badge badge-pending">✕ ${state.lang === "te" ? "తిరస్కరించబడింది" : "Rejected"}</span>`
          : `<span class="badge badge-paid">✓ ${state.lang === "te" ? "ధృవీకరించబడింది" : "Approved"}</span>`;
      const receiptBadge = p.receipt_number
        ? `<span class="badge badge-advance" style="margin-left:4px;">🧾 Receipt #: ${p.receipt_number}</span>`
        : "";
      return `
      <div class="list-card">
        <div class="list-card-top">
          <div>
            <div style="margin-bottom:4px;">${stBadge}${receiptBadge}</div>
            <strong>${p.house_code || state.devotee.house_code} — ${(p.payment_mode || "upi").toUpperCase()}</strong>
            <div style="font-size:0.86rem;color:var(--muted);">${p.notes || ""}</div>
            <div style="font-size:0.82rem;color:var(--primary-dark);font-weight:700;margin-top:2px;">🕒 ${formatDateTime(p.created_at)}</div>
          </div>
          <span class="amount-tag">+${formatINR(p.amount)}</span>
        </div>
      </div>
    `;
    })
    .join("");
}

function renderEvents() {
  const el = $("eventsList");
  if (!state.events.length) {
    el.innerHTML = `<p style="color:var(--muted);margin:0;">No upcoming events scheduled.</p>`;
    return;
  }
  el.innerHTML = state.events
    .map((ev) => {
      const title = state.lang === "te" ? ev.title_te || ev.title : ev.title;
      const desc = state.lang === "te" ? ev.description_te || ev.description : ev.description;
      return `
        <div class="list-card">
          <span class="badge badge-advance" style="margin-bottom:4px;">${ev.event_type.toUpperCase()}</span>
          <div style="font-weight:800;font-size:1.05rem;">${title}</div>
          <div style="font-size:0.9rem;color:var(--primary-dark);font-weight:700;">
            📅 ${ev.event_date} • ⏰ ${ev.event_time} • 📍 ${ev.location}
          </div>
          ${desc ? `<div style="font-size:0.9rem;color:var(--muted);margin-top:4px;">${desc}</div>` : ""}
        </div>
      `;
    })
    .join("");
}

function renderPubGallery() {
  const grid = $("pubGalleryGrid");
  if (!grid) return;
  const photos = state.gallery && state.gallery.length
    ? state.gallery
    : JSON.parse(localStorage.getItem(GALLERY_STORAGE_KEY) || "[]");
  if (!photos.length) {
    grid.innerHTML = `<p style="color:var(--muted);margin:0;grid-column:1/-1;">${
      state.lang === "te" ? "ఇంకా ఆలయ ఫోటోలు లేవు." : "No temple photos uploaded yet."
    }</p>`;
    return;
  }
  grid.innerHTML = photos
    .map((item) => {
      const rawUrl = item.image_url || item.url || "";
      const src = rawUrl.startsWith("/uploads/") ? `${API_BASE}${rawUrl}` : rawUrl;
      return `
        <div class="gallery-item">
          <img src="${src}" alt="${item.caption || "Mana Gudi"}" />
          ${item.caption ? `<div style="padding:6px;font-size:0.78rem;font-weight:600;">${item.caption}</div>` : ""}
        </div>
      `;
    })
    .join("");
}

function renderPubCategorySummary() {
  const el = $("pubCategorySummaryList");
  if (!el) return;
  if (!state.categorySummary || !state.categorySummary.length) {
    el.innerHTML = `<p style="color:var(--muted);margin:0;">${
      state.lang === "te" ? "ఇంకా ఖర్చుల సారాంశం లేదు." : "No category expense summary yet."
    }</p>`;
    return;
  }
  el.innerHTML = state.categorySummary
    .map((c) => {
      const label = state.lang === "te" ? c.category_name_te || c.category_name : c.category_name;
      return `
        <div class="list-card">
          <div class="list-card-top">
            <strong>🏷️ ${label}</strong>
            <span class="amount-tag">${formatINR(c.total)}</span>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderPubCommittee() {
  const el = $("pubCommitteeList");
  if (!el) return;
  if (!state.committees || !state.committees.length) {
    el.innerHTML = `<p style="color:var(--muted);margin:0;">${
      state.lang === "te" ? "ఆలయ కమిటీ వివరాలు ఇంకా లేవు." : "No committee members listed yet."
    }</p>`;
    return;
  }
  el.innerHTML = state.committees
    .map(
      (m) => `
      <div class="list-card">
        <div class="list-card-top">
          <strong>${m.name}</strong>
          <span class="badge badge-advance">${m.role_title}</span>
        </div>
      </div>
    `
    )
    .join("");
}

function initHandlers() {
  $("langToggle").addEventListener("click", () => {
    state.lang = state.lang === "en" ? "te" : "en";
    applyLanguage();
  });

  document.querySelectorAll(".admin-tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchPublicTab(btn.dataset.tab));
  });

  $("logoutBtn").addEventListener("click", () => {
    localStorage.removeItem(DEVOTEE_STORAGE_KEY);
    state.devotee = null;
    updateAuthView();
  });

  $("devoteeLoginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const name = $("loginName").value.trim();
    const normalizedPhone = normalizeIndianPhone($("loginPhone").value);
    const errEl = $("loginError");

    if (!name || name.length < 2 || !normalizedPhone) {
      errEl.textContent =
        state.lang === "te"
          ? "దయచేసి సరైన పేరు మరియు 10-అంకెల ఫోన్ నంబర్ నమోదు చేయండి."
          : "Please enter your name and a valid 10-digit Indian mobile number.";
      errEl.classList.remove("hidden");
      return;
    }
    errEl.classList.add("hidden");

    try {
      const res = await apiFetch("/api/auth/devotee-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, phone: normalizedPhone }),
      });
      state.devotee = res.house;
    } catch (err) {
      errEl.textContent = `Database unavailable: ${err.message}`;
      errEl.classList.remove("hidden");
      return;
    }

    localStorage.setItem(DEVOTEE_STORAGE_KEY, JSON.stringify(state.devotee));
    updateAuthView();
    await loadDevoteeDashboard();
  });

  // Quick chips for ₹50+ contribution + live UPI QR/link sync
  const chips = $("pubAmountQuickChips");
  const amtInput = $("pubAmountInput");
  const amtErr = $("pubAmountError");
  chips.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      chips.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      amtInput.value = chip.dataset.amount;
      amtErr.classList.add("hidden");
      syncUpiQrAndLink();
    });
  });
  amtInput.addEventListener("input", () => {
    chips.querySelectorAll(".chip").forEach((c) => {
      c.classList.toggle("active", c.dataset.amount === amtInput.value.trim());
    });
    if (Number(amtInput.value) >= 50) amtErr.classList.add("hidden");
    syncUpiQrAndLink();
  });

  // Copy UPI ID button
  if ($("copyUpiIdBtn")) {
    $("copyUpiIdBtn").addEventListener("click", async () => {
      const upiId = (state.upiConfig && state.upiConfig.upi_id) || TEMPLE_UPI_ID;
      try {
        await navigator.clipboard.writeText(upiId);
        showToast(state.lang === "te" ? `UPI ఐడి కాపీ అయింది: ${upiId}` : `Copied UPI ID: ${upiId}`);
      } catch (_) {
        showToast(upiId);
      }
    });
  }

  // PhonePe / UPI App Launch (validates >= ₹50 first)
  $("phonepeUpiLink").addEventListener("click", (e) => {
    const amount = validateAmountMin50(amtInput, amtErr);
    if (amount === null) {
      e.preventDefault();
      return;
    }
    syncUpiQrAndLink();
    state.launchedUpiApp = true;
  });

  window.addEventListener("focus", () => {
    if (state.launchedUpiApp && $("upiReturnBanner")) {
      $("upiReturnBanner").classList.remove("hidden");
    }
  });
  document.addEventListener("visibilitychange", () => {
    if (!document.hidden && state.launchedUpiApp && $("upiReturnBanner")) {
      $("upiReturnBanner").classList.remove("hidden");
    }
  });

  $("pubPayUpiBtn").addEventListener("click", async () => {
    if (!state.devotee) return;
    const amount = validateAmountMin50(amtInput, amtErr);
    if (amount === null) return;

    const nowIso = new Date().toISOString();
    const upiRef = $("pubUpiRef").value.trim();

    try {
      const payRes = await apiFetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          house_number: state.devotee.house_number,
          amount,
          payment_mode: "upi",
          collected_by: "Self (UPI)",
          upi_ref: upiRef,
          status: "verification_pending",
        }),
      });
      $("pubUpiRef").value = "";
      state.launchedUpiApp = false;
      if ($("upiReturnBanner")) $("upiReturnBanner").classList.add("hidden");
      showSevaReceipt(
        payRes.payment || {
          amount,
          payment_mode: "upi",
          created_at: nowIso,
          notes: upiRef ? `UTR: ${upiRef} • Verification Pending` : "Verification Pending",
        }
      );
      showToast(
        state.lang === "te"
          ? "సమర్పించబడింది! కమిటీ ధృవీకరణ తర్వాత నిల్వకు కలుపుతారు."
          : "Submitted! Verification Pending by committee."
      );
      await loadDevoteeDashboard();
    } catch (err) {
      showToast(`Payment failed: ${err.message}`);
    }
  });
  syncUpiQrAndLink();
}

if ("serviceWorker" in navigator) {
  navigator.serviceWorker.register("./sw.js").catch(() => {});
}

document.addEventListener("DOMContentLoaded", () => {
  initHandlers();
  const cachedUpi = JSON.parse(localStorage.getItem(UPI_CONFIG_KEY) || "null");
  if (cachedUpi) {
    state.upiConfig = cachedUpi;
    syncUpiQrAndLink();
  }
  const saved = localStorage.getItem(DEVOTEE_STORAGE_KEY);
  if (saved) {
    try {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.house_number && parsed.house_code && (parsed.resident_name || parsed.name) && parsed.phone) {
        state.devotee = parsed;
      }
    } catch (_) {
      state.devotee = null;
    }
  }
  updateAuthView();
  if (state.devotee) {
    // Render cached house/payment info immediately, then silently refresh from backend
    renderMyHouse();
    const localPays = JSON.parse(localStorage.getItem(LOCAL_PAYMENTS_KEY) || "[]");
    state.myPayments = localPays.filter((p) => p.house_number === state.devotee.house_number);
    renderMyPayments();
    loadDevoteeDashboard();
  }
});
