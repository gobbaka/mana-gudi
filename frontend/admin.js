const API_BASE =
  window.location.protocol === "file:" ||
  ((window.location.hostname === "127.0.0.1" || window.location.hostname === "localhost") &&
    window.location.port !== "8080")
    ? "http://127.0.0.1:8080"
    : "";

const ORGANIZER_TOKEN_KEY = "mana_gudi_role1_token";
const SHARED_HOUSES_KEY = "mana_gudi_shared_houses";
const SHARED_PAYMENTS_KEY = "mana_gudi_local_payments";
const UPI_CONFIG_KEY = "mana_gudi_upi_config";
const SHARED_DIALER_KEY = "mana_gudi_shared_dialer";
const GALLERY_STORAGE_KEY = "mana_gudi_gallery";
const CLIENT_SCHEMA_KEY = "mana_gudi_schema_v";
const CLIENT_SCHEMA_VERSION = "prod-v2";

if (localStorage.getItem(CLIENT_SCHEMA_KEY) !== CLIENT_SCHEMA_VERSION) {
  localStorage.removeItem(SHARED_HOUSES_KEY);
  localStorage.removeItem(SHARED_PAYMENTS_KEY);
  localStorage.removeItem(SHARED_DIALER_KEY);
  localStorage.setItem(CLIENT_SCHEMA_KEY, CLIENT_SCHEMA_VERSION);
}

const I18N = {
  en: {
    adminTitle: "Mana Gudi — Organizer",
    adminSubtitle: "Role 1: నిర్వాహకులు",
    lockBtn: "🔒 Lock",
    pinGateTitle: "🔐 Organizer Access (Role 1)",
    pinGateSubtitle: "Enter the 4-digit Organizer PIN to manage houses, cash collections, and direct SMS reminders.",
    pinLabel: "4-Digit PIN",
    unlockBtn: "Unlock Organizer View",
    totalHousesLabel: "Total Houses",
    totalCollectedLabel: "Total Collected",
    totalExpensesLabel: "Total Expenses",
    netBalanceLabel: "Net Balance",
    tabContributions: "చందాలు & SMS",
    tabEvents: "ఈవెంట్స్",
    tabQr: "QR & గ్యాలరీ",
    tabDevotees: "భక్తులు",
    galleryTitle: "🖼️ Temple Gallery Photos (ఆలయ ఫోటోలు)",
    galleryFileLabel: "Upload Temple Photo",
    galleryCaptionLabel: "Caption (Optional)",
    addPhotoBtn: "+ Add Photo to Gallery",
    devoteeDirTitle: "👥 Registered Devotees & Houses Directory",
    familyMembersTitle: "👨‍👩‍👧‍👦 Family Members / Devotees (కుటుంబ సభ్యులు)",
    relationLabel: "Relation",
    memberNameLabel: "Member Name",
    memberNameTeLabel: "Telugu Name (Optional)",
    addMemberBtn: "+ Add Family Member",
    committeeStaffTitle: "🛕 Temple Committee & Volunteers (కమిటీ & వాలంటీర్లు)",
    committeeNameLabel: "Committee Member Name",
    committeeRoleLabel: "Role / Title",
    addCommitteeBtn: "+ Add Committee Member",
    staffNameLabel: "Staff / Volunteer Name",
    staffRoleLabel: "Role Type",
    staffAreaLabel: "Assigned Area (Optional)",
    addStaffBtn: "+ Add Staff / Volunteer",
    auditLogsTitle: "🛡️ Security Audit Logs (ఆడిట్ లాగ్స్)",
    refreshAuditBtn: "🔄 Refresh Audit Logs",
    remindersTitle: "📋 Sent Reminder Logs (పంపిన రిమైండర్ల హిస్టరీ)",
    refreshRemindersBtn: "🔄 Refresh Reminder Logs",
    totalBalanceLabel: "Live Temple Balance (Bank + Cash)",
    housesPaidLabel: "Paid Houses",
    housesPendingLabel: "Pending Houses",
    r1RecordCashTitle: "💵 Record Offline Cash Payment",
    pendingUpiTitle: "⏳ Pending UPI Confirmations",
    selectHouseLabel: "Select House",
    amountMin50Label: "Contribution Amount (₹50 Min)",
    notesLabel: "Notes (Optional)",
    recordCashBtn: "Record Cash Payment",
    r1HouseContactTitle: "📱 House Phone & Resident Editor",
    residentNameLabel: "Resident Name",
    phoneLabel: "Phone Number",
    saveHouseBtn: "Save Phone & Name",
    r1UpiSetupTitle: "📷 Temple UPI & QR Setup (గుడి UPI & QR సెట్టింగ్స్)",
    upiIdFieldLabel: "Temple UPI ID",
    payeeNameLabel: "Payee Name",
    qrUploadLabel: "Upload PhonePe / GPay / Bank QR Image (.png/.jpg/.webp)",
    activeQrLabel: "Active Temple QR Code",
    saveUpiConfigBtn: "Save Temple UPI & QR",
    smsQueueTitle: "💬 SMS Queue",
    testReceiverLabel: "Test Receiver (H-001)",
    queuedCountLabel: "Queued",
    completedCountLabel: "Completed",
    startSmsQueueBtn: "▶ Start SMS Queue",
    stopQueueBtn: "⏹ Stop Queue",
    sendPendingPushBtn: "🔔 Send Pending Amount Push Alert",
    directSmsTitle: "📲 Zero-App Direct SMS (No Gateway / No External App)",
    directSmsDesc: "Tap Send SMS to open your phone's Messages app directly with the devotee's number and Telugu ₹50 reminder pre-filled.",
    eventSmsHeading: "📅 Scheduled Events",
    houseGridTitle: "🏘️ House Status Grid",
    filterAll: "All",
    filterPaid: "Paid",
    filterPending: "Pending",
    statusPaid: "Paid",
    statusPending: "Pending",
    r1RecentPaymentsTitle: "📜 Recent Contributions (Date & Time)",
    resetTestTitle: "🗑️ Reset Test Data",
    resetTestDesc: "Clear all houses, payments, expenses, and events before production launch. Admin PIN & UPI QR settings remain safe.",
    downloadBackupBtn: "💾 Download Full Backup (JSON)",
    resetTestBtn: "🗑️ Reset Test Data (PIN Required)",
    r1PostEventTitle: "🪔 Post Pooja / Bhajan Schedule",
    eventTitleLabel: "Event Title (English)",
    eventTitleTeLabel: "Event Title (Telugu - Optional)",
    eventTypeLabel: "Type",
    eventDateLabel: "Date",
    eventTimeLabel: "Time",
    eventLocLabel: "Location",
    eventDescLabel: "Details",
    postEventBtn: "Post Schedule",
    r1PassBillTitle: "🧾 Add Temple Expense",
    r1ExpensesListTitle: "📋 Recorded Temple Expenses",
    whereItWentLabel: "Work / Reason (ఏ పని)",
    amountLabel: "Amount (ఖర్చు మొత్తం ₹)",
    whyLabel: "Why (Purpose)",
    billPhotoUploadLabel: "Upload Bill Photo (Optional)",
    billUrlLabel: "Or Bill Photo URL",
    categoryLabel: "Category / విభాగం (Optional)",
    passBillBtn: "Save Expense & Update Balance",
  },
  te: {
    adminTitle: "మన గుడి — నిర్వాహకులు",
    adminSubtitle: "రోల్ 1: ఆలయ నిర్వాహకులు",
    lockBtn: "🔒 లాక్",
    pinGateTitle: "🔐 నిర్వాహకుల ప్రవేశం (రోల్ 1)",
    pinGateSubtitle: "ఇళ్ల వివరాలు, నగదు వసూళ్లు మరియు SMS రిమైండర్లు తెరవడానికి 4-అంకెల PIN నమోదు చేయండి.",
    pinLabel: "4-అంకెల PIN",
    unlockBtn: "అన్‌లాక్ చేయండి",
    totalHousesLabel: "మొత్తం ఇళ్లు",
    totalCollectedLabel: "మొత్తం వసూళ్లు",
    totalExpensesLabel: "మొత్తం ఖర్చు",
    netBalanceLabel: "నిల్వ / Balance",
    tabContributions: "చందాలు & SMS",
    tabEvents: "ఈవెంట్స్",
    tabQr: "QR & గ్యాలరీ",
    tabDevotees: "భక్తులు",
    galleryTitle: "🖼️ ఆలయ ఫోటోలు (Temple Gallery)",
    galleryFileLabel: "ఆలయ ఫోటో అప్‌లోడ్",
    galleryCaptionLabel: "వివరణ (ఐచ్ఛికం)",
    addPhotoBtn: "+ గ్యాలరీకి ఫోటో జోడించండి",
    devoteeDirTitle: "👥 నమోదైన భక్తులు & ఇళ్ల జాబితా",
    familyMembersTitle: "👨‍👩‍👧‍👦 కుటుంబ సభ్యుల జాబితా (Family Members)",
    relationLabel: "సంబంధం",
    memberNameLabel: "సభ్యుని పేరు",
    memberNameTeLabel: "తెలుగు పేరు (ఐచ్ఛికం)",
    addMemberBtn: "+ కుటుంబ సభ్యుని జోడించండి",
    committeeStaffTitle: "🛕 ఆలయ కమిటీ & వాలంటీర్లు",
    committeeNameLabel: "కమిటీ సభ్యుని పేరు",
    committeeRoleLabel: "హోదా / పదవి",
    addCommitteeBtn: "+ కమిటీ సభ్యుని జోడించండి",
    staffNameLabel: "సిబ్బంది / వాలంటీర్ పేరు",
    staffRoleLabel: "సేవా విభాగం",
    staffAreaLabel: "కేటాయించిన ప్రదేశం (ఐచ్ఛికం)",
    addStaffBtn: "+ వాలంటీర్ / సిబ్బందిని జోడించండి",
    auditLogsTitle: "🛡️ సెక్యూరిటీ ఆడిట్ లాగ్స్ (Audit Logs)",
    refreshAuditBtn: "🔄 ఆడిట్ లాగ్స్ రిఫ్రెష్ చేయండి",
    remindersTitle: "📋 పంపిన రిమైండర్ల హిస్టరీ (Reminder Logs)",
    refreshRemindersBtn: "🔄 రిమైండర్ లాగ్స్ రిఫ్రెష్ చేయండి",
    totalBalanceLabel: "ప్రస్తుత ఆలయ నిల్వ (బ్యాంక్ + నగదు)",
    housesPaidLabel: "చెల్లించిన ఇళ్లు",
    housesPendingLabel: "బాకీ ఉన్న ఇళ్లు",
    r1RecordCashTitle: "💵 ఆఫ్‌లైన్ నగదు చెల్లింపు నమోదు",
    pendingUpiTitle: "⏳ పెండింగ్ UPI ధృవీకరణలు",
    selectHouseLabel: "ఇల్లు ఎంచుకోండి",
    amountMin50Label: "విరాళం మొత్తం (కనీసం ₹50)",
    notesLabel: "వివరాలు (ఐచ్ఛికం)",
    recordCashBtn: "నగదు చెల్లింపు నమోదు చేయండి",
    r1HouseContactTitle: "📱 ఇంటి ఫోన్ & పేరు మార్పు",
    residentNameLabel: "కుటుంబ పెద్ద పేరు",
    phoneLabel: "ఫోన్ నంబర్",
    saveHouseBtn: "పేరు & ఫోన్ సేవ్ చేయండి",
    r1UpiSetupTitle: "📷 గుడి UPI & QR సెట్టింగ్స్ (Temple UPI & QR Setup)",
    upiIdFieldLabel: "గుడి UPI ఐడి",
    payeeNameLabel: "స్వీకర్త పేరు (Payee Name)",
    qrUploadLabel: "PhonePe / GPay / బ్యాంక్ QR ఫోటో అప్‌లోడ్",
    activeQrLabel: "ప్రస్తుత ఆలయ QR కోడ్",
    saveUpiConfigBtn: "UPI & QR సేవ్ చేయండి",
    smsQueueTitle: "💬 SMS క్యూ",
    testReceiverLabel: "టెస్ట్ రిసీవర్ (H-001)",
    queuedCountLabel: "క్యూలో ఉన్నవి",
    completedCountLabel: "పూర్తయినవి",
    startSmsQueueBtn: "▶ SMS క్యూ ప్రారంభించండి",
    stopQueueBtn: "⏹ క్యూ ఆపండి",
    sendPendingPushBtn: "🔔 పెండింగ్ చందా పుష్ అలర్ట్ పంపండి",
    directSmsTitle: "📲 యాప్ లేకుండా నేరుగా SMS (Direct SMS)",
    directSmsDesc: "భక్తుల నంబర్ మరియు ₹50 తెలుగు రిమైండర్‌తో Messages యాప్ నేరుగా తెరవడానికి Send SMS నొక్కండి.",
    eventSmsHeading: "📅 ప్రకటించిన కార్యక్రమాలు",
    houseGridTitle: "🏘️ ఇళ్ల స్థితి పట్టిక",
    filterAll: "అన్నీ",
    filterPaid: "చెల్లించినవి",
    filterPending: "బాకీ",
    statusPaid: "చెల్లించారు",
    statusPending: "బాకీ",
    r1RecentPaymentsTitle: "📜 ఇటీవలి విరాళాలు (తేదీ & సమయం)",
    resetTestTitle: "🗑️ టెస్ట్ డేటా క్లియర్ చేయండి",
    resetTestDesc: "అన్ని ఇళ్లు, విరాళాలు, ఖర్చులు మరియు కార్యక్రమాలను క్లియర్ చేయండి. PIN మరియు UPI QR సెట్టింగ్స్ భద్రంగా ఉంటాయి.",
    downloadBackupBtn: "💾 పూర్తి బ్యాకప్ డౌన్‌లోడ్ (JSON)",
    resetTestBtn: "🗑️ టెస్ట్ డేటా క్లియర్ చేయండి (PIN అవసరం)",
    r1PostEventTitle: "🪔 పూజ / భజన కార్యక్రమం ప్రకటించండి",
    eventTitleLabel: "కార్యక్రమం పేరు (ఇంగ్లీష్)",
    eventTitleTeLabel: "కార్యక్రమం పేరు (తెలుగు)",
    eventTypeLabel: "రకం",
    eventDateLabel: "తేదీ",
    eventTimeLabel: "సమయం",
    eventLocLabel: "ప్రదేశం",
    eventDescLabel: "వివరాలు",
    postEventBtn: "కార్యక్రమం పోస్ట్ చేయండి",
    r1PassBillTitle: "🧾 ఆలయ ఖర్చు నమోదు చేయండి",
    r1ExpensesListTitle: "📋 నమోదైన ఆలయ ఖర్చులు",
    whereItWentLabel: "ఏ పని కోసం (Work / Reason)",
    amountLabel: "ఖర్చు మొత్తం (₹)",
    whyLabel: "వివరాలు (కారణం)",
    billPhotoUploadLabel: "బిల్లు ఫోటో అప్‌లోడ్",
    billUrlLabel: "లేదా బిల్లు ఫోటో URL",
    categoryLabel: "విభాగం / Category (ఐచ్ఛికం)",
    passBillBtn: "ఖర్చు సేవ్ చేసి నిల్వ అప్‌డేట్ చేయండి",
  },
};

