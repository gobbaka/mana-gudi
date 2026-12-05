const API_BASE =
  window.location.protocol === "file:" || window.location.port !== "8080"
    ? "http://127.0.0.1:8080"
    : "";

// Configurable 4-digit Organizer PIN (Role 1)
const ORGANIZER_PIN = "1346";
const ORGANIZER_UNLOCK_KEY = "mana_gudi_role1_unlocked";
const SHARED_HOUSES_KEY = "mana_gudi_shared_houses";
const SHARED_PAYMENTS_KEY = "mana_gudi_local_payments";
const UPI_CONFIG_KEY = "mana_gudi_upi_config";
const SHARED_DIALER_KEY = "mana_gudi_shared_dialer";
const GALLERY_STORAGE_KEY = "mana_gudi_gallery";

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
    tabContributions: "చందాలు & SMS",
    tabEvents: "ఈవెంట్స్",
    tabQr: "QR & గ్యాలరీ",
    tabDevotees: "భక్తులు",
    galleryTitle: "🖼️ Temple Gallery Photos (ఆలయ ఫోటోలు)",
    galleryFileLabel: "Upload Temple Photo",
    galleryCaptionLabel: "Caption (Optional)",
    addPhotoBtn: "+ Add Photo to Gallery",
    devoteeDirTitle: "👥 Registered Devotees & Houses Directory",
    totalBalanceLabel: "Live Temple Balance (Bank + Cash)",
    housesPaidLabel: "Paid Houses",
    housesPendingLabel: "Pending Houses",
    r1RecordCashTitle: "💵 Record Offline Cash Payment",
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
    r1PostEventTitle: "🪔 Post Pooja / Bhajan Schedule",
    eventTitleLabel: "Event Title (English)",
    eventTitleTeLabel: "Event Title (Telugu - Optional)",
    eventTypeLabel: "Type",
    eventDateLabel: "Date",
    eventTimeLabel: "Time",
    eventLocLabel: "Location",
    eventDescLabel: "Details",
    postEventBtn: "Post Schedule",
    r1PassBillTitle: "🧾 Pass Expense Bill to Accounts",
    whereItWentLabel: "Where it went (Vendor / Item)",
    amountLabel: "How much (₹)",
    whyLabel: "Why (Purpose)",
    billPhotoUploadLabel: "Upload Bill Photo (Optional)",
    billUrlLabel: "Or Bill Photo URL",
    passBillBtn: "Submit Bill",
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
    tabContributions: "చందాలు & SMS",
    tabEvents: "ఈవెంట్స్",
    tabQr: "QR & గ్యాలరీ",
    tabDevotees: "భక్తులు",
    galleryTitle: "🖼️ ఆలయ ఫోటోలు (Temple Gallery)",
    galleryFileLabel: "ఆలయ ఫోటో అప్‌లోడ్",
    galleryCaptionLabel: "వివరణ (ఐచ్ఛికం)",
    addPhotoBtn: "+ గ్యాలరీకి ఫోటో జోడించండి",
    devoteeDirTitle: "👥 నమోదైన భక్తులు & ఇళ్ల జాబితా",
    totalBalanceLabel: "ప్రస్తుత ఆలయ నిల్వ (బ్యాంక్ + నగదు)",
    housesPaidLabel: "చెల్లించిన ఇళ్లు",
    housesPendingLabel: "బాకీ ఉన్న ఇళ్లు",
    r1RecordCashTitle: "💵 ఆఫ్‌లైన్ నగదు చెల్లింపు నమోదు",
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
    r1PostEventTitle: "🪔 పూజ / భజన కార్యక్రమం ప్రకటించండి",
    eventTitleLabel: "కార్యక్రమం పేరు (ఇంగ్లీష్)",
    eventTitleTeLabel: "కార్యక్రమం పేరు (తెలుగు)",
    eventTypeLabel: "రకం",
    eventDateLabel: "తేదీ",
    eventTimeLabel: "సమయం",
    eventLocLabel: "ప్రదేశం",
    eventDescLabel: "వివరాలు",
    postEventBtn: "కార్యక్రమం పోస్ట్ చేయండి",
    r1PassBillTitle: "🧾 ఖర్చు బిల్లు అకౌంట్స్‌కు పంపండి",
    whereItWentLabel: "ఎక్కడికి వెళ్ళింది (షాపు / వస్తువు)",
    amountLabel: "ఎంత మొత్తం (₹)",
    whyLabel: "ఎందుకు (కారణం)",
    billPhotoUploadLabel: "బిల్లు ఫోటో అప్‌లోడ్",
    billUrlLabel: "లేదా బిల్లు ఫోటో URL",
    passBillBtn: "బిల్లు పంపండి",
  },
};