const state = {
  lang: "en",
  activeTab: "contributions",
  unlocked: Boolean(sessionStorage.getItem(ORGANIZER_TOKEN_KEY)),
  houses: [],
  filterStatus: "all",
  searchQuery: "",
  devoteeSearchQuery: "",
  dashboard: null,
  payments: [],
  expenses: [],
  expenseCategories: [],
  events: [],
  auditLogs: [],
  reminders: [],
  devotees: [],
  committees: [],
  staff: [],
  newlyPublishedEvent: null,
  dialerStatus: null,
  gallery: JSON.parse(localStorage.getItem(GALLERY_STORAGE_KEY) || "[]"),
};

const $ = (id) => document.getElementById(id);

function showToast(msg) {
  const el = $("toast");
  el.textContent = msg;
  el.classList.add("show");
  setTimeout(() => el.classList.remove("show"), 3200);
}

async function apiFetch(path, options = {}) {
  const token = sessionStorage.getItem(ORGANIZER_TOKEN_KEY);
  const headers = { ...(options.headers || {}) };
  if (token) headers["X-Role-Token"] = token;
  const res = await fetch(`${API_BASE}${path}`, { cache: "no-store", ...options, headers });
  if (!res.ok) {
    if ((res.status === 401 || res.status === 403) && path !== "/api/auth/role-login") {
      sessionStorage.removeItem(ORGANIZER_TOKEN_KEY);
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
  renderHouses();
  populateExpenseCategorySelect();
  renderPayments();
  renderAutoDialerQueue();
  renderEventsSmsList();
  renderNewEventSmsBanner();
  renderDevoteesDirectory();
  renderDevoteeMembers();
  renderCommitteesAndStaff();
  renderAuditLogs();
  renderReminders();
  renderGallery();
}

function switchAdminTab(tabName) {
  state.activeTab = tabName;
  document.querySelectorAll(".admin-tab-btn").forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.tab === tabName);
  });
  document.querySelectorAll(".admin-tab-panel").forEach((panel) => {
    panel.classList.toggle("hidden", panel.id !== `tab-${tabName}`);
  });
}

function updateGateUI() {
  $("pinGate").classList.toggle("hidden", state.unlocked);
  $("adminMain").classList.toggle("hidden", !state.unlocked);
  $("lockAdminBtn").classList.toggle("hidden", !state.unlocked);
}

async function loadAllData() {
  if (!state.unlocked) return;
  try {
    const [dash, housesRes, payRes, expRes, catRes, dialerRes, upiCfg, evRes, auditRes, remRes, devRes, comRes, stRes, galRes] = await Promise.all([
      apiFetch("/api/dashboard?role=role1"),
      apiFetch("/api/houses"),
      apiFetch("/api/payments?limit=50"),
      apiFetch("/api/expenses").catch(() => ({ expenses: [] })),
      apiFetch("/api/expense-categories").catch(() => ({ categories: [] })),
      apiFetch("/api/auto-dialer/status"),
      apiFetch("/api/upi-config").catch(() => null),
      apiFetch("/api/events").catch(() => ({ events: [] })),
      apiFetch("/api/audit-logs").catch(() => ({ logs: [] })),
      apiFetch("/api/reminders").catch(() => ({ reminders: [] })),
      apiFetch("/api/devotees").catch(() => ({ devotees: [] })),
      apiFetch("/api/committees").catch(() => ({ committees: [] })),
      apiFetch("/api/staff").catch(() => ({ staff: [] })),
      apiFetch("/api/gallery").catch(() => null),
    ]);
    state.dashboard = dash;
    state.houses = housesRes.houses || [];
    state.payments = payRes.payments || [];
    state.expenses = (expRes && expRes.expenses) || [];
    state.expenseCategories = (catRes && catRes.categories) || [];
    state.dialerStatus = dialerRes || null;
    state.events = (evRes && evRes.events) || [];
    state.auditLogs = (auditRes && auditRes.logs) || [];
    state.reminders = (remRes && remRes.reminders) || [];
    state.devotees = (devRes && devRes.devotees) || [];
    state.committees = (comRes && comRes.committees) || [];
    state.staff = (stRes && stRes.staff) || [];
    if (galRes && Array.isArray(galRes.photos)) {
      state.gallery = galRes.photos;
      localStorage.setItem(GALLERY_STORAGE_KEY, JSON.stringify(state.gallery));
    }

    localStorage.setItem(SHARED_HOUSES_KEY, JSON.stringify(state.houses));
    localStorage.setItem(SHARED_PAYMENTS_KEY, JSON.stringify(state.payments));
    if (state.dialerStatus) localStorage.setItem(SHARED_DIALER_KEY, JSON.stringify(state.dialerStatus));
    if (upiCfg) {
      localStorage.setItem(UPI_CONFIG_KEY, JSON.stringify(upiCfg));
      renderUpiConfigAdmin(upiCfg);
    }
  } catch (err) {
    state.dashboard = { total_balance: 0, total_collected: 0, total_expenses: 0, total_houses: 0, houses_paid: 0, houses_pending: 0 };
    state.houses = [];
    state.payments = [];
    state.expenses = [];
    state.events = [];
    state.auditLogs = [];
    state.reminders = [];
    state.devotees = [];
    state.committees = [];
    state.staff = [];
    state.dialerStatus = null;
    showToast(`Database unavailable: ${err.message}`);
  }

  renderDashboard();
  populateRole1HouseSelect();
  populateExpenseCategorySelect();
  renderHouses();
  renderAutoDialerQueue();
  populateExpenseCategorySelect();
  renderPayments();
  renderPendingUpiConfirmations();
  renderExpenses();
  renderEventsSmsList();
  renderNewEventSmsBanner();
  renderDevoteesDirectory();
  renderDevoteeMembers();
  renderCommitteesAndStaff();
  renderAuditLogs();
  renderReminders();
  renderGallery();
}

function renderUpiConfigAdmin(cfg) {
  if (!cfg) return;
  if ($("r1UpiIdInput")) $("r1UpiIdInput").value = cfg.upi_id || "";
  if ($("r1PayeeNameInput")) $("r1PayeeNameInput").value = cfg.payee_name || "";
  const qrUrl = cfg.qr_url
    ? cfg.qr_url.startsWith("/uploads/")
      ? `${API_BASE}${cfg.qr_url}`
      : cfg.qr_url
    : "";
  if (qrUrl && $("r1QrPreviewImg") && $("r1QrPreviewBox")) {
    $("r1QrPreviewImg").src = qrUrl;
    $("r1QrPreviewBox").classList.remove("hidden");
  }
}

function renderDashboard() {
  const d = state.dashboard;
  if (!d) return;
  if ($("r1TotalCollected")) $("r1TotalCollected").textContent = formatINR(d.total_collected);
  if ($("r1TotalExpenses")) $("r1TotalExpenses").textContent = formatINR(d.total_expenses);
  $("totalBalance").textContent = formatINR(d.total_balance);
  if ($("totalHousesCount")) {
    $("totalHousesCount").textContent = d.total_houses ?? state.houses.length;
  }
  if ($("housesPaidCount")) {
    $("housesPaidCount").textContent = d.houses_paid || 0;
  }
  $("housesPendingCount").textContent = d.houses_pending || 0;
}

function populateRole1HouseSelect() {
  const r1Sel = $("r1HouseSelect");
  const dmSel = $("dmHouseSelect");
  const prevR1 = r1Sel.value;
  const prevDm = dmSel ? dmSel.value : "";
  if (!state.houses.length) {
    const emptyOpt = `<option value="">-- No houses registered yet --</option>`;
    r1Sel.innerHTML = emptyOpt;
    if (dmSel) dmSel.innerHTML = emptyOpt;
    syncRole1HouseEditor();
    return;
  }
  const optsHtml = state.houses
    .map((h) => {
      const name = state.lang === "te" ? h.resident_name_te || h.resident_name : h.resident_name;
      return `<option value="${h.house_number}">${h.house_code} — ${name} (${h.status.toUpperCase()})</option>`;
    })
    .join("");
  r1Sel.innerHTML = optsHtml;
  if (prevR1) r1Sel.value = prevR1;
  if (dmSel) {
    dmSel.innerHTML = optsHtml;
    if (prevDm) dmSel.value = prevDm;
  }
  syncRole1HouseEditor();
}

function syncRole1HouseEditor() {
  const num = Number($("r1HouseSelect").value || 0);
  const house = state.houses.find((h) => h.house_number === num);
  if (!house) {
    $("r1EditName").value = "";
    $("r1EditPhone").value = "";
    return;
  }
  $("r1EditName").value = house.resident_name || "";
  $("r1EditPhone").value = house.phone || "";
}

function getStatusLabel(status) {
  if (status === "verification_pending") {
    return state.lang === "te" ? "ధృవీకరణలో" : "Pending Verify";
  }
  const isPaid = status === "paid" || status === "advance";
  if (state.lang === "te") return isPaid ? "చెల్లించారు" : "బాకీ";
  return isPaid ? "PAID" : "PENDING";
}

function formatPhoneForSms(raw) {
  let digits = String(raw || "").replace(/\D/g, "");
  if (digits.length === 12 && digits.startsWith("91")) digits = digits.slice(2);
  if (digits.length === 10 && /^[6-9]\d{9}$/.test(digits)) return `+91${digits}`;
  return "";
}

function extractUniqueIndianPhones(items, phoneGetter) {
  const seen = new Set();
  const result = [];
  for (const item of items || []) {
    const formatted = formatPhoneForSms(phoneGetter(item));
    if (formatted && !seen.has(formatted)) {
      seen.add(formatted);
      result.push(formatted);
    }
  }
  return result;
}

function extractUniqueIndianRecipients(items) {
  const seen = new Set();
  const result = [];
  for (const item of items || []) {
    const formatted = formatPhoneForSms(item && item.phone);
    if (formatted && !seen.has(formatted)) {
      seen.add(formatted);
      result.push({
        phone: formatted,
        house_number: item.house_number || null,
        house_code: item.house_code || (item.house_number ? `H-${String(item.house_number).padStart(3, "0")}` : ""),
        resident_name: item.resident_name_te || item.resident_name || "",
      });
    }
  }
  return result;
}

function chunkArray(arr, size = 20) {
  const batches = [];
  for (let i = 0; i < arr.length; i += size) {
    batches.push(arr.slice(i, i + size));
  }
  return batches;
}

function buildSingleSmsHref(phone, bodyText) {
  const formattedPhone = formatPhoneForSms(phone) || String(phone || "").trim();
  return `sms:${formattedPhone}?body=${encodeURIComponent(bodyText)}`;
}

async function copyTextWithFallback(text) {
  if (!text) return false;
  if (navigator.clipboard && typeof navigator.clipboard.writeText === "function") {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (_) {
      // Fallback for older browsers / Android WebView
    }
  }
  try {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.setAttribute("readonly", "");
    ta.style.position = "fixed";
    ta.style.top = "-9999px";
    ta.style.left = "-9999px";
    document.body.appendChild(ta);
    ta.focus();
    ta.select();
    const ok = document.execCommand("copy");
    document.body.removeChild(ta);
    return Boolean(ok);
  } catch (_) {
    return false;
  }
}

const smsBatchState = {
  title: "",
  recipients: [],
  bodyText: "",
  openedPhones: new Set(),
  listenersBound: false,
};

function closeSmsBatchModal() {
  const modal = $("smsBatchModal");
  if (modal) modal.classList.remove("open");
}

function ensureSmsBatchModalListeners() {
  if (smsBatchState.listenersBound) return;
  const modal = $("smsBatchModal");
  const closeBtn = $("smsBatchCloseBtn");
  const copyBtn = $("smsBatchCopyBtn");
  const listEl = $("smsBatchList");
  if (!modal || !closeBtn || !copyBtn || !listEl) return;

  closeBtn.addEventListener("click", closeSmsBatchModal);
  modal.addEventListener("click", (e) => {
    if (e.target === modal) closeSmsBatchModal();
  });
  copyBtn.addEventListener("click", async () => {
    const copied = await copyTextWithFallback(smsBatchState.bodyText);
    const statusEl = $("smsBatchCopyStatus");
    if (statusEl) {
      statusEl.textContent = copied
        ? state.lang === "te"
          ? "✓ సందేశం క్లిప్‌బోర్డ్‌కు కాపీ చేయబడింది"
          : "✓ Message copied to clipboard"
        : state.lang === "te"
        ? "సందేశాన్ని మాన్యువల్‌గా కాపీ చేయండి"
        : "Tap and hold preview text to copy";
      statusEl.style.color = copied ? "#15803d" : "#b45309";
    }
  });
  listEl.addEventListener("click", (e) => {
    const link = e.target.closest(".sms-batch-open-link");
    if (!link) return;
    const phone = link.getAttribute("data-batch-phone");
    const hnum = Number(link.getAttribute("data-house-number") || 0);
    if (hnum > 0 && state.unlocked) {
      apiFetch("/api/reminders/log-sms", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ house_number: hnum, mode: "batch_sms" }),
      }).catch(() => {});
    }
    if (phone) {
      smsBatchState.openedPhones.add(phone);
      renderSmsBatchModal();
    }
  });
  smsBatchState.listenersBound = true;
}