const state = {
  lang: "en",
  activeTab: "contributions",
  unlocked: sessionStorage.getItem(ORGANIZER_UNLOCK_KEY) === "1",
  houses: [],
  filterStatus: "all",
  searchQuery: "",
  devoteeSearchQuery: "",
  dashboard: null,
  payments: [],
  events: [],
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
  renderPayments();
  renderAutoDialerQueue();
  renderEventsSmsList();
  renderNewEventSmsBanner();
  renderDevoteesDirectory();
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
    const [dash, housesRes, payRes, dialerRes, upiCfg, evRes] = await Promise.all([
      apiFetch("/api/dashboard?role=role1"),
      apiFetch("/api/houses"),
      apiFetch("/api/payments?limit=50"),
      apiFetch("/api/auto-dialer/status"),
      apiFetch("/api/upi-config").catch(() => null),
      apiFetch("/api/events").catch(() => ({ events: [] })),
    ]);
    state.dashboard = dash;
    state.houses = housesRes.houses || [];
    state.payments = payRes.payments || [];
    state.dialerStatus = dialerRes || null;
    state.events = (evRes && evRes.events) || [];

    localStorage.setItem(SHARED_HOUSES_KEY, JSON.stringify(state.houses));
    localStorage.setItem(SHARED_PAYMENTS_KEY, JSON.stringify(state.payments));
    if (state.dialerStatus) localStorage.setItem(SHARED_DIALER_KEY, JSON.stringify(state.dialerStatus));
    if (upiCfg) {
      localStorage.setItem(UPI_CONFIG_KEY, JSON.stringify(upiCfg));
      renderUpiConfigAdmin(upiCfg);
    }
  } catch (err) {
    // Shared localStorage fallback
    state.houses = JSON.parse(localStorage.getItem(SHARED_HOUSES_KEY) || "[]");
    state.payments = JSON.parse(localStorage.getItem(SHARED_PAYMENTS_KEY) || "[]");
    state.dialerStatus = JSON.parse(localStorage.getItem(SHARED_DIALER_KEY) || "null");
    const cachedUpi = JSON.parse(localStorage.getItem(UPI_CONFIG_KEY) || "null");
    if (cachedUpi) renderUpiConfigAdmin(cachedUpi);
    showToast(`Offline fallback: ${err.message}`);
  }

  renderDashboard();
  populateRole1HouseSelect();
  renderHouses();
  renderAutoDialerQueue();
  renderPayments();
  renderEventsSmsList();
  renderNewEventSmsBanner();
  renderDevoteesDirectory();
  renderGallery();
}

function renderUpiConfigAdmin(cfg) {
  if (!cfg) return;
  if ($("r1UpiIdInput")) $("r1UpiIdInput").value = cfg.upi_id || "8179775841@ybl";
  if ($("r1PayeeNameInput")) $("r1PayeeNameInput").value = cfg.payee_name || "GOBBAKA PRADEEP";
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
  $("totalBalance").textContent = formatINR(d.total_collected !== undefined ? d.total_collected : d.total_balance);
  if ($("totalHousesCount")) {
    $("totalHousesCount").textContent = d.total_houses || state.houses.length || 100;
  }
  $("housesPendingCount").textContent = d.houses_pending || 0;
}

function populateRole1HouseSelect() {
  const r1Sel = $("r1HouseSelect");
  const prevR1 = r1Sel.value;
  r1Sel.innerHTML = state.houses
    .map((h) => {
      const name = state.lang === "te" ? h.resident_name_te || h.resident_name : h.resident_name;
      return `<option value="${h.house_number}">${h.house_code} — ${name} (${h.status.toUpperCase()})</option>`;
    })
    .join("");
  if (prevR1) r1Sel.value = prevR1;
  syncRole1HouseEditor();
}

function syncRole1HouseEditor() {
  const num = Number($("r1HouseSelect").value || 1);
  const house = state.houses.find((h) => h.house_number === num);
  if (!house) return;
  $("r1EditName").value = house.resident_name || "";
  $("r1EditPhone").value = house.phone || "";
}

function getStatusLabel(status) {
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

function chunkArray(arr, size = 20) {
  const batches = [];
  for (let i = 0; i < arr.length; i += size) {
    batches.push(arr.slice(i, i + size));
  }
  return batches;
}

function buildBatchSmsHref(phones, bodyText) {
  return `sms:${phones.join(",")}?body=${encodeURIComponent(bodyText)}`;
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
          <span class="h-status">${getStatusLabel(h.status)}</span>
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

function renderPayments() {
  const el = $("r1PaymentsList");
  el.innerHTML = !state.payments.length
    ? `<p style="color:var(--muted);margin:0;">${
        state.lang === "te" ? "ఇంకా విరాళాలు నమోదు కాలేదు." : "No contributions recorded yet."
      }</p>`
    : state.payments
        .map((p) => {
          const name = state.lang === "te" ? p.resident_name_te || p.resident_name : p.resident_name;
          return `
            <div class="list-card">
              <div class="list-card-top">
                <div>
                  <strong>${p.house_code} — ${name}</strong>
                  <div style="font-size:0.86rem;color:var(--muted);">${(p.payment_mode || "cash").toUpperCase()} • ${p.notes || ""}</div>
                  <div style="font-size:0.82rem;color:var(--primary-dark);font-weight:700;margin-top:2px;">🕒 ${formatDateTime(p.created_at)}</div>
                </div>
                <span class="amount-tag">+${formatINR(p.amount)}</span>
              </div>
            </div>
          `;
        })
        .join("");
}

const PRIORITY_SMS_TARGETS = ["9381431855", "9963374181"];

function renderSendAllPendingControls() {
  const container = $("smsSendAllContainer");
  if (!container) return;

  const bodyText = buildGeneralReminderBody();
  const priorityPhones = extractUniqueIndianPhones(PRIORITY_SMS_TARGETS, (p) => p);
  const priorityCombinedHref = buildBatchSmsHref(priorityPhones, bodyText);
  const priorityCombinedLabel =
    state.lang === "te"
      ? `నేరుగా SMS (${priorityPhones.join(", ")})`
      : `Send SMS (${priorityPhones.join(", ")})`;

  const priorityHtml = `
    <div style="background:var(--surface-alt);border:1px solid var(--border);border-radius:12px;padding:10px;margin-bottom:10px;">
      <div style="font-size:0.82rem;font-weight:700;color:var(--primary-dark);margin-bottom:6px;">
        ${state.lang === "te" ? "త్వరిత SMS (Direct Native SMS)" : "Quick Direct Native SMS"}
      </div>
      <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
        <a href="${priorityCombinedHref}" class="btn btn-primary btn-sm" style="text-decoration:none;">💬 ${priorityCombinedLabel}</a>
        ${priorityPhones
          .map(
            (ph) =>
              `<a href="${buildBatchSmsHref([ph], bodyText)}" class="btn btn-soft btn-sm" style="text-decoration:none;">💬 ${ph}</a>`
          )
          .join("")}
      </div>
    </div>
  `;

  const pendingHouses = state.houses.filter((h) => h.status !== "paid" && h.status !== "advance");
  const pendingPhones = extractUniqueIndianPhones(pendingHouses, (h) => h.phone);

  if (!pendingPhones.length) {
    container.innerHTML = `
      ${priorityHtml}
      <div style="font-size:0.86rem;color:var(--paid-text);font-weight:700;">✓ ${
        state.lang === "te" ? "పెండింగ్ ఇళ్ల ఫోన్ నంబర్లు లేవు." : "No pending houses with valid 10-digit numbers."
      }</div>
    `;
    return;
  }

  const batches = chunkArray(pendingPhones, 20);
  const sendAllLabel =
    state.lang === "te"
      ? `అందరికీ SMS పంపు (${pendingPhones.length})`
      : `Send All Pending SMS (${pendingPhones.length})`;

  const batchLinksHtml =
    batches.length === 1
      ? `<a href="${buildBatchSmsHref(batches[0], bodyText)}" class="btn btn-accent btn-sm" style="text-decoration:none;flex:1;min-width:200px;">💬 ${sendAllLabel}</a>`
      : batches
          .map((batch, idx) => {
            const start = idx * 20 + 1;
            const end = start + batch.length - 1;
            const label =
              state.lang === "te"
                ? `బ్యాచ్ ${idx + 1} (${start}–${end})`
                : `Send Batch ${idx + 1} (${start}–${end})`;
            return `<a href="${buildBatchSmsHref(batch, bodyText)}" class="btn btn-accent btn-sm" style="text-decoration:none;">💬 ${label}</a>`;
          })
          .join("");

  container.innerHTML = `
    ${priorityHtml}
    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center;">
      ${batchLinksHtml}
    </div>
  `;
}

function renderAutoDialerQueue() {
  renderSendAllPendingControls();
  const ds = state.dialerStatus;
  if (!ds) return;
  $("dialerTestReceiver").textContent = ds.test_receiver_phone || "+919381431855";
  const counts = ds.counts || {};
  $("dialerQueuedCount").textContent = `${(counts.queued || 0) + (counts.calling || 0)}`;

  const tbody = $("smsQueueBody");
  const rows = ds.queue || [];
  if (!rows.length) {
    tbody.innerHTML = `<tr><td colspan="3" style="padding:10px 4px;color:var(--muted);">SMS list is empty. Click "Load Pending SMS List" to show pending houses (starting with H-001 → +919381431855).</td></tr>`;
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
            <a href="${smsHref}" class="btn btn-primary btn-sm" style="min-height:32px;padding:4px 10px;font-size:0.8rem;text-decoration:none;">💬 ${sendSmsLabel}</a>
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
  const combinedRecipients = extractUniqueIndianPhones(
    [...PRIORITY_SMS_TARGETS.map((p) => ({ phone: p })), ...devoteesWithPhone],
    (item) => item.phone
  );

  const title = state.lang === "te" ? ev.title_te || ev.title : ev.title;
  const evBody = buildEventSmsBody(ev);
  const batches = chunkArray(combinedRecipients, 20);
  const heading =
    state.lang === "te"
      ? "🎉 కొత్త కార్యక్రమం ప్రకటించబడింది — నేరుగా SMS పంపండి"
      : "🎉 New Event Published — Send Direct SMS";
  const sendAllEvLabel =
    state.lang === "te"
      ? `అందరికీ ఈవెంట్ SMS (${combinedRecipients.length})`
      : `Send Event SMS to All (${combinedRecipients.length})`;

  const batchButtons = batches.length === 1
    ? `<a href="${buildBatchSmsHref(batches[0], evBody)}" class="btn btn-primary btn-sm" style="text-decoration:none;">📲 ${sendAllEvLabel}</a>`
    : batches
        .map((batch, bIdx) => {
          const start = bIdx * 20 + 1;
          const end = start + batch.length - 1;
          const bLabel =
            state.lang === "te"
              ? `ఈవెంట్ SMS బ్యాచ్ ${bIdx + 1} (${start}–${end})`
              : `Event Batch ${bIdx + 1} (${start}–${end})`;
          return `<a href="${buildBatchSmsHref(batch, evBody)}" class="btn btn-primary btn-sm" style="text-decoration:none;">📲 ${bLabel}</a>`;
        })
        .join("");

  const priorityPhones = extractUniqueIndianPhones(PRIORITY_SMS_TARGETS, (p) => p);
  const priorityIndividualLinks = priorityPhones
    .map(
      (ph) =>
        `<a href="${buildBatchSmsHref([ph], evBody)}" class="btn btn-soft btn-sm" style="text-decoration:none;">💬 ${ph}</a>`
    )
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
      ${priorityIndividualLinks}
    </div>
  `;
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
      const src = item.url.startsWith("/uploads/") ? `${API_BASE}${item.url}` : item.url;
      return `
        <div class="gallery-item">
          <img src="${src}" alt="${item.caption || "Temple Photo"}" />
          <div style="padding:6px;display:flex;justify-content:space-between;align-items:center;gap:4px;">
            <small style="font-size:0.75rem;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${item.caption || "Mana Gudi"}</small>
            <button type="button" class="btn btn-outline btn-sm gallery-del-btn" data-idx="${idx}" style="min-height:26px;padding:2px 6px;font-size:0.72rem;">✕</button>
          </div>
        </div>
      `;
    })
    .join("");

  grid.querySelectorAll(".gallery-del-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      state.gallery.splice(Number(btn.dataset.idx), 1);
      localStorage.setItem(GALLERY_STORAGE_KEY, JSON.stringify(state.gallery));
      renderGallery();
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
  el.innerHTML = state.events
    .map((ev) => {
      const title = state.lang === "te" ? ev.title_te || ev.title : ev.title;
      const desc = state.lang === "te" ? ev.description_te || ev.description : ev.description;
      return `
        <div class="list-card">
          <span class="badge badge-advance" style="margin-bottom:4px;">${(ev.event_type || "pooja").toUpperCase()}</span>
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
    if ($("pinInput").value.trim() !== ORGANIZER_PIN) {
      $("pinError").textContent = state.lang === "te" ? "తప్పు PIN! మళ్ళీ ప్రయత్నించండి." : "Incorrect PIN. Try again.";
      $("pinError").classList.remove("hidden");
      return;
    }
    $("pinError").classList.add("hidden");
    $("pinInput").value = "";
    state.unlocked = true;
    sessionStorage.setItem(ORGANIZER_UNLOCK_KEY, "1");
    updateGateUI();
    await loadAllData();
  });

  $("lockAdminBtn").addEventListener("click", () => {
    state.unlocked = false;
    sessionStorage.removeItem(ORGANIZER_UNLOCK_KEY);
    updateGateUI();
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
    const amount = validateAmountMin50(amtInput, amtErr);
    if (amount === null) return;
    try {
      await apiFetch("/api/payments", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          house_number: Number($("r1HouseSelect").value),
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
      showToast(state.lang === "te" ? "SMS క్యూ ప్రారంభమైంది!" : "SMS Queue started!");
    } catch (err) {
      showToast(err.message);
    }
  });
  $("stopSmsQueueBtn").addEventListener("click", async () => {
    try {
      state.dialerStatus = await apiFetch("/api/auto-dialer/stop", { method: "POST" });
      renderAutoDialerQueue();
      showToast(state.lang === "te" ? "SMS క్యూ ఆపబడింది" : "SMS Queue stopped");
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
    try {
      let billUrl = $("pBillUrl").value.trim();
      const uploaded = await uploadOptionalBill($("pBillFile"));
      if (uploaded) billUrl = uploaded;
      await apiFetch("/api/expenses", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          where_it_went: $("pBillWhere").value,
          amount: Number($("pBillAmount").value),
          why: $("pBillWhy").value,
          source: "cash",
          bill_url: billUrl,
          status: "pending_review",
          submitted_by: "Temple Organizer",
        }),
      });
      e.target.reset();
      showToast(state.lang === "te" ? "బిల్లు అకౌంట్స్‌కు పంపబడింది!" : "Bill passed to Accounts!");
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
    } catch (_) {
      // Offline fallback using DataURL if file selected
      const prev = JSON.parse(localStorage.getItem(UPI_CONFIG_KEY) || "{}");
      const fallbackCfg = {
        upi_id: upiId,
        payee_name: payeeName,
        qr_url: $("r1QrPreviewImg").src || prev.qr_url || "",
      };
      localStorage.setItem(UPI_CONFIG_KEY, JSON.stringify(fallbackCfg));
      renderUpiConfigAdmin(fallbackCfg);
      showToast("Saved UPI & QR locally (offline mode)");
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
        state.gallery.unshift({ url, caption, created_at: new Date().toISOString() });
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
});