function renderSmsBatchModal() {
  const titleEl = $("smsBatchModalTitle");
  const progressEl = $("smsBatchProgress");
  const previewEl = $("smsBatchMessagePreview");
  const listEl = $("smsBatchList");
  const closeBtn = $("smsBatchCloseBtn");
  const copyBtn = $("smsBatchCopyBtn");
  if (!titleEl || !progressEl || !previewEl || !listEl) return;

  const total = smsBatchState.recipients.length;
  const opened = smsBatchState.openedPhones.size;
  titleEl.textContent = smsBatchState.title;
  progressEl.textContent =
    state.lang === "te"
      ? `${opened} / ${total} నంబర్లు తెరవబడ్డాయి`
      : `${opened} / ${total} opened`;
  previewEl.textContent = smsBatchState.bodyText;
  if (closeBtn) closeBtn.textContent = state.lang === "te" ? "✕ మూసివేయి" : "✕ Close";
  if (copyBtn) copyBtn.textContent = state.lang === "te" ? "📋 మళ్లీ కాపీ చేయి" : "📋 Copy Message";

  const openLabel = state.lang === "te" ? "SMS తెరువు" : "Open SMS";
  const reopenLabel = state.lang === "te" ? "మళ్లీ తెరువు" : "Reopen";
  const openedBadge = state.lang === "te" ? "తెరవబడింది" : "Opened";
  const readyBadge = state.lang === "te" ? "సిద్ధం" : "Ready";

  listEl.innerHTML = smsBatchState.recipients
    .map((r, idx) => {
      const isOpened = smsBatchState.openedPhones.has(r.phone);
      const href = buildSingleSmsHref(r.phone, smsBatchState.bodyText);
      const labelMeta = [r.house_code, r.resident_name].filter(Boolean).join(" • ");
      return `
        <div style="display:flex;justify-content:space-between;align-items:center;gap:10px;padding:10px 12px;border:1px solid var(--border);border-radius:10px;background:${
          isOpened ? "#f0fdf4" : "var(--surface)"
        };">
          <div style="min-width:0;">
            <div style="font-weight:800;font-size:0.92rem;color:var(--text);">${idx + 1}. ${r.phone}</div>
            ${
              labelMeta
                ? `<div style="font-size:0.78rem;color:var(--muted);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${labelMeta}</div>`
                : ""
            }
          </div>
          <div style="display:flex;align-items:center;gap:8px;flex-shrink:0;">
            <span class="badge ${isOpened ? "badge-paid" : "badge-pending"}">${
        isOpened ? openedBadge : readyBadge
      }</span>
            <a href="${href}" data-batch-phone="${r.phone}" data-house-number="${r.house_number || ""}" class="btn ${
        isOpened ? "btn-outline" : "btn-primary"
      } btn-sm sms-batch-open-link" style="text-decoration:none;min-height:38px;padding:6px 12px;">💬 ${
        isOpened ? reopenLabel : openLabel
      }</a>
          </div>
        </div>
      `;
    })
    .join("");
}

async function openSmsBatchModal(title, recipients, bodyText) {
  ensureSmsBatchModalListeners();
  smsBatchState.title = title;
  smsBatchState.recipients = recipients || [];
  smsBatchState.bodyText = bodyText || "";
  smsBatchState.openedPhones = new Set();

  renderSmsBatchModal();
  const modal = $("smsBatchModal");
  if (modal) modal.classList.add("open");

  const copied = await copyTextWithFallback(smsBatchState.bodyText);
  const statusEl = $("smsBatchCopyStatus");
  if (statusEl) {
    statusEl.textContent = copied
      ? state.lang === "te"
        ? "✓ సందేశం క్లిప్‌బోర్డ్‌కు కాపీ చేయబడింది"
        : "✓ Message copied to clipboard"
      : state.lang === "te"
      ? "సందేశాన్ని కాపీ చేయడానికి Copy బటన్ నొక్కండి"
      : "Tap Copy Message if your SMS app doesn't pre-fill";
    statusEl.style.color = copied ? "#15803d" : "#b45309";
  }
}

function buildContributionSmsHref(phone, houseCode, residentName) {
  const formattedPhone = formatPhoneForSms(phone) || String(phone || "").trim();
  const name = residentName || "భక్తులు";
  const body = `నమస్కారం ${name} గారు. మన గుడి ఆలయ విరాళం (కనీసం ₹50) మీ ఇల్లు ${houseCode || ""} నుండి ఇంకా అందలేదు. దయచేసి UPI లేదా నగదు రూపంలో అందజేయగలరు. ధన్యవాదాలు.`;
  return `sms:${formattedPhone}?body=${encodeURIComponent(body)}`;
}

function buildGeneralReminderBody() {
  return "నమస్కారం! మన గుడి ఆలయ విరాళం (కనీసం ₹50) ఇంకా పెండింగ్‌లో ఉంది. దయచేసి UPI లేదా ఆలయ నిర్వాహకులకు నగదు రూపంలో అందజేయగలరు. ధన్యవాదాలు.";
}

function buildEventSmsBody(ev) {
  const title = ev.title_te || ev.title || "ఆలయ కార్యక్రమం";
  return `నమస్కారం! మన గుడి ఆలయ ప్రకటన: ${title} | తేదీ: ${ev.event_date || ""} | సమయం: ${ev.event_time || ""} | ప్రదేశం: ${ev.location || "Main Sanctum, Mana Gudi"}. అందరూ ఆహ్వానితులే.`;
}

function buildEventSmsHref(phone, ev) {
  const formattedPhone = formatPhoneForSms(phone) || String(phone || "").trim();
  return `sms:${formattedPhone}?body=${encodeURIComponent(buildEventSmsBody(ev))}`;
}

function renderHouses() {
  const grid = $("houseGrid");
  const q = state.searchQuery.toLowerCase();
  const filtered = state.houses.filter((h) => {
    const isPaid = h.status === "paid" || h.status === "advance";
    if (state.filterStatus === "paid" && !isPaid) return false;
    if (state.filterStatus === "pending" && isPaid) return false;
    if (!q) return true;
    return (
      String(h.house_number).includes(q) ||
      h.house_code.toLowerCase().includes(q) ||
      h.resident_name.toLowerCase().includes(q) ||
      (h.resident_name_te || "").includes(q) ||
      (h.phone || "").includes(q)
    );
  });

  grid.innerHTML = filtered
    .map((h) => {
      const name = state.lang === "te" ? h.resident_name_te || h.resident_name : h.resident_name;
      const isPaid = h.status === "paid" || h.status === "advance";
      const cls = isPaid ? "paid" : "pending";
      const smsLabel = state.lang === "te" ? "SMS పంపు" : "Send SMS";
      const smsHref = buildContributionSmsHref(h.phone, h.house_code, h.resident_name_te || h.resident_name);
      return `
        <div class="house-tile ${cls}" data-house="${h.house_number}" role="button" tabindex="0">
          <span class="h-num">${h.house_code}</span>
          <span class="h-name">${name}</span>
          <span class="h-status"${
            h.status === "verification_pending"
              ? ' style="color:#b45309;background:#fef3c7;padding:2px 6px;border-radius:6px;"'
              : ""
          }>${getStatusLabel(h.status)}</span>
          ${
            !isPaid && h.phone
              ? `<a href="${smsHref}" class="btn btn-soft btn-sm" style="margin-top:4px;min-height:26px;padding:2px 6px;font-size:0.72rem;text-decoration:none;" onclick="event.stopPropagation();">💬 ${smsLabel}</a>`
              : ""
          }
        </div>
      `;
    })
    .join("");

  grid.querySelectorAll(".house-tile").forEach((tile) => {
    tile.addEventListener("click", () => {
      const num = Number(tile.dataset.house);
      const house = state.houses.find((x) => x.house_number === num);
      $("r1HouseSelect").value = String(num);
      syncRole1HouseEditor();
      showToast(`${house.house_code} selected`);
    });
  });
}

function resolveBillUrl(url) {
  if (!url) return "";
  return url.startsWith("/uploads/") ? `${API_BASE}${url}` : url;
}

function populateExpenseCategorySelect() {
  const sel = $("pBillCategory");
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

function renderExpenses() {
  const el = $("r1ExpensesList");
  if (!el) return;
  if (!state.expenses.length) {
    el.innerHTML = `<p style="color:var(--muted);margin:0;">${
      state.lang === "te" ? "ఇంకా ఖర్చులు నమోదు కాలేదు." : "No expenses recorded yet."
    }</p>`;
    return;
  }
  el.innerHTML = state.expenses
    .map((e) => {
      const where = state.lang === "te" ? e.where_it_went_te || e.where_it_went : e.where_it_went;
      const why = state.lang === "te" ? e.why_te || e.why : e.why;
      const desc = why && why !== where ? `<div style="font-size:0.86rem;color:var(--muted);">${why}</div>` : "";
      const catLabel = state.lang === "te" ? e.category_name_te || e.category_name : e.category_name;
      const catBadge = catLabel
        ? `<span class="badge badge-advance" style="margin-bottom:4px;">🏷️ ${catLabel}</span>`
        : "";
      const billHref = resolveBillUrl(e.bill_url);
      const isPdf = billHref && billHref.toLowerCase().endsWith(".pdf");
      const billHtml = billHref
        ? isPdf
          ? `<div style="margin-top:6px;"><a href="${billHref}" target="_blank" style="font-size:0.84rem;font-weight:700;">🧾 View Bill PDF</a></div>`
          : `<div style="margin-top:6px;"><a href="${billHref}" target="_blank" style="display:inline-flex;align-items:center;gap:8px;text-decoration:none;font-size:0.82rem;font-weight:700;color:var(--primary-dark);"><img src="${billHref}" alt="Bill" style="width:52px;height:52px;object-fit:cover;border-radius:8px;border:1px solid var(--border);" /><span>🧾 View Bill Photo</span></a></div>`
        : "";
      return `
        <div class="list-card">
          <div class="list-card-top">
            <div>
              ${catBadge}
              <div><strong>${where}</strong></div>
              ${desc}
              <div style="font-size:0.82rem;color:var(--primary-dark);font-weight:700;margin-top:2px;">🕒 ${formatDateTime(e.created_at)}</div>
              ${billHtml}
            </div>
            <span class="amount-tag" style="color:#b91c1c;">-${formatINR(e.amount)}</span>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderPendingUpiConfirmations() {
  const el = $("r1PendingUpiList");
  const badge = $("r1PendingUpiBadge");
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

function renderPayments() {
  const el = $("r1PaymentsList");
  const delLabel = state.lang === "te" ? "తొలగించు" : "Delete";
  el.innerHTML = !state.payments.length
    ? `<p style="color:var(--muted);margin:0;">${
        state.lang === "te" ? "ఇంకా విరాళాలు నమోదు కాలేదు." : "No contributions recorded yet."
      }</p>`
    : state.payments
        .map((p) => {
          const name = state.lang === "te" ? p.resident_name_te || p.resident_name : p.resident_name;
          const modeLabel = p.payment_mode === "upi" ? "ONLINE (UPI)" : (p.payment_mode || "cash").toUpperCase();
          const st = p.status || "paid";
          const stBadge =
            st === "verification_pending"
              ? `<span class="badge" style="background:#fef3c7;color:#b45309;border:1px solid #f59e0b;margin-bottom:4px;">⏳ ${
                  state.lang === "te" ? "ధృవీకరణ పెండింగ్" : "Pending Verify"
                }</span>`
              : st === "rejected"
              ? `<span class="badge badge-pending" style="margin-bottom:4px;">✕ ${
                  state.lang === "te" ? "తిరస్కరించబడింది" : "Rejected"
                }</span>`
              : "";
          return `
            <div class="list-card">
              <div class="list-card-top">
                <div>
                  ${stBadge}
                  <div><strong>${p.house_code} — ${name}</strong></div>
                  <div style="font-size:0.86rem;color:var(--muted);">${modeLabel}${p.receipt_number ? ` • Receipt #: ${p.receipt_number}` : ""} • ${p.notes || ""}</div>
                  <div style="font-size:0.82rem;color:var(--primary-dark);font-weight:700;margin-top:2px;">🕒 ${formatDateTime(p.created_at)}</div>
                </div>
                <div style="display:flex;flex-direction:column;align-items:flex-end;gap:6px;flex-shrink:0;">
                  <span class="amount-tag">+${formatINR(p.amount)}</span>
                  <button type="button" class="btn btn-outline btn-sm delete-payment-btn" data-payment-id="${p.id}" style="min-height:32px;padding:4px 10px;font-size:0.78rem;border-color:#fca5a5;color:#b91c1c;">🗑 ${delLabel}</button>
                </div>
              </div>
            </div>
          `;
        })
        .join("");
}

function renderSendAllPendingControls() {
  const container = $("smsSendAllContainer");
  if (!container) return;

  const bodyText = buildGeneralReminderBody();
  const pendingHouses = state.houses.filter((h) => h.status === "pending");
  const pendingRecipients = extractUniqueIndianRecipients(pendingHouses);

  if (!pendingRecipients.length) {
    state.pendingSmsBatches = [];
    container.innerHTML = `<div style="font-size:0.86rem;color:var(--muted);font-weight:700;">${
      state.lang === "te"
        ? "పెండింగ్ ఇళ్ల ఫోన్ నంబర్లు ఏవీ లేవు."
        : "No pending houses with valid 10-digit numbers in database."
    }</div>`;
    return;
  }

  const batches = chunkArray(pendingRecipients, 20);
  state.pendingSmsBatches = batches;
  state.pendingSmsBody = bodyText;

  const sendAllLabel =
    state.lang === "te"
      ? `అందరికీ SMS పంపు (${pendingRecipients.length})`
      : `Send All Pending SMS (${pendingRecipients.length})`;

  const batchButtonsHtml =
    batches.length === 1
      ? `<button type="button" data-batch-idx="0" class="btn btn-accent btn-sm open-pending-batch-btn" style="flex:1;min-width:200px;">💬 ${sendAllLabel}</button>`
      : batches
          .map((batch, idx) => {
            const start = idx * 20 + 1;
            const end = start + batch.length - 1;
            const label =
              state.lang === "te"
                ? `బ్యాచ్ ${idx + 1} (${start}–${end})`
                : `Send Batch ${idx + 1} (${start}–${end})`;
            return `<button type="button" data-batch-idx="${idx}" class="btn btn-accent btn-sm open-pending-batch-btn">💬 ${label}</button>`;
          })
          .join("");

  container.innerHTML = `
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
      ${batchButtonsHtml}
    </div>
  `;

  container.querySelectorAll(".open-pending-batch-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-batch-idx")) || 0;
      const batch = (state.pendingSmsBatches && state.pendingSmsBatches[idx]) || [];
      const modalTitle =
        state.lang === "te"
          ? `💬 పెండింగ్ విరాళ SMS బ్యాచ్ (${batch.length})`
          : `💬 Pending Reminder SMS (${batch.length})`;
      openSmsBatchModal(modalTitle, batch, state.pendingSmsBody);
    });
  });
}

function renderAutoDialerQueue() {
  renderSendAllPendingControls();
  const ds = state.dialerStatus;
  if (!ds) return;
  const pendingHouseNums = new Set(
    state.houses.filter((h) => h.status === "pending").map((h) => Number(h.house_number))
  );
  const rows = (ds.queue || []).filter((item) => pendingHouseNums.has(Number(item.house_number)));
  if ($("dialerQueuedCount")) {
    $("dialerQueuedCount").textContent = `${rows.length}`;
  }

  const tbody = $("smsQueueBody");
  if (!tbody) return;
  if (!rows.length) {
    tbody.innerHTML = `<tr><td colspan="3" style="padding:10px 4px;color:var(--muted);">${
      state.lang === "te"
        ? "పెండింగ్ SMS జాబితా ఖాళీగా ఉంది."
        : "No pending houses in SMS list. Click \"Load Pending SMS List\" after devotees register."
    }</td></tr>`;
    return;
  }

  const sendSmsLabel = state.lang === "te" ? "SMS పంపు" : "Send SMS";

  tbody.innerHTML = rows
    .slice(0, 20)
    .map((item) => {
      const smsHref = buildContributionSmsHref(
        item.receiver_phone,
        item.house_id,
        item.resident_name_te || item.resident_name
      );
      return `
        <tr style="border-bottom:1px solid var(--border);">
          <td style="padding:6px 4px;"><strong>${item.house_id}</strong></td>
          <td style="padding:6px 4px;">${formatPhoneForSms(item.receiver_phone) || item.receiver_phone}</td>
          <td style="padding:6px 4px;text-align:right;white-space:nowrap;">
            <a href="${smsHref}" data-house-number="${item.house_number}" class="btn btn-primary btn-sm sms-queue-send-link" style="min-height:32px;padding:4px 10px;font-size:0.8rem;text-decoration:none;">💬 ${sendSmsLabel}</a>
          </td>
        </tr>
      `;
    })
    .join("");
}

function renderNewEventSmsBanner() {
  const banner = $("newEventSmsBanner");
  if (!banner) return;
  const ev = state.newlyPublishedEvent;
  if (!ev) {
    banner.classList.add("hidden");
    banner.innerHTML = "";
    return;
  }

  const devoteesWithPhone = state.houses.filter((h) => Boolean(formatPhoneForSms(h.phone)));
  const combinedRecipients = extractUniqueIndianRecipients(devoteesWithPhone);

  const title = state.lang === "te" ? ev.title_te || ev.title : ev.title;
  const evBody = buildEventSmsBody(ev);
  const batches = chunkArray(combinedRecipients, 20);
  state.eventSmsBatches = batches;
  state.eventSmsBody = evBody;

  const heading =
    state.lang === "te"
      ? "🎉 కొత్త కార్యక్రమం ప్రకటించబడింది — నేరుగా SMS పంపండి"
      : "🎉 New Event Published — Send Direct SMS";
  const sendAllEvLabel =
    state.lang === "te"
      ? `అందరికీ ఈవెంట్ SMS (${combinedRecipients.length})`
      : `Send Event SMS to All (${combinedRecipients.length})`;

  const batchButtons = !batches.length
    ? `<span style="font-size:0.85rem;color:var(--muted);">${
        state.lang === "te" ? "నమోదైన భక్తుల ఫోన్ నంబర్లు ఇంకా లేవు." : "No registered devotee phone numbers yet."
      }</span>`
    : batches.length === 1
    ? `<button type="button" data-batch-idx="0" class="btn btn-primary btn-sm open-event-batch-btn">📲 ${sendAllEvLabel}</button>`
    : batches
        .map((batch, bIdx) => {
          const start = bIdx * 20 + 1;
          const end = start + batch.length - 1;
          const bLabel =
            state.lang === "te"
              ? `ఈవెంట్ SMS బ్యాచ్ ${bIdx + 1} (${start}–${end})`
              : `Event Batch ${bIdx + 1} (${start}–${end})`;
          return `<button type="button" data-batch-idx="${bIdx}" class="btn btn-primary btn-sm open-event-batch-btn">📲 ${bLabel}</button>`;
        })
        .join("");

  banner.className = "seva-receipt-card";
  banner.innerHTML = `
    <div style="font-weight:800;font-size:0.98rem;color:var(--primary);margin-bottom:4px;">${heading}</div>
    <div style="font-weight:700;">${title}</div>
    <div style="font-size:0.85rem;color:var(--muted);margin-bottom:10px;">
      📅 ${ev.event_date || ""} • ⏰ ${ev.event_time || ""} • 📍 ${ev.location || ""}
    </div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
      ${batchButtons}
    </div>
  `;

  banner.querySelectorAll(".open-event-batch-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      const idx = Number(btn.getAttribute("data-batch-idx")) || 0;
      const batch = (state.eventSmsBatches && state.eventSmsBatches[idx]) || [];
      const modalTitle =
        state.lang === "te"
          ? `📲 ఈవెంట్ SMS బ్యాచ్ (${batch.length})`
          : `📲 Event SMS Batch (${batch.length})`;
      openSmsBatchModal(modalTitle, batch, state.eventSmsBody);
    });
  });
}

function renderDevoteesDirectory() {
  const el = $("devoteesDirectoryList");
  if (!el) return;
  const q = state.devoteeSearchQuery.toLowerCase();
  const list = state.houses.filter((h) => {
    if (!q) return true;
    return (
      String(h.house_number).includes(q) ||
      (h.house_code || "").toLowerCase().includes(q) ||
      (h.resident_name || "").toLowerCase().includes(q) ||
      (h.resident_name_te || "").includes(q) ||
      (h.phone || "").includes(q)
    );
  });

  if (!list.length) {
    el.innerHTML = `<p style="color:var(--muted);margin:0;">No matching devotees found.</p>`;
    return;
  }

  el.innerHTML = list
    .map((h) => {
      const name = state.lang === "te" ? h.resident_name_te || h.resident_name : h.resident_name;
      const isPaid = h.status === "paid" || h.status === "advance";
      const badgeCls = isPaid ? "badge-paid" : "badge-pending";
      const phoneStr = formatPhoneForSms(h.phone) || h.phone || "—";
      return `
        <div class="list-card devotee-dir-row" data-house="${h.house_number}" style="cursor:pointer;">
          <div class="list-card-top">
            <div>
              <strong>${h.house_code} — ${name}</strong>
              <div style="font-size:0.86rem;color:var(--muted);">📞 ${phoneStr}</div>
            </div>
            <span class="badge ${badgeCls}">${getStatusLabel(h.status)}</span>
          </div>
        </div>
      `;
    })
    .join("");

  el.querySelectorAll(".devotee-dir-row").forEach((row) => {
    row.addEventListener("click", () => {
      const num = Number(row.dataset.house);
      $("r1HouseSelect").value = String(num);
      syncRole1HouseEditor();
      showToast(`Selected H-${String(num).padStart(3, "0")} in editor above`);
      window.scrollTo({ top: 0, behavior: "smooth" });
    });
  });
}

function renderDevoteeMembers() {
  const el = $("r1DevoteeMembersList");
  if (!el) return;
  if (!state.devotees || !state.devotees.length) {
    el.innerHTML = `<p style="color:var(--muted);margin:0;">${
      state.lang === "te" ? "ఇంకా కుటుంబ సభ్యులు నమోదు కాలేదు." : "No family members added yet."
    }</p>`;
    return;
  }
  const delLabel = state.lang === "te" ? "తొలగించు" : "Delete";
  el.innerHTML = state.devotees
    .map((d) => {
      const name = state.lang === "te" ? d.full_name_te || d.full_name : d.full_name;
      const houseCode = `H-${String(d.house_number).padStart(3, "0")}`;
      return `
        <div class="list-card">
          <div class="list-card-top">
            <div>
              <strong>${houseCode} — ${name}</strong>
              <div style="font-size:0.84rem;color:var(--muted);">${d.relation || "Member"}${d.phone ? ` • 📞 ${d.phone}` : ""}</div>
            </div>
            <button type="button" class="btn btn-outline btn-sm delete-devotee-btn" data-id="${d.id}" style="min-height:32px;padding:4px 10px;font-size:0.78rem;border-color:#fca5a5;color:#b91c1c;">🗑 ${delLabel}</button>
          </div>
        </div>
      `;
    })
    .join("");
}

function renderCommitteesAndStaff() {
  const delLabel = state.lang === "te" ? "తొలగించు" : "Delete";
  const cEl = $("r1CommitteeList");
  if (cEl) {
    cEl.innerHTML = !state.committees || !state.committees.length
      ? `<p style="color:var(--muted);margin:0;">${
          state.lang === "te" ? "కమిటీ సభ్యులు ఇంకా లేరు." : "No committee members added yet."
        }</p>`
      : state.committees
          .map(
            (c) => `
          <div class="list-card">
            <div class="list-card-top">
              <div>
                <strong>${c.name}</strong>
                <div style="font-size:0.84rem;color:var(--muted);">${c.role_title}${c.phone ? ` • 📞 ${c.phone}` : ""}</div>
              </div>
              <button type="button" class="btn btn-outline btn-sm delete-committee-btn" data-id="${c.id}" style="min-height:32px;padding:4px 10px;font-size:0.78rem;border-color:#fca5a5;color:#b91c1c;">🗑 ${delLabel}</button>
            </div>
          </div>
        `
          )
          .join("");
  }

  const sEl = $("r1StaffList");
  if (sEl) {
    sEl.innerHTML = !state.staff || !state.staff.length
      ? `<p style="color:var(--muted);margin:0;">${
          state.lang === "te" ? "సిబ్బంది / వాలంటీర్లు ఇంకా లేరు." : "No staff or volunteers added yet."
        }</p>`
      : state.staff
          .map(
            (s) => `
          <div class="list-card">
            <div class="list-card-top">
              <div>
                <strong>${s.name}</strong>
                <div style="font-size:0.84rem;color:var(--muted);">${s.role_type}${s.assigned_area ? ` • 📍 ${s.assigned_area}` : ""}${s.phone ? ` • 📞 ${s.phone}` : ""}</div>
              </div>
              <button type="button" class="btn btn-outline btn-sm delete-staff-btn" data-id="${s.id}" style="min-height:32px;padding:4px 10px;font-size:0.78rem;border-color:#fca5a5;color:#b91c1c;">🗑 ${delLabel}</button>
            </div>
          </div>
        `
          )
          .join("");
  }
}

function renderAuditLogs() {
  const el = $("r1AuditLogsList");
  if (!el) return;
  if (!state.auditLogs || !state.auditLogs.length) {
    el.innerHTML = `<p style="color:var(--muted);margin:0;">${
      state.lang === "te" ? "ఆడిట్ లాగ్స్ ఇంకా లేవు." : "No audit logs recorded yet."
    }</p>`;
    return;
  }
  el.innerHTML = state.auditLogs
    .map(
      (l) => `
      <div class="list-card" style="padding:10px 12px;">
        <div class="list-card-top">
          <div>
            <span class="badge badge-advance" style="margin-bottom:4px;">${(l.actor_role || "").toUpperCase()} • ${l.action}</span>
            <div style="font-size:0.86rem;font-weight:700;">${l.target_type}: ${l.target_id}</div>
            ${l.details ? `<div style="font-size:0.8rem;color:var(--muted);">${l.details}</div>` : ""}
            <div style="font-size:0.78rem;color:var(--primary-dark);font-weight:700;margin-top:2px;">🕒 ${formatDateTime(l.created_at)}</div>
          </div>
        </div>
      </div>
    `
    )
    .join("");
}

function renderReminders() {
  const el = $("r1RemindersList");
  if (!el) return;
  if (!state.reminders || !state.reminders.length) {
    el.innerHTML = `<p style="color:var(--muted);margin:0;">${
      state.lang === "te" ? "ఇంకా రిమైండర్ లాగ్స్ లేవు." : "No reminders logged yet."
    }</p>`;
    return;
  }
  el.innerHTML = state.reminders
    .map(
      (r) => `
      <div class="list-card" style="padding:10px 12px;">
        <div class="list-card-top">
          <div>
            <strong>${r.house_code || `H-${String(r.house_number).padStart(3, "0")}`}</strong>
            <span class="badge badge-advance" style="margin-left:6px;">${r.mode || "direct_sms"}</span>
            <div style="font-size:0.84rem;color:var(--muted);">${r.phone || ""}</div>
            <div style="font-size:0.78rem;color:var(--primary-dark);font-weight:700;margin-top:2px;">🕒 ${formatDateTime(r.created_at)}</div>
          </div>
        </div>
      </div>
    `
    )
    .join("");
}

function renderGallery() {
  const grid = $("r1GalleryGrid");
  if (!grid) return;
  if (!state.gallery.length) {
    grid.innerHTML = `<p style="color:var(--muted);margin:0;grid-column:1/-1;">${
      state.lang === "te" ? "ఇంకా గ్యాలరీ ఫోటోలు లేవు." : "No temple gallery photos added yet."
    }</p>`;
    return;
  }
  grid.innerHTML = state.gallery
    .map((item, idx) => {
      const rawUrl = item.image_url || item.url || "";
      const src = rawUrl.startsWith("/uploads/") ? `${API_BASE}${rawUrl}` : rawUrl;
      return `
        <div class="gallery-item">
          <img src="${src}" alt="${item.caption || "Temple Photo"}" />
          <div style="padding:6px;display:flex;justify-content:space-between;align-items:center;gap:4px;">
            <small style="font-size:0.75rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.caption || "Mana Gudi"}</small>
            <button type="button" class="btn btn-outline btn-sm gallery-del-btn" data-id="${item.id || ""}" data-idx="${idx}" style="min-height:26px;padding:2px 6px;font-size:0.72rem;">✕</button>
          </div>
        </div>
      `;
    })
    .join("");

  grid.querySelectorAll(".gallery-del-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      const pid = btn.dataset.id;
      if (pid && state.unlocked) {
        try {
          await apiFetch(`/api/gallery/${encodeURIComponent(pid)}`, { method: "DELETE" });
        } catch (err) {
          showToast(err.message);
          return;
        }
      }
      state.gallery.splice(Number(btn.dataset.idx), 1);
      localStorage.setItem(GALLERY_STORAGE_KEY, JSON.stringify(state.gallery));
      renderGallery();
      showToast(state.lang === "te" ? "ఫోటో తొలగించబడింది" : "Photo removed");
    });
  });
}

function renderEventsSmsList() {
  const el = $("r1EventsSmsList");
  if (!el) return;
  if (!state.events.length) {
    el.innerHTML = `<p style="color:var(--muted);margin:0;">${
      state.lang === "te" ? "ఇంకా కార్యక్రమాలు లేవు." : "No events scheduled yet."
    }</p>`;
    return;
  }

  // Render old/existing events cleanly with NO sms: links or SMS action buttons
  const delLabel = state.lang === "te" ? "తొలగించు" : "Delete";
  el.innerHTML = state.events
    .map((ev) => {
      const title = state.lang === "te" ? ev.title_te || ev.title : ev.title;
      const desc = state.lang === "te" ? ev.description_te || ev.description : ev.description;
      return `
        <div class="list-card">
          <div style="display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:4px;">
            <span class="badge badge-advance">${(ev.event_type || "pooja").toUpperCase()}</span>
            <button type="button" class="btn btn-outline btn-sm delete-event-btn" data-event-id="${ev.id}" style="min-height:32px;padding:4px 10px;font-size:0.78rem;border-color:#fca5a5;color:#b91c1c;">🗑 ${delLabel}</button>
          </div>
          <div style="font-weight:800;">${title}</div>
          <div style="font-size:0.86rem;color:var(--primary-dark);font-weight:700;">
            📅 ${ev.event_date} • ⏰ ${ev.event_time} • 📍 ${ev.location}
          </div>
          ${desc ? `<div style="font-size:0.85rem;color:var(--muted);margin-top:4px;">${desc}</div>` : ""}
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

function initHandlers() {
  $("langToggle").addEventListener("click", () => {
    state.lang = state.lang === "en" ? "te" : "en";
    applyLanguage();
  });

  $("pinForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const pinVal = $("pinInput").value.trim();
    try {
      const res = await apiFetch("/api/auth/role-login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ role: "role1", pin: pinVal }),
      });
      $("pinError").classList.add("hidden");
      $("pinInput").value = "";
      sessionStorage.setItem(ORGANIZER_TOKEN_KEY, res.token);
      state.unlocked = true;
      updateGateUI();
      await loadAllData();
    } catch (err) {
      $("pinError").textContent = err.message || (state.lang === "te" ? "తప్పు PIN! మళ్ళీ ప్రయత్నించండి." : "Incorrect PIN. Try again.");
      $("pinError").classList.remove("hidden");
    }
  });

  $("lockAdminBtn").addEventListener("click", () => {
    apiFetch("/api/auth/role-logout", { method: "POST" }).catch(() => {});
    state.unlocked = false;
    sessionStorage.removeItem(ORGANIZER_TOKEN_KEY);
    updateGateUI();
  });

  if ($("r1PendingUpiList")) {
    $("r1PendingUpiList").addEventListener("click", async (e) => {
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

  if ($("downloadBackupBtn")) {
    $("downloadBackupBtn").addEventListener("click", async () => {
      if (!state.unlocked) return;
      try {
        $("downloadBackupBtn").disabled = true;
        const snapshot = await apiFetch("/api/admin/export-backup");
        const blob = new Blob([JSON.stringify(snapshot, null, 2)], { type: "application/json;charset=utf-8;" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `mana_gudi_backup_${new Date().toISOString().slice(0, 10)}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        showToast(state.lang === "te" ? "బ్యాకప్ JSON డౌన్‌లోడ్ అయింది!" : "Full backup JSON downloaded!");
      } catch (err) {
        showToast(err.message);
      } finally {
        $("downloadBackupBtn").disabled = false;
      }
    });
  }

  if ($("resetTestDataBtn")) {
    $("resetTestDataBtn").addEventListener("click", async () => {
      if (!state.unlocked) return;
      const confirmMsg =
        state.lang === "te"
          ? "అన్ని టెస్ట్ ఇళ్లు, విరాళాలు, ఖర్చులు మరియు కార్యక్రమాలను శాశ్వతంగా తొలగించాలా? (UPI QR & PIN అలాగే ఉంటాయి)"
          : "Permanently delete ALL houses, payments, expenses, and events? (Admin PIN & UPI QR config will be kept)";
      if (!window.confirm(confirmMsg)) return;
      const pinPrompt =
        state.lang === "te" ? "నిర్ధారించడానికి 4-అంకెల Organizer PIN నమోదు చేయండి:" : "Enter 4-digit Organizer PIN to confirm reset:";
      const enteredPin = window.prompt(pinPrompt);
      if (!enteredPin) return;
      try {
        $("resetTestDataBtn").disabled = true;
        await apiFetch("/api/admin/reset-test-data", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ pin: enteredPin.trim() }),
        });
        clearLegacyLocalStorage();
        state.newlyPublishedEvent = null;
        showToast(state.lang === "te" ? "అన్ని టెస్ట్ డేటా క్లియర్ చేయబడ్డాయి!" : "All test data cleared!");
        await loadAllData();
      } catch (err) {
        showToast(err.message);
      } finally {
        $("resetTestDataBtn").disabled = false;
      }
    });
  }

  $("r1PaymentsList").addEventListener("click", async (e) => {
    const btn = e.target.closest(".delete-payment-btn");
    if (!btn || !state.unlocked) return;
    const paymentId = btn.getAttribute("data-payment-id");
    if (!paymentId) return;
    const msg =
      state.lang === "te"
        ? "ఈ విరాళం రికార్డును తొలగించాలా? దీనివల్ల మొత్తం నిల్వ కూడా అప్‌డేట్ అవుతుంది."
        : "Delete this contribution record? Totals and house status will be recalculated.";
    if (!window.confirm(msg)) return;
    try {
      btn.disabled = true;
      await apiFetch(`/api/payments/${encodeURIComponent(paymentId)}`, { method: "DELETE" });
      showToast(state.lang === "te" ? "విరాళం తొలగించబడింది!" : "Contribution deleted!");
      await loadAllData();
    } catch (err) {
      btn.disabled = false;
      showToast(err.message);
    }
  });

  $("r1EventsSmsList").addEventListener("click", async (e) => {
    const btn = e.target.closest(".delete-event-btn");
    if (!btn || !state.unlocked) return;
    const eventId = btn.getAttribute("data-event-id");
    if (!eventId) return;
    const msg =
      state.lang === "te"
        ? "ఈ కార్యక్రమాన్ని తొలగించాలా?"
        : "Delete this scheduled event?";
    if (!window.confirm(msg)) return;
    try {
      btn.disabled = true;
      await apiFetch(`/api/events/${encodeURIComponent(eventId)}`, { method: "DELETE" });
      if (state.newlyPublishedEvent && String(state.newlyPublishedEvent.id) === String(eventId)) {
        state.newlyPublishedEvent = null;
      }
      showToast(state.lang === "te" ? "కార్యక్రమం తొలగించబడింది!" : "Event deleted!");
      await loadAllData();
    } catch (err) {
      btn.disabled = false;
      showToast(err.message);
    }
  });

  const chips = $("r1AmountQuickChips");
  const amtInput = $("r1AmountInput");
  const amtErr = $("r1AmountError");
  chips.querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      chips.querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      amtInput.value = chip.dataset.amount;
      amtErr.classList.add("hidden");
    });
  });
  amtInput.addEventListener("input", () => {
    chips.querySelectorAll(".chip").forEach((c) => {
      c.classList.toggle("active", c.dataset.amount === amtInput.value.trim());
    });
    if (Number(amtInput.value) >= 50) amtErr.classList.add("hidden");
  });

  $("cashPaymentForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const houseNum = Number($("r1HouseSelect").value || 0);
    if (!houseNum || houseNum < 1) {
      showToast(state.lang === "te" ? "దయచేసి ఇల్లు ఎంచుకోండి" : "Please select a registered house first");
      return;
    }
    const amount = validateAmountMin50(amtInput, amtErr);
    if (amount === null) return;
    try {
      await apiFetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          house_number: houseNum,
          amount,
          payment_mode: "cash",
          collected_by: "Temple Organizer",
          notes: $("r1Notes").value,
        }),
      });
      $("r1Notes").value = "";
      showToast(state.lang === "te" ? "నగదు చెల్లింపు నమోదైంది!" : "Cash payment recorded!");
      await loadAllData();
    } catch (err) {
      showToast(err.message);
    }
  });

  $("r1HouseSelect").addEventListener("change", syncRole1HouseEditor);
  $("r1HouseEditForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const num = Number($("r1HouseSelect").value);
    try {
      await apiFetch(`/api/houses/${num}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          resident_name: $("r1EditName").value.trim(),
          phone: $("r1EditPhone").value.trim(),
        }),
      });
      showToast(state.lang === "te" ? "ఇంటి వివరాలు సేవ్ అయ్యాయి!" : "House phone & name saved!");
      await loadAllData();
    } catch (err) {
      showToast(err.message);
    }
  });

  if ($("devoteeMemberForm")) {
    $("devoteeMemberForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!state.unlocked) return;
      const houseNum = Number($("dmHouseSelect").value || 0);
      if (!houseNum || houseNum < 1) {
        showToast(state.lang === "te" ? "దయచేసి ఇల్లు ఎంచుకోండి" : "Please select a house first");
        return;
      }
      try {
        await apiFetch("/api/devotees", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            house_number: houseNum,
            full_name: $("dmFullName").value.trim(),
            full_name_te: $("dmFullNameTe").value.trim(),
            relation: $("dmRelation").value.trim() || "Member",
            phone: $("dmPhone").value.trim(),
          }),
        });
        e.target.reset();
        $("dmRelation").value = "Member";
        showToast(state.lang === "te" ? "కుటుంబ సభ్యులు జోడించబడ్డారు!" : "Family member added!");
        await loadAllData();
      } catch (err) {
        showToast(err.message);
      }
    });
  }

  if ($("r1DevoteeMembersList")) {
    $("r1DevoteeMembersList").addEventListener("click", async (e) => {
      const btn = e.target.closest(".delete-devotee-btn");
      if (!btn || !state.unlocked) return;
      if (!window.confirm(state.lang === "te" ? "ఈ సభ్యుని తొలగించాలా?" : "Delete this family member?")) return;
      try {
        await apiFetch(`/api/devotees/${encodeURIComponent(btn.dataset.id)}`, { method: "DELETE" });
        showToast(state.lang === "te" ? "సభ్యులు తొలగించబడ్డారు" : "Family member deleted");
        await loadAllData();
      } catch (err) {
        showToast(err.message);
      }
    });
  }

  if ($("committeeForm")) {
    $("committeeForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!state.unlocked) return;
      try {
        await apiFetch("/api/committees", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: $("cmName").value.trim(),
            role_title: $("cmRoleTitle").value.trim(),
            phone: $("cmPhone").value.trim(),
          }),
        });
        e.target.reset();
        showToast(state.lang === "te" ? "కమిటీ సభ్యులు జోడించబడ్డారు!" : "Committee member added!");
        await loadAllData();
      } catch (err) {
        showToast(err.message);
      }
    });
  }

  if ($("r1CommitteeList")) {
    $("r1CommitteeList").addEventListener("click", async (e) => {
      const btn = e.target.closest(".delete-committee-btn");
      if (!btn || !state.unlocked) return;
      if (!window.confirm(state.lang === "te" ? "కమిటీ సభ్యుని తొలగించాలా?" : "Delete this committee member?")) return;
      try {
        await apiFetch(`/api/committees/${encodeURIComponent(btn.dataset.id)}`, { method: "DELETE" });
        showToast(state.lang === "te" ? "కమిటీ సభ్యులు తొలగించబడ్డారు" : "Committee member deleted");
        await loadAllData();
      } catch (err) {
        showToast(err.message);
      }
    });
  }

  if ($("staffForm")) {
    $("staffForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      if (!state.unlocked) return;
      try {
        await apiFetch("/api/staff", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: $("stName").value.trim(),
            role_type: $("stRoleType").value.trim(),
            phone: $("stPhone").value.trim(),
            assigned_area: $("stArea").value.trim(),
          }),
        });
        e.target.reset();
        showToast(state.lang === "te" ? "సిబ్బంది / వాలంటీర్ జోడించబడ్డారు!" : "Staff/volunteer added!");
        await loadAllData();
      } catch (err) {
        showToast(err.message);
      }
    });
  }

  if ($("r1StaffList")) {
    $("r1StaffList").addEventListener("click", async (e) => {
      const btn = e.target.closest(".delete-staff-btn");
      if (!btn || !state.unlocked) return;
      if (!window.confirm(state.lang === "te" ? "వాలంటీర్‌ను తొలగించాలా?" : "Delete this staff/volunteer?")) return;
      try {
        await apiFetch(`/api/staff/${encodeURIComponent(btn.dataset.id)}`, { method: "DELETE" });
        showToast(state.lang === "te" ? "వాలంటీర్ తొలగించబడ్డారు" : "Staff/volunteer deleted");
        await loadAllData();
      } catch (err) {
        showToast(err.message);
      }
    });
  }

  if ($("refreshRemindersBtn")) {
    $("refreshRemindersBtn").addEventListener("click", async () => {
      if (!state.unlocked) return;
      try {
        $("refreshRemindersBtn").disabled = true;
        const res = await apiFetch("/api/reminders");
        state.reminders = (res && res.reminders) || [];
        renderReminders();
        showToast(state.lang === "te" ? "రిమైండర్ లాగ్స్ అప్‌డేట్ అయ్యాయి!" : "Reminder logs refreshed!");
      } catch (err) {
        showToast(err.message);
      } finally {
        $("refreshRemindersBtn").disabled = false;
      }
    });
  }

  if ($("smsQueueBody")) {
    $("smsQueueBody").addEventListener("click", (e) => {
      const link = e.target.closest(".sms-queue-send-link");
      if (!link || !state.unlocked) return;
      const hnum = Number(link.getAttribute("data-house-number") || 0);
      if (hnum > 0) {
        apiFetch("/api/reminders/log-sms", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ house_number: hnum, mode: "direct_sms" }),
        }).catch(() => {});
      }
    });
  }

  if ($("refreshAuditLogsBtn")) {
    $("refreshAuditLogsBtn").addEventListener("click", async () => {
      if (!state.unlocked) return;
      try {
        $("refreshAuditLogsBtn").disabled = true;
        const res = await apiFetch("/api/audit-logs");
        state.auditLogs = (res && res.logs) || [];
        renderAuditLogs();
        showToast(state.lang === "te" ? "ఆడిట్ లాగ్స్ అప్‌డేట్ అయ్యాయి!" : "Audit logs refreshed!");
      } catch (err) {
        showToast(err.message);
      } finally {
        $("refreshAuditLogsBtn").disabled = false;
      }
    });
  }

  $("houseSearchInput").addEventListener("input", (e) => {
    state.searchQuery = e.target.value;
    renderHouses();
  });
  $("houseFilterChips").querySelectorAll(".chip").forEach((chip) => {
    chip.addEventListener("click", () => {
      $("houseFilterChips").querySelectorAll(".chip").forEach((c) => c.classList.remove("active"));
      chip.classList.add("active");
      state.filterStatus = chip.dataset.status;
      renderHouses();
    });
  });

  $("startSmsQueueBtn").addEventListener("click", async () => {
    try {
      state.dialerStatus = await apiFetch("/api/auto-dialer/start", { method: "POST" });
      renderAutoDialerQueue();
      showToast(state.lang === "te" ? "SMS క్యూ ప్రారంభమైంది!" : "Pending SMS list loaded!");
    } catch (err) {
      showToast(err.message);
    }
  });
  $("stopSmsQueueBtn").addEventListener("click", async () => {
    try {
      state.dialerStatus = await apiFetch("/api/auto-dialer/stop", { method: "POST" });
      renderAutoDialerQueue();
      showToast(state.lang === "te" ? "SMS క్యూ ఆపబడింది" : "SMS list cleared");
    } catch (err) {
      showToast(err.message);
    }
  });

  $("eventForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const payload = {
      title: $("evTitle").value,
      title_te: $("evTitleTe").value,
      event_type: $("evType").value,
      event_date: $("evDate").value,
      event_time: $("evTime").value,
      location: $("evLocation").value,
      description: $("evDesc").value,
    };
    try {
      const res = await apiFetch("/api/events", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      state.newlyPublishedEvent = (res && res.event) || payload;
      e.target.reset();
      $("evTime").value = "06:30 PM";
      $("evLocation").value = "Main Sanctum, Mana Gudi";
      showToast(state.lang === "te" ? "కార్యక్రమం పోస్ట్ చేయబడింది!" : "Pooja/Bhajan schedule posted!");
      await loadAllData();
      renderNewEventSmsBanner();
    } catch (err) {
      showToast(err.message);
    }
  });

  $("passBillForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const workReason = $("pBillWhere").value.trim();
    const amount = Number($("pBillAmount").value);
    if (!workReason || !amount || amount < 1) {
      showToast(state.lang === "te" ? "ఏ పని మరియు ఖర్చు మొత్తం నమోదు చేయండి" : "Please enter work/reason and valid amount");
      return;
    }
    try {
      const billUrl = $("pBillFile") ? await uploadOptionalBill($("pBillFile")) : "";
      const whyVal = ($("pBillWhy") && $("pBillWhy").value.trim()) || workReason;
      const catRaw = $("pBillCategory") ? $("pBillCategory").value : "";
      const expRes = await apiFetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          where_it_went: workReason,
          amount,
          why: whyVal,
          source: "cash",
          bill_url: billUrl,
          category_id: catRaw ? Number(catRaw) : null,
          status: "logged",
          submitted_by: "Temple Organizer",
          logged_by: "Temple Organizer",
        }),
      });
      if (expRes && expRes.expense) {
        state.expenses = [expRes.expense, ...(state.expenses || [])];
        renderExpenses();
      }
      e.target.reset();
      showToast(state.lang === "te" ? "ఖర్చు నమోదైంది! నిల్వ అప్‌డేట్ అయింది." : "Expense added & balance updated!");
      await loadAllData();
    } catch (err) {
      showToast(err.message);
    }
  });

  // Role 1: Temple UPI & QR Config
  $("r1QrFileInput").addEventListener("change", (e) => {
    const file = e.target.files && e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      $("r1QrPreviewImg").src = reader.result;
      $("r1QrPreviewBox").classList.remove("hidden");
    };
    reader.readAsDataURL(file);
  });

  $("r1UpiConfigForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const upiId = $("r1UpiIdInput").value.trim();
    const payeeName = $("r1PayeeNameInput").value.trim();
    const fileInput = $("r1QrFileInput");
    const file = fileInput.files && fileInput.files[0];

    try {
      const fd = new FormData();
      fd.append("upi_id", upiId);
      fd.append("payee_name", payeeName);
      if (file) fd.append("qr_file", file);

      const saved = await apiFetch("/api/upi-config", { method: "POST", body: fd });
      localStorage.setItem(UPI_CONFIG_KEY, JSON.stringify(saved));
      fileInput.value = "";
      renderUpiConfigAdmin(saved);
      showToast(state.lang === "te" ? "గుడి UPI & QR సేవ్ అయ్యాయి!" : "Temple UPI & QR saved!");
    } catch (err) {
      showToast(`Failed to save UPI & QR: ${err.message}`);
    }
  });

  // 4-Tab Switcher
  document.querySelectorAll(".admin-tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => switchAdminTab(btn.dataset.tab));
  });

  // Devotee directory search
  if ($("devoteeSearchInput")) {
    $("devoteeSearchInput").addEventListener("input", (e) => {
      state.devoteeSearchQuery = e.target.value;
      renderDevoteesDirectory();
    });
  }

  // Gallery photo upload
  if ($("r1GalleryForm")) {
    $("r1GalleryForm").addEventListener("submit", async (e) => {
      e.preventDefault();
      const fileInput = $("r1GalleryFile");
      const file = fileInput.files && fileInput.files[0];
      if (!file) return;
      const caption = $("r1GalleryCaption").value.trim();

      let url = "";
      try {
        url = await uploadOptionalBill(fileInput);
      } catch (_) {}

      if (url) {
        let savedPhoto = { image_url: url, url, caption, created_at: new Date().toISOString() };
        try {
          const galRes = await apiFetch("/api/gallery", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ image_url: url, caption }),
          });
          if (galRes && galRes.photo) savedPhoto = galRes.photo;
        } catch (_) {}
        state.gallery.unshift(savedPhoto);
        localStorage.setItem(GALLERY_STORAGE_KEY, JSON.stringify(state.gallery));
        e.target.reset();
        renderGallery();
        showToast(state.lang === "te" ? "ఫోటో జోడించబడింది!" : "Photo added to gallery!");
      } else {
        const reader = new FileReader();
        reader.onload = () => {
          state.gallery.unshift({ url: reader.result, caption, created_at: new Date().toISOString() });
          localStorage.setItem(GALLERY_STORAGE_KEY, JSON.stringify(state.gallery));
          e.target.reset();
          renderGallery();
          showToast("Photo saved locally");
        };
        reader.readAsDataURL(file);
      }
    });
  }
}

document.addEventListener("DOMContentLoaded", () => {
  const today = new Date().toISOString().slice(0, 10);
  if ($("evDate")) $("evDate").value = today;
  initHandlers();
  updateGateUI();
  if (state.unlocked) {
    loadAllData();
  }
  window.addEventListener("storage", (e) => {
    if (state.unlocked && (e.key === SHARED_HOUSES_KEY || e.key === SHARED_PAYMENTS_KEY)) {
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
