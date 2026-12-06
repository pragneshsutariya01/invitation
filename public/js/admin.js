/**
 * SuSoft Admin Panel Script
 * Full Wedding CRUD, Multi-event manager, Family manager, QR generation, Preview, and Export
 */

let currentEditingWedding = null;
let familyItemsState = [];
let eventItemsState = [];

document.addEventListener("DOMContentLoaded", async () => {
  setupEventListeners();
  initGeminiKeyUi();
  renderDashboard();
  if (window.weddingDB) {
    await window.weddingDB.ready;
    const syncRes = await window.weddingDB.syncFromCloud();
    updateCloudStatusBanner(syncRes && syncRes.cloudConnected);
    renderDashboard();
  }
});

function updateCloudStatusBanner(isConnected) {
  const banner = document.getElementById("cloudStatusBanner");
  if (!banner) return;
  banner.style.display = "block";
  if (isConnected) {
    banner.style.background = "#ecfdf5";
    banner.style.border = "1px solid #6ee7b7";
    banner.style.color = "#065f46";
    banner.innerHTML = `<strong>☁️ ક્લાઉડ ડેટાબેઝ ચાલુ છે:</strong> તમે અહીંથી બનાવેલી દરેક નવી કંકોત્રી બધાના મોબાઈલ અને કોઈપણ બ્રાઉઝરમાં લાઈવ ખુલશે!`;
  } else {
    banner.style.background = "#fffbeb";
    banner.style.border = "1px solid #fcd34d";
    banner.style.color = "#92400e";
    banner.innerHTML = `
      <strong>⚠️ ક્લાઉડ ડેટાબેઝ (Cloudflare D1) જોડવાનું બાકી છે:</strong> હાલમાં નવી બનાવેલી કંકોત્રી ફક્ત તમારા આ જ ફોન/PC માં દેખાશે. બીજાના ફોનમાં લિંક ખોલવા માટે Cloudflare માં માત્ર ૧ વખત આ સેટિંગ કરો:
      <br>૧. Cloudflare Dashboard ➔ <strong>Storage &amp; Databases ➔ D1 SQL Database ➔ Create</strong> (નામ: <code>invitation-db</code>).
      <br>૨. <strong>Workers &amp; Pages ➔ invitation ➔ Settings ➔ Bindings ➔ Add ➔ D1 database</strong> માં Variable name: <code>DB</code> લખીને Save કરો અને ૧ વખત Redeploy કરો.
    `;
  }
}

function renderDashboard() {
  const weddings = window.weddingDB.getAll();

  // Metrics
  const totalCount = weddings.length;
  const publishedCount = weddings.filter(w => w.status === "published").length;
  const draftCount = weddings.filter(w => w.status === "draft").length;
  const archivedCount = weddings.filter(w => w.status === "archived").length;

  document.getElementById("metricTotal").innerText = totalCount;
  document.getElementById("metricPublished").innerText = publishedCount;
  document.getElementById("metricDraft").innerText = draftCount;
  document.getElementById("metricArchived").innerText = archivedCount;

  // Render Wedding List
  const listEl = document.getElementById("weddingsList");
  if (!listEl) return;

  if (weddings.length === 0) {
    listEl.innerHTML = `
      <div style="text-align: center; padding: 40px; background: #fff; border-radius: 12px; border: 1px dashed #cbd5e1;">
        <div style="font-size: 2.5rem; margin-bottom: 12px;">🪔</div>
        <h3 style="font-size: 1.15rem; color: #334155; margin-bottom: 8px;">હજુ સુધી કોઈ કંકોત્રી બનાવવામાં આવી નથી</h3>
        <p style="color: #64748b; margin-bottom: 16px;">નવી કંકોત્રી બનાવવા માટે "નવું લગ્ન ઉમેરો" બટન દબાવો.</p>
        <button class="btn btn-primary" onclick="openCreateModal()">+ નવી કંકોત્રી બનાવો</button>
      </div>
    `;
    return;
  }

  listEl.innerHTML = weddings.map(w => {
    const isBrideSide = w.invitationSide === "bride";
    const defaultThumb = isBrideSide 
      ? (w.couplePhoto || w.bridePhoto || w.groomPhoto || "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=200&q=80")
      : (w.couplePhoto || w.groomPhoto || w.bridePhoto || "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=200&q=80");
    
    // Always display clean, correct title
    let cardTitle = (w.title || "").trim();
    if (!cardTitle || cardTitle.includes("વરરાજા અને ચિ. ભગવતીબેન") || cardTitle.includes("વરરાજા")) {
      if (isBrideSide) {
        cardTitle = `${w.brideName || "ચિ. અંકિતા"} અને ${w.groomName || "ચિ. કૌશિક"} ના શુભ લગ્ન`;
      } else {
        cardTitle = `${w.groomName || "ચિ. કૌશિક"} અને ${w.brideName || "ચિ. અંકિતા"} ના શુભ લગ્ન`;
      }
    }

    const statusBadgeClass = w.status === "published" ? "badge-published" : (w.status === "draft" ? "badge-draft" : "badge-archived");
    const statusTextGuj = w.status === "published" ? "પ્રસિદ્ધ (Live)" : (w.status === "draft" ? "મુસદ્દો (Draft)" : "આર્કાઇવ (Archived)");
    const publicUrl = `${window.location.origin}/index.html?w=${w.slug}`;

    return `
      <div class="wedding-item-card">
        <div class="wedding-item-details">
          <img src="${defaultThumb}" class="wedding-thumb" alt="Couple" />
          <div class="wedding-info-text">
            <h3>${escapeHtml(cardTitle)}</h3>
            <div class="meta">
              <span class="badge ${statusBadgeClass}">${statusTextGuj}</span>
              <span><strong>પક્ષ:</strong> ${isBrideSide ? "કન્યાપક્ષ" : "વરપક્ષ"}</span>
              <span><strong>URL:</strong> /wedding/${escapeHtml(w.slug)}</span>
              <span><strong>થીમ:</strong> ${getThemeNameGuj(w.theme)}</span>
              <span style="color: #0284c7; font-weight: 700; cursor: pointer;" onclick="openViewersModal('${w.id}')" title="કોણે ખોલી તે જુઓ">
                👁️ ${w.views || 0} વખત ઓપન થઈ
              </span>
            </div>
          </div>
        </div>

        <div class="wedding-actions-group">
          <a href="${publicUrl}" target="_blank" class="btn btn-secondary btn-sm" title="કંકોત્રી જુઓ">
            👁️ જુઓ
          </a>
          <button class="btn btn-secondary btn-sm" onclick="openViewersModal('${w.id}')" title="વ્યુઅર ટ્રેકિંગ">
            📊 વ્યુઅર્સ (${w.views || 0})
          </button>
          <button class="btn btn-secondary btn-sm" onclick="openQrModal('${w.id}')" title="QR કોડ મેળવો">
            📱 QR કોડ
          </button>
          <button class="btn btn-secondary btn-sm" onclick="copyInvitationLink('${w.slug}')" title="લિંક કોપી કરો">
            🔗 લિંક કોપી
          </button>
          <button class="btn btn-secondary btn-sm" onclick="shareWhatsApp('${w.id}')" title="WhatsApp શેર">
            💬 WhatsApp
          </button>
          <button class="btn btn-primary btn-sm" onclick="openEditModal('${w.id}')" title="વિગતો સુધારો">
            ✏️ સુધારો
          </button>
          <button class="btn btn-secondary btn-sm" onclick="togglePublish('${w.id}')" title="Status બદલો">
            ${w.status === "published" ? "અપ્રસિદ્ધ કરો" : "પ્રસિદ્ધ કરો"}
          </button>
          <button class="btn btn-danger btn-sm" onclick="deleteWedding('${w.id}')" title="કાઢી નાખો">
            🗑️
          </button>
        </div>
      </div>
    `;
  }).join("");
}

function getThemeNameGuj(themeKey) {
  const map = {
    "theme-maroon": "પરંપરાગત મરૂન",
    "theme-royal-red": "રોયલ લાલ",
    "theme-pink": "ફ્લોરલ પિંક",
    "theme-ivory": "આઇવરી & ગોલ્ડ",
    "theme-green": "રાજવી લીલો",
    "theme-minimal": "આધુનિક મિનિમલ",
    "theme-gujarati": "ગુજરાતી ટ્રેડિશનલ",
    "theme-dark": "પ્રીમિયમ ડાર્ક"
  };
  return map[themeKey] || "મરૂન & ગોલ્ડ";
}

function setupEventListeners() {
  // Setup live update of title when side changes
  const sideSelect = document.getElementById("inputInvitationSide");
  if (sideSelect) {
    sideSelect.addEventListener("change", () => {
      const g = (document.getElementById("inputGroomName").value || "વરરાજા").trim();
      const b = (document.getElementById("inputBrideName").value || "કન્યા").trim();
      if (sideSelect.value === "bride") {
        document.getElementById("inputTitle").value = `${b} અને ${g} ના શુભ લગ્ન`;
      } else {
        document.getElementById("inputTitle").value = `${g} અને ${b} ના શુભ લગ્ન`;
      }
    });
  }
  const tabs = document.querySelectorAll(".tab-btn");
  tabs.forEach(tab => {
    tab.addEventListener("click", () => {
      tabs.forEach(t => t.classList.remove("active"));
      document.querySelectorAll(".tab-content").forEach(c => c.classList.remove("active"));
      
      tab.classList.add("active");
      const targetId = tab.getAttribute("data-tab");
      const targetContent = document.getElementById(targetId);
      if (targetContent) targetContent.classList.add("active");
    });
  });

  // Photo URL live preview
  setupImagePreviewInput("inputGroomPhoto", "previewGroomPhoto");
  setupImagePreviewInput("inputBridePhoto", "previewBridePhoto");
  setupImagePreviewInput("inputCouplePhoto", "previewCouplePhoto");
}

function setupImagePreviewInput(inputId, previewImgId) {
  const input = document.getElementById(inputId);
  const preview = document.getElementById(previewImgId);
  if (input && preview) {
    input.addEventListener("input", () => {
      if (input.value.trim()) {
        preview.src = input.value.trim();
        preview.style.display = "block";
      } else {
        preview.style.display = "none";
      }
    });
  }
}

function switchAdminTab(targetId) {
  const tabs = document.querySelectorAll(".tab-btn");
  tabs.forEach(t => {
    t.classList.toggle("active", t.getAttribute("data-tab") === targetId);
  });
  document.querySelectorAll(".tab-content").forEach(c => {
    c.classList.toggle("active", c.id === targetId);
  });
}

// Modal Handlers
function openCreateModal() {
  currentEditingWedding = null;
  lastExtractedRawText = "";
  const ocrTa = document.getElementById("ocrExtractedText");
  if (ocrTa) ocrTa.value = "";
  const ocrMsg = document.getElementById("ocrStatusMsg");
  if (ocrMsg) { ocrMsg.style.display = "none"; ocrMsg.innerHTML = ""; }
  document.getElementById("modalTitle").innerText = "નવી કંકોત્રી બનાવો";
  document.getElementById("weddingForm").reset();
  switchAdminTab("tabBasic");

  familyItemsState = [
    { id: "f1", category: "સ્નેહાધીન", village: "", namesText: "" }
  ];
  eventItemsState = [
    { id: "e1", name: "શુભ લગ્ન & હસ્તમેળાપ", dateText: "", timeText: "", venue: "", address: "", description: "" }
  ];
  currentGalleryState = [];

  renderFamilyRepeater();
  renderEventsRepeater();
  renderGalleryAdmin();

  // Reset previews
  ["previewGroomPhoto", "previewBridePhoto", "previewCouplePhoto"].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.display = "none";
  });

  document.getElementById("weddingModal").classList.add("active");
}

function openEditModal(id) {
  const w = window.weddingDB.getById(id);
  if (!w) return;

  currentEditingWedding = w;
  lastExtractedRawText = "";
  const ocrTa = document.getElementById("ocrExtractedText");
  if (ocrTa) ocrTa.value = "";
  const ocrMsg = document.getElementById("ocrStatusMsg");
  if (ocrMsg) { ocrMsg.style.display = "none"; ocrMsg.innerHTML = ""; }
  document.getElementById("modalTitle").innerText = "કંકોત્રી સુધારો: " + (w.title || "");
  switchAdminTab("tabBasic");

  // Populate basic inputs
  document.getElementById("inputTitle").value = w.title || "";
  document.getElementById("inputSlug").value = w.slug || "";
  document.getElementById("inputTheme").value = w.theme || "theme-maroon";
  document.getElementById("inputInvitationSide").value = w.invitationSide || "groom";
  document.getElementById("inputStatus").value = w.status || "published";

  document.getElementById("inputGroomName").value = w.groomName || "";
  document.getElementById("inputGroomFullName").value = w.groomFullName || "";
  document.getElementById("inputGroomPhoto").value = w.groomPhoto || "";

  document.getElementById("inputBrideName").value = w.brideName || "";
  document.getElementById("inputBrideFullName").value = w.brideFullName || "";
  document.getElementById("inputBridePhoto").value = w.bridePhoto || "";

  document.getElementById("inputCouplePhoto").value = w.couplePhoto || "";
  document.getElementById("inputOpeningQuote").value = w.openingQuote || "";
  document.getElementById("inputMainMessage").value = w.mainMessage || "";
  document.getElementById("inputClosingMessage").value = w.closingMessage || "";

  document.getElementById("inputVenueName").value = w.venueName || "";
  document.getElementById("inputVenueAddress").value = w.venueAddress || "";
  document.getElementById("inputGoogleMapsUrl").value = w.googleMapsUrl || "";
  document.getElementById("inputWeddingDate").value = w.weddingDate || "";

  document.getElementById("inputCountdownEnabled").checked = !!w.countdownEnabled;
  document.getElementById("inputMusicEnabled").checked = !!w.musicEnabled;
  document.getElementById("inputMusicUrl").value = w.musicUrl || "";

  // Previews
  updatePreviewImg("previewGroomPhoto", w.groomPhoto);
  updatePreviewImg("previewBridePhoto", w.bridePhoto);
  updatePreviewImg("previewCouplePhoto", w.couplePhoto);

  // Lists
  familyItemsState = Array.isArray(w.familyMembers) ? JSON.parse(JSON.stringify(w.familyMembers)) : [];
  eventItemsState = Array.isArray(w.events) ? JSON.parse(JSON.stringify(w.events)) : [];
  currentGalleryState = Array.isArray(w.gallery) ? JSON.parse(JSON.stringify(w.gallery)) : [];

  renderFamilyRepeater();
  renderEventsRepeater();
  renderGalleryAdmin();

  document.getElementById("weddingModal").classList.add("active");
}

function updatePreviewImg(elId, url) {
  const el = document.getElementById(elId);
  if (el) {
    if (url) {
      el.src = url;
      el.style.display = "block";
    } else {
      el.style.display = "none";
    }
  }
}

function closeModal() {
  document.getElementById("weddingModal").classList.remove("active");
}

// Predefined Gujarati Family/Paksh Categories
const FAMILY_CATEGORIES = [
  { value: "વડીલોના આશીર્વાદ", label: ":: વડીલોના આશીર્વાદ ::" },
  { value: "સ્નેહાધીન", label: ":: સ્નેહાધીન ::" },
  { value: "દર્શનાભિલાષી", label: ":: દર્શનાભિલાષી ::" },
  { value: "મોસાળ પક્ષ", label: ":: મોસાળ પક્ષ ::" },
  { value: "ભાણેજ પક્ષ", label: ":: ભાણેજ પક્ષ ::" },
  { value: "નિમંત્રક", label: ":: નિમંત્રક ::" },
  { value: "શુભેચ્છક", label: ":: શુભેચ્છક ::" },
  { value: "આશીર્વાદાભિલાષી", label: ":: આશીર્વાદાભિલાષી ::" },
  { value: "સમસ્ત પરિવાર", label: ":: સમસ્ત પરિવાર ::" }
];

// Family Repeater
function addFamilyRow() {
  familyItemsState.push({
    id: "f_" + Date.now(),
    category: "સ્નેહાધીન",
    village: "",
    namesText: ""
  });
  renderFamilyRepeater();
}

function removeFamilyRow(index) {
  familyItemsState.splice(index, 1);
  renderFamilyRepeater();
}

function renderFamilyRepeater() {
  const container = document.getElementById("familyRepeater");
  if (!container) return;

  container.innerHTML = familyItemsState.map((f, i) => {
    const selectedCategory = f.category || f.relation || "સ્નેહાધીન";
    const currentNames = f.namesText || f.names || "";
    const currentVillage = f.village || "";

    const optionsHtml = FAMILY_CATEGORIES.map(cat => 
      `<option value="${cat.value}" ${selectedCategory === cat.value ? "selected" : ""}>${cat.label}</option>`
    ).join("");

    return `
      <div class="repeater-card" style="border: 2px solid #e2e8f0; border-radius: 10px; margin-bottom: 16px; background: #fff;">
        <button type="button" class="repeater-del-btn" onclick="removeFamilyRow(${i})">કાઢી નાખો ✕</button>
        
        <div class="form-row">
          <div class="form-group" style="flex: 1.5;">
            <label style="color: var(--admin-primary); font-weight: 700;">પક્ષ / કેટેગરી પસંદ કરો (Category Combo)</label>
            <select onchange="familyItemsState[${i}].category = this.value; renderFamilyRepeater();" style="font-weight: 700; font-size: 1rem; color: #800020;">
              ${optionsHtml}
              <option value="custom" ${!FAMILY_CATEGORIES.some(c => c.value === selectedCategory) ? "selected" : ""}>અન્ય / કસ્ટમ નામ લખો...</option>
            </select>
          </div>
          
          <div class="form-group" style="flex: 1;">
            <label>ગામ / શહેર (વૈકલ્પિક જેમકે: મણાર / વિસનગર)</label>
            <input type="text" value="${escapeHtml(currentVillage)}" oninput="familyItemsState[${i}].village = this.value" onblur="suggestFieldGuj(this)" placeholder="દા.ત. (મણાર)">
          </div>
        </div>

        ${!FAMILY_CATEGORIES.some(c => c.value === selectedCategory) ? `
          <div class="form-group">
            <label>કસ્ટમ પક્ષનું નામ લખો</label>
            <input type="text" value="${escapeHtml(selectedCategory)}" oninput="familyItemsState[${i}].category = this.value" onblur="suggestFieldGuj(this)" placeholder="દા.ત. માતૃશ્રી પક્ષ">
          </div>
        ` : ''}

        <div class="form-group">
          <label style="display: flex; justify-content: space-between;">
            <span>સભ્યોનાં નામ (દર લીટીએ એક નામ અથવા અલ્પવિરામ સાથે ૧૦-૨૦ નામો)</span>
            <span style="font-size: 0.8rem; color: #0284c7; cursor: pointer;" onclick="formatGujaratiNames(${i})">✨ શ્રી / સ્વ. સાથે ફોર્મેટ કરો</span>
          </label>
          <textarea rows="5" oninput="familyItemsState[${i}].namesText = this.value; familyItemsState[${i}].names = this.value;" onblur="suggestNamesGuj(${i}, this)" placeholder="દા.ત.&#10;શ્રી લલ્લુભાઈ ધરમશીભાઈ ઇટાલીયા&#10;શ્રી ભરતભાઈ ધરમશીભાઈ ઇટાલીયા&#10;શ્રી ઘનસુખભાઈ ધરમશીભાઈ ઇટાલીયા" style="line-height: 1.6; font-size: 0.95rem;">${escapeHtml(currentNames)}</textarea>
          <div class="help-text">💡 તમે એક સાથે ૧૦ થી ૨૦ નામો એન્ટર દબાવીને નવી લાઈનમાં લખી શકો છો. કંકોત્રીમાં સુંદર બે કોલમમાં પ્રદર્શિત થશે.</div>
        </div>
      </div>
    `;
  }).join("");
}

function formatGujaratiNames(index) {
  const current = familyItemsState[index].namesText || familyItemsState[index].names || "";
  if (!current.trim()) return;

  const lines = current.split(/\n|,/).map(l => l.trim()).filter(Boolean);
  const formatted = lines.map(line => {
    if (line.startsWith("શ્રી") || line.startsWith("સ્વ.") || line.startsWith("ચિ.") || line.startsWith("અ.સૌ.")) {
      return line;
    }
    return "શ્રી " + line;
  }).join("\n");

  familyItemsState[index].namesText = formatted;
  familyItemsState[index].names = formatted;
  renderFamilyRepeater();
}

function suggestNamesGuj(index, textareaEl) {
  const val = textareaEl.value;
  if (!val.trim() || /[\u0A80-\u0AFF]/.test(val)) return;
  const converted = translateEnglishToGuj(val);
  if (converted && converted !== val) {
    if (confirm(`💡 નામોનું ગુજરાતી સુઝાવ:\n"${converted}" રાખવું છે?`)) {
      textareaEl.value = converted;
      familyItemsState[index].namesText = converted;
      familyItemsState[index].names = converted;
    }
  }
}

// Events Repeater with Date/Time Picker & Gujarati Auto-convert
function addEventRow() {
  eventItemsState.push({
    id: "e_" + Date.now(),
    name: "",
    dateText: "",
    timeText: "",
    venue: "",
    address: "",
    description: ""
  });
  renderEventsRepeater();
}

function removeEventRow(index) {
  eventItemsState.splice(index, 1);
  renderEventsRepeater();
}

function renderEventsRepeater() {
  const container = document.getElementById("eventsRepeater");
  if (!container) return;

  container.innerHTML = eventItemsState.map((ev, i) => `
    <div class="repeater-card">
      <button type="button" class="repeater-del-btn" onclick="removeEventRow(${i})">કાઢી નાખો ✕</button>
      <div class="form-row">
        <div class="form-group">
          <label>પ્રસંગનું નામ (જેમકે: મહેંદી, હલદી, રાસ ગરબા, લગ્ન)</label>
          <input type="text" value="${escapeHtml(ev.name)}" oninput="eventItemsState[${i}].name = this.value" onblur="suggestEventGuj(${i}, this.value)" placeholder="દા.ત. Shree Ganesh Sthapana / Lagna">
        </div>
        <div class="form-group">
          <label>તારીખ પસંદ કરો (Date Picker 📅)</label>
          <input type="date" onchange="handleEventDatePicker(${i}, this.value)">
          <input type="text" style="margin-top: 6px; font-weight: 600; color: #800020;" value="${escapeHtml(ev.dateText)}" oninput="eventItemsState[${i}].dateText = this.value" placeholder="ગુજરાતી તારીખ લખાણ...">
        </div>
      </div>
      <div class="form-row">
        <div class="form-group">
          <label>સમય પસંદ કરો (Time Picker ⏰)</label>
          <input type="time" onchange="handleEventTimePicker(${i}, this.value)">
          <input type="text" style="margin-top: 6px; font-weight: 600; color: #800020;" value="${escapeHtml(ev.timeText)}" oninput="eventItemsState[${i}].timeText = this.value" placeholder="ગુજરાતી સમય લખાણ...">
        </div>
        <div class="form-group">
          <label>સ્થળનું નામ</label>
          <input type="text" value="${escapeHtml(ev.venue)}" oninput="eventItemsState[${i}].venue = this.value" onblur="suggestFieldGuj(this)" placeholder="દા.ત. શિવમ પાર્ટી પ્લોટ">
        </div>
      </div>
      <div class="form-group">
        <label>સરનામું / વિશેષ નોંધ</label>
        <input type="text" value="${escapeHtml(ev.description || ev.address)}" oninput="eventItemsState[${i}].description = this.value" onblur="suggestFieldGuj(this)" placeholder="વિશેષ નોંધ અથવા સરનામું">
      </div>
    </div>
  `).join("");
}

function handleEventDatePicker(index, dateStr) {
  if (!dateStr) return;
  const d = new Date(dateStr);
  const days = ["રવિવાર", "સોમવાર", "મંગળવાર", "બુધવાર", "ગુરુવાર", "શુક્રવાર", "શનિવાર"];
  const months = ["જાન્યુઆરી", "ફેબ્રુઆરી", "માર્ચ", "એપ્રિલ", "મે", "જૂન", "જુલાઈ", "ઓગસ્ટ", "સપ્ટેમ્બર", "ઓક્ટોબર", "નવેમ્બર", "ડિસેમ્બર"];
  
  const dayName = days[d.getDay()];
  const dayNum = toGujDigits(d.getDate());
  const monthName = months[d.getMonth()];
  const yearNum = toGujDigits(d.getFullYear());

  const gujDate = `${dayName}, ${dayNum} ${monthName} ${yearNum}`;
  eventItemsState[index].dateText = gujDate;
  renderEventsRepeater();
}

function handleEventTimePicker(index, timeStr) {
  if (!timeStr) return;
  const parts = timeStr.split(":");
  let hours = parseInt(parts[0], 10);
  const mins = parts[1];
  let period = "સવારે";
  if (hours >= 12 && hours < 16) {
    period = "બપોરે";
  } else if (hours >= 16 && hours < 20) {
    period = "સાંજે";
  } else if (hours >= 20 || hours < 4) {
    period = "રાત્રે";
  }
  
  const dispHours = hours > 12 ? hours - 12 : (hours === 0 ? 12 : hours);
  const gujTime = `${period} ${toGujDigits(dispHours)}:${toGujDigits(mins)} કલાકે`;
  eventItemsState[index].timeText = gujTime;
  renderEventsRepeater();
}

function toGujDigits(str) {
  const gujDigits = ["૦", "૧", "૨", "૩", "૪", "૫", "૬", "૭", "૮", "૯"];
  return String(str).split("").map(c => gujDigits[parseInt(c, 10)] !== undefined ? gujDigits[parseInt(c, 10)] : c).join("");
}

// Save Action
async function saveWeddingForm(e) {
  if (e && e.preventDefault) e.preventDefault();

  let title = (document.getElementById("inputTitle").value || "").trim();
  let slug = (document.getElementById("inputSlug").value || "").trim();
  let groomName = (document.getElementById("inputGroomName").value || "").trim();
  let brideName = (document.getElementById("inputBrideName").value || "").trim();

  // If empty, auto-generate fallback values so user is NEVER blocked!
  if (!groomName) groomName = "ચિ. વરરાજા";
  if (!brideName) brideName = "ચિ. કન્યા";
  if (!slug) slug = "wedding-" + Date.now().toString().slice(-4);
  if (!title) title = `${groomName} અને ${brideName} ના શુભ લગ્ન`;

  const side = document.getElementById("inputInvitationSide").value || "groom";
  const defaultTitle = side === "bride" 
    ? `${brideName} અને ${groomName} ના શુભ લગ્ન`
    : `${groomName} અને ${brideName} ના શુભ લગ્ન`;

  const payload = {
    id: currentEditingWedding ? currentEditingWedding.id : null,
    slug: slug,
    title: title || defaultTitle,
    invitationSide: side,
    status: document.getElementById("inputStatus").value,
    theme: document.getElementById("inputTheme").value,
    groomName: groomName,
    groomFullName: document.getElementById("inputGroomFullName").value.trim(),
    groomPhoto: document.getElementById("inputGroomPhoto").value.trim(),
    brideName: brideName,
    brideFullName: document.getElementById("inputBrideFullName").value.trim(),
    bridePhoto: document.getElementById("inputBridePhoto").value.trim(),
    couplePhoto: document.getElementById("inputCouplePhoto").value.trim(),
    openingQuote: document.getElementById("inputOpeningQuote").value.trim(),
    mainMessage: document.getElementById("inputMainMessage").value.trim(),
    closingMessage: document.getElementById("inputClosingMessage").value.trim(),
    venueName: document.getElementById("inputVenueName").value.trim(),
    venueAddress: document.getElementById("inputVenueAddress").value.trim(),
    googleMapsUrl: document.getElementById("inputGoogleMapsUrl").value.trim(),
    weddingDate: document.getElementById("inputWeddingDate").value,
    countdownEnabled: document.getElementById("inputCountdownEnabled").checked,
    musicEnabled: document.getElementById("inputMusicEnabled").checked,
    musicUrl: document.getElementById("inputMusicUrl").value.trim(),
    familyMembers: familyItemsState.filter(f => (f.category && f.category.trim()) || (f.relation && f.relation.trim()) || (f.namesText && f.namesText.trim()) || (f.names && f.names.trim())),
    events: eventItemsState.filter(ev => (ev.name && ev.name.trim()) || (ev.dateText && ev.dateText.trim())),
    gallery: currentGalleryState
  };

  const saveBtns = document.querySelectorAll('button[onclick*="saveWeddingForm"]');
  saveBtns.forEach(b => { b.disabled = true; b.dataset.origText = b.innerText; b.innerText = "⏳ સાચવાઈ રહ્યું છે..."; });

  try {
    const result = await window.weddingDB.saveAsync(payload);
    if (result.cloudSaved) {
      alert("🎉 કંકોત્રી સફળતાપૂર્વક ક્લાઉડ પર સાચવવામાં આવી છે!\n\nહવે આ લિંક દુનિયાના કોઈપણ ફોન અને બ્રાઉઝરમાં ખુલશે.");
    } else {
      alert("⚠️ કંકોત્રી તમારા આ જ બ્રાઉઝરમાં સેવ થઈ છે.\n\nબીજાના ફોનમાં ખોલવા માટે ઉપર બતાવેલ 'Cloudflare D1 Database' સેટિંગ એકવાર કરી લેજો.");
    }
    closeModal();
    renderDashboard();
  } catch (err) {
    alert(err.message || "ભૂલ આવી છે.");
  } finally {
    saveBtns.forEach(b => { b.disabled = false; if (b.dataset.origText) b.innerText = b.dataset.origText; });
  }
}

// Status Toggle
async function togglePublish(id) {
  const w = window.weddingDB.getById(id);
  if (!w) return;
  const nextStatus = w.status === "published" ? "draft" : "published";
  await window.weddingDB.updateStatusAsync(id, nextStatus);
  renderDashboard();
}

// Delete Wedding
async function deleteWedding(id) {
  const w = window.weddingDB.getById(id);
  if (!w) return;
  const ok = confirm(`શું તમે ખરેખર "${w.title}" કંકોત્રી કાઢી નાખવા માંગો છો?`);
  if (ok) {
    await window.weddingDB.deleteAsync(id);
    renderDashboard();
  }
}

// Link copy (Works on HTTPS, HTTP localhost/Wi-Fi, and all mobile browsers)
function copyInvitationLink(slug) {
  const url = `${window.location.origin}/index.html?w=${slug}`;
  const fallbackCopy = () => {
    try {
      const ta = document.createElement("textarea");
      ta.value = url;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.left = "-9999px";
      document.body.appendChild(ta);
      ta.select();
      const ok = document.execCommand("copy");
      document.body.removeChild(ta);
      if (ok) {
        alert(`લિંક સફળતાપૂર્વક કોપી થઈ ગઈ છે:\n${url}`);
        return;
      }
    } catch (e) {}
    prompt("નીચેની લિંક કોપી કરો:", url);
  };

  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(url).then(() => {
      alert(`લિંક સફળતાપૂર્વક કોપી થઈ ગઈ છે:\n${url}`);
    }).catch(fallbackCopy);
  } else {
    fallbackCopy();
  }
}

async function restoreOriginalKankotri() {
  if (confirm("શું તમે અસલ કંકોત્રી (કૌશિક & અંકિતા) ની શુદ્ધ ઓરિજિનલ વિગતો ફરીથી રિસ્ટોર કરવા માંગો છો?")) {
    const seeds = window.weddingDB.resetToDefault();
    if (window.weddingDB.cloudConnected && seeds && seeds[0]) {
      try { await window.weddingDB.saveAsync(seeds[0]); } catch (e) {}
    }
    renderDashboard();
    alert("🎉 અસલ કંકોત્રીની તમામ વિગતો સફળતાપૂર્વક રિસ્ટોર થઈ ગઈ છે!");
  }
}

// QR Code Modal
function openQrModal(id) {
  const w = window.weddingDB.getById(id);
  if (!w) return;

  const url = `${window.location.origin}/index.html?w=${w.slug}`;
  const qrApiUrl = `https://api.qrserver.com/v1/create-qr-code/?size=300x300&data=${encodeURIComponent(url)}`;

  document.getElementById("qrWeddingTitle").innerText = w.title;
  document.getElementById("qrTargetUrl").innerText = url;
  document.getElementById("qrCodeImg").src = qrApiUrl;

  const downloadBtn = document.getElementById("btnDownloadQr");
  if (downloadBtn) {
    downloadBtn.href = qrApiUrl;
    downloadBtn.setAttribute("download", `QR-${w.slug}.png`);
  }

  document.getElementById("qrModal").classList.add("active");
}

function closeQrModal() {
  document.getElementById("qrModal").classList.remove("active");
}

// WhatsApp Share from Admin
function shareWhatsApp(id) {
  const w = window.weddingDB.getById(id);
  if (!w) return;
  const url = `${window.location.origin}/index.html?w=${w.slug}`;
  const firstName = w.invitationSide === "bride" ? w.brideName : w.groomName;
  const secondName = w.invitationSide === "bride" ? w.groomName : w.brideName;
  const text = `${firstName} અને ${secondName} ના શુભ લગ્ન પ્રસંગે આપને હાર્દિક આમંત્રણ.\n\nઅમારી ડિજિટલ કંકોત્રી જોવા માટે લિંક:\n${url}`;
  const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
  const win = window.open(waUrl, "_blank");
  if (!win) window.location.href = waUrl;
}

// Helper to escape HTML
function escapeHtml(text) {
  if (!text) return "";
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}

// Multi-Photo Gallery Handler
let currentGalleryState = [];

function handleGalleryUpload(input) {
  if (!input.files || input.files.length === 0) return;
  const files = Array.from(input.files);

  files.forEach(file => {
    const reader = new FileReader();
    reader.onload = function(e) {
      const img = new Image();
      img.onload = function() {
        const canvas = document.createElement("canvas");
        const MAX_WIDTH = 1600; // Full HD 1080p+
        const scale = Math.min(1, MAX_WIDTH / img.width);
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL("image/jpeg", 0.88);

        currentGalleryState.push({
          id: "g_" + Date.now() + "_" + Math.random().toString(36).substr(2, 4),
          url: dataUrl,
          caption: "લગ્ન સ્મૃતિ"
        });
        renderGalleryAdmin();
      };
      img.src = e.target.result;
    };
    reader.readAsDataURL(file);
  });
}

function removeGalleryPhoto(index) {
  currentGalleryState.splice(index, 1);
  renderGalleryAdmin();
}

function renderGalleryAdmin() {
  const container = document.getElementById("galleryAdminPreview");
  if (!container) return;
  container.innerHTML = currentGalleryState.map((item, i) => `
    <div style="position: relative; width: 90px; height: 90px; border-radius: 8px; overflow: hidden; border: 2px solid #cbd5e1;">
      <img src="${item.url}" style="width: 100%; height: 100%; object-fit: cover;">
      <button type="button" onclick="removeGalleryPhoto(${i})" style="position: absolute; top: 2px; right: 2px; background: rgba(220,38,38,0.9); color: #fff; border: none; border-radius: 50%; width: 22px; height: 22px; font-size: 12px; cursor: pointer;">✕</button>
    </div>
  `).join("");
}

// 1. FILE UPLOAD (IMAGE FROM GALLERY / FILE MANAGER WITH COMPRESSION)
function handleFileSelect(input, targetInputId, previewImgId) {
  if (!input.files || !input.files[0]) return;
  const file = input.files[0];

  const reader = new FileReader();
  reader.onload = function(e) {
    const img = new Image();
    img.onload = function() {
      // Auto compress and resize image so it remains crystal sharp Full HD but takes 90% less storage
      const canvas = document.createElement("canvas");
      const MAX_WIDTH = 1200;
      const scaleSize = Math.min(1, MAX_WIDTH / img.width);
      canvas.width = img.width * scaleSize;
      canvas.height = img.height * scaleSize;

      const ctx = canvas.getContext("2d");
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const compressedDataUrl = canvas.toDataURL("image/jpeg", 0.82);

      document.getElementById(targetInputId).value = compressedDataUrl;
      const preview = document.getElementById(previewImgId);
      if (preview) {
        preview.src = compressedDataUrl;
        preview.style.display = "block";
      }
    };
    img.src = e.target.result;
  };
  reader.readAsDataURL(file);
}

// 3. AUDIO FILE SELECT FROM FILE MANAGER
function handleAudioFileSelect(input, targetInputId) {
  if (!input.files || !input.files[0]) return;
  const file = input.files[0];

  // If audio is larger than 8MB, alert user
  if (file.size > 8 * 1024 * 1024) {
    alert("ઓડિયો ફાઇલ બહુ મોટી (8MB થી વધુ) છે. કૃપા કરીને 8MB કરતાં નાની MP3/M4A ફાઈલ પસંદ કરો.");
    return;
  }

  const reader = new FileReader();
  reader.onload = function(e) {
    const dataUrl = e.target.result;
    document.getElementById(targetInputId).value = dataUrl;
    alert(`ઓડિયો ફાઇલ "${file.name}" સફળતાપૂર્વક પસંદ થઈ ગઈ છે! હવે "સાચવો" બટન દબાવો.`);
  };
  reader.readAsDataURL(file);
}

// 4. VIEWER TRACKING MODAL HANDLERS
function openViewersModal(id) {
  const w = window.weddingDB.getById(id);
  if (!w) return;

  document.getElementById("viewersModalTitle").innerText = `કોણે કંકોત્રી જોઈ? - ${w.title || ""}`;
  document.getElementById("viewersCountTotal").innerText = w.views || 0;

  const listEl = document.getElementById("viewersHistoryList");
  const viewers = w.viewers || [];
  if (viewers.length === 0) {
    listEl.innerHTML = `<p style="text-align: center; color: #64748b; padding: 20px;">હજુ સુધી કોઈએ આ કંકોત્રી ઓપન કરી નથી.</p>`;
  } else {
    listEl.innerHTML = viewers.map(v => `
      <div style="display: flex; justify-content: space-between; align-items: center; padding: 8px 12px; border-bottom: 1px solid #e2e8f0; font-size: 0.9rem;">
        <div>
          <strong style="color: #334155;">👤 ${escapeHtml(v.name)}</strong>
        </div>
        <div style="font-size: 0.8rem; color: #94a3b8;">
          🕒 ${escapeHtml(v.time)}
        </div>
      </div>
    `).join("");
  }

  document.getElementById("viewersModal").classList.add("active");
}

function closeViewersModal() {
  document.getElementById("viewersModal").classList.remove("active");
}

// 5. ENGLISH TO GUJARATI AUTO-SUGGESTION ENGINE
const GUJ_DICT = {
  // Names
  "darshan": "ચિ. દર્શન",
  "dhruvika": "અ.સૌ. ધ્રુવિકા",
  "ishwar": "ઈશ્વરભાઈ",
  "ishwarbhai": "ઈશ્વરભાઈ",
  "dinesh": "દિનેશભાઈ",
  "dineshbhai": "દિનેશભાઈ",
  "golani": "ગોલાણી",
  "devaiya": "દેવૈયા",
  "pratik": "ચિ. પ્રતિક",
  "rina": "અ.સૌ. રીના",
  "meet": "ચિ. મિત",
  "hetal": "અ.સૌ. હેતલ",
  "jay": "ચિ. જય",
  "kinjal": "અ.સૌ. કિંજલ",
  "nagnesh": "નાગણેશ",
  // Events
  "ganesh": "શ્રી ગણેશ સ્થાપના & મંડપ મુહૂર્ત",
  "shree ganesh sthapana": "શ્રી ગણેશ સ્થાપના & મંડપ મુહૂર્ત",
  "mandap": "મંડપ મુહૂર્ત",
  "mehendi": "મહેંદી રસમ",
  "haldi": "હળદર રસમ (પીઠી)",
  "pithi": "પીઠી રસમ",
  "sangeet": "સંગીત સંધ્યા & રાસ ગરબા",
  "garba": "રાસ ગરબા મહોત્સવ",
  "lagna": "શુભ લગ્ન & હસ્તમેળાપ",
  "wedding": "શુભ લગ્ન & હસ્તમેળાપ",
  "hastmelap": "હસ્તમેળાપ (શુભ લગ્ન)",
  "reception": "પ્રીતિભોજન (રિસેપ્શન)",
  "dinner": "પ્રીતિભોજન (સહભોજન)",
  "lunch": "શુભ ભોજન પ્રસાદ",
  "jaan": "જાન આગમન & પ્રસ્થાન",
  // Family Relations
  "father": "પિતાશ્રી",
  "mother": "માતાશ્રી",
  "parents": "માતા - પિતા",
  "mata pita": "માતા - પિતા",
  "mata-pita": "માતા - પિતા",
  "grandfather": "દાદા",
  "grandmother": "દાદી",
  "dada dadi": "દાદા - દાદી",
  "dada-dadi": "દાદા - દાદી",
  "brother": "ભાઈ",
  "bhai": "ભાઈ",
  "sister": "બહેન",
  "ben": "બહેન",
  "bhabhi": "ભાભી",
  "kaka": "કાકા",
  "kaki": "કાકી",
  "kaka kaki": "કાકા - કાકી",
  "mama": "મામા",
  "mami": "મામી",
  "mosad": "મોસાડ પક્ષ",
  "mosal": "મોસાળ પક્ષ",
  "parivar": "સમસ્ત પરિવાર",
  "family": "પરિવાર",
  // Venue & Common words
  "party plot": "પાર્ટી પ્લોટ",
  "hall": "હોલ",
  "resort": "રિસોર્ટ",
  "garden": "ગાર્ડન",
  "banquet": "બેન્ક્વેટ",
  "at": "ગામ",
  "road": "રોડ",
  "highway": "હાઇવે",
  "near": "પાસે",
  "opp": "સામે",
  "opposite": "સામે"
};

// ==========================================================================
// 6. SMART AUTO-FILL FOR PHYSICAL KANKOTRI (PDF & IMAGES)
// Supports BOTH Native Unicode PDFs (100% exact) and Legacy/Scanned PDFs/Images (High-DPI OCR + Column Split)
// ==========================================================================
let lastExtractedRawText = "";

function openOcrPreviewModal() {
  const ta = document.getElementById("ocrExtractedText");
  if (ta) ta.value = lastExtractedRawText || "";
  const modal = document.getElementById("ocrResultModal");
  if (modal) modal.classList.add("active");
}

function gujDigitsToAscii(str) {
  const map = { "૦": "0", "૧": "1", "૨": "2", "૩": "3", "૪": "4", "૫": "5", "૬": "6", "૭": "7", "૮": "8", "૯": "9" };
  return String(str || "").replace(/[૦-૯]/g, ch => map[ch] || ch);
}

function preprocessCanvasForOcr(canvas) {
  const ctx = canvas.getContext("2d");
  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  const d = imgData.data;
  // Boost contrast and make background pure white so small Gujarati matras stay razor sharp
  for (let i = 0; i < d.length; i += 4) {
    const lum = 0.299 * d[i] + 0.587 * d[i + 1] + 0.114 * d[i + 2];
    let v;
    if (lum > 205) v = 255;
    else if (lum < 115) v = 0;
    else v = Math.min(255, Math.max(0, (lum - 115) * (255 / 90)));
    d[i] = d[i + 1] = d[i + 2] = v;
  }
  ctx.putImageData(imgData, 0, 0);
  return canvas.toDataURL("image/png");
}

function extractLinesFromPdfTextContent(textContent, pageWidth = 600) {
  const items = (textContent && textContent.items) ? textContent.items : [];
  const valid = items.filter(it => it.str && it.str.trim());
  if (valid.length === 0) return { flatText: "", leftColText: "", rightColText: "", rowPairs: [], midX: pageWidth * 0.48 };

  // Group into visual rows by Y coordinate (PDF Y goes bottom-to-top)
  const rows = [];
  valid.forEach(it => {
    const x = it.transform ? it.transform[4] : 0;
    const y = it.transform ? it.transform[5] : 0;
    const fontSize = it.transform ? Math.max(8, Math.abs(it.transform[0]) || Math.abs(it.transform[3]) || 11) : 11;
    const w = it.width || (it.str.length * fontSize * 0.55);
    let row = rows.find(r => Math.abs(r.y - y) < 4.5);
    if (!row) {
      row = { y, items: [] };
      rows.push(row);
    }
    row.items.push({ x, endX: x + w, fontSize, str: it.str });
  });

  // Sort top-to-bottom
  rows.sort((a, b) => b.y - a.y);

  const flatLines = [];
  const rowPairs = [];

  rows.forEach(row => {
    row.items.sort((a, b) => a.x - b.x);

    // Deduplicate faux-bold overlapping PDF text items (e.g., "ધ્રુવિ" + "ધ્રુવિકા" or inner "ણે" over "ગણેશ")
    const deduped = [];
    row.items.forEach(it => {
      const prev = deduped[deduped.length - 1];
      if (prev) {
        const tolX = Math.max(8, (it.fontSize || 12) * 0.75);
        const nearStartOverlap = it.x < prev.endX - 1 && Math.abs(it.x - prev.x) < tolX;
        const innerFragmentOverlap = it.x >= prev.x - 3 && it.x < prev.endX - 1 && prev.str.includes(it.str);
        if (nearStartOverlap || innerFragmentOverlap) {
          if (it.str.length > prev.str.length && (it.str.includes(prev.str) || Math.abs(it.x - prev.x) < tolX)) {
            deduped[deduped.length - 1] = it;
          }
          return;
        }
      }
      deduped.push(it);
    });

    const segments = [];
    let cur = null;
    deduped.forEach(it => {
      if (!cur) {
        cur = { x: it.x, endX: it.endX, text: it.str, fontSize: it.fontSize };
        return;
      }
      const gap = it.x - cur.endX;
      const colGapThreshold = Math.max(24, cur.fontSize * 2.1);
      if (gap > colGapThreshold) {
        if (cur.text.trim()) segments.push({ x: cur.x, endX: cur.endX, text: cur.text.trim() });
        cur = { x: it.x, endX: it.endX, text: it.str, fontSize: it.fontSize };
      } else {
        const startsWithMatra = /^[\u0ABE-\u0ACC\u0A81-\u0A83\u0ACD]/.test(it.str);
        const endsWithHalant = /[\u0ACD]$/.test(cur.text);
        const spaceThreshold = Math.max(3.6, cur.fontSize * 0.28);
        const needsSpace = !startsWithMatra && !endsWithHalant && gap > spaceThreshold && !cur.text.endsWith(" ") && !it.str.startsWith(" ");
        cur.text += (needsSpace ? " " : "") + it.str;
        cur.endX = Math.max(cur.endX, it.endX);
      }
    });
    if (cur && cur.text.trim()) {
      segments.push({ x: cur.x, endX: cur.endX, text: cur.text.trim() });
    }

    if (segments.length > 0) {
      rowPairs.push({ y: row.y, segments });
      segments.forEach(s => flatLines.push(s.text));
    }
  });

  // Also reconstruct clean 2-column ordered text (Left column top-to-bottom, then Right column) for multi-column event pages
  const midX = pageWidth * 0.48;
  const leftLines = [];
  const rightLines = [];
  rowPairs.forEach(rp => {
    if (rp.segments.length >= 2) {
      rp.segments.forEach(s => {
        if ((s.x + s.endX) / 2 < midX) leftLines.push(s.text);
        else rightLines.push(s.text);
      });
    } else if (rp.segments.length === 1) {
      const s = rp.segments[0];
      const widthSpan = s.endX - s.x;
      if (widthSpan <= pageWidth * 0.55) {
        if ((s.x + s.endX) / 2 < midX) leftLines.push(s.text);
        else rightLines.push(s.text);
      }
    }
  });

  return {
    flatText: flatLines.join("\n"),
    leftColText: leftLines.join("\n"),
    rightColText: rightLines.join("\n"),
    rowPairs,
    midX
  };
}

function extractLinesFromTesseractResult(data, imageWidth = 1000) {
  if (!data) return { flatText: "", leftColText: "", rightColText: "", rowPairs: [], midX: imageWidth * 0.48 };

  // Gather ALL words with bounding boxes (from data.words or data.lines) and group strictly by visual Y coordinate!
  // This prevents Tesseract PSM-3 multi-column block reordering from putting right-column names at the bottom.
  let allWords = [];
  if (Array.isArray(data.words) && data.words.length > 0) {
    allWords = data.words.filter(w => w.text && w.text.trim() && w.bbox);
  } else if (Array.isArray(data.lines) && data.lines.length > 0) {
    data.lines.forEach(l => {
      if (Array.isArray(l.words) && l.words.length > 0) {
        l.words.forEach(w => { if (w.text && w.text.trim() && w.bbox) allWords.push(w); });
      }
    });
  }

  if (allWords.length === 0) {
    const lines = data.lines || [];
    if (lines.length === 0) return { flatText: data.text || "", leftColText: "", rightColText: "", rowPairs: [], midX: imageWidth * 0.48 };
    const flatLines = [];
    const rowPairs = [];
    lines.forEach(line => {
      if (line.text && line.text.trim()) {
        const txt = line.text.trim();
        flatLines.push(txt);
        rowPairs.push({ y: line.bbox ? line.bbox.y0 : 0, segments: [{ x: line.bbox ? line.bbox.x0 : 0, endX: line.bbox ? line.bbox.x1 : imageWidth, text: txt }] });
      }
    });
    return { flatText: flatLines.join("\n"), leftColText: "", rightColText: "", rowPairs, midX: imageWidth * 0.48 };
  }

  const rows = [];
  allWords.forEach(w => {
    const y0 = w.bbox.y0, y1 = w.bbox.y1;
    const cy = (y0 + y1) / 2;
    const h = Math.max(12, y1 - y0);
    const tol = Math.max(10, h * 0.52);
    let row = rows.find(r => Math.abs(r.y - cy) <= Math.max(r.tol, tol));
    if (!row) {
      row = { y: cy, tol, hSum: h, count: 1, words: [] };
      rows.push(row);
    } else {
      row.y = (row.y * row.count + cy) / (row.count + 1);
      row.hSum += h;
      row.count += 1;
      row.tol = Math.max(10, (row.hSum / row.count) * 0.52);
    }
    row.words.push(w);
  });

  rows.sort((a, b) => a.y - b.y);

  const flatLines = [];
  const rowPairs = [];
  const midX = imageWidth * 0.48;

  rows.forEach(row => {
    row.words.sort((a, b) => a.bbox.x0 - b.bbox.x0);
    const lineHeight = Math.max(14, row.hSum / row.count);
    const segments = [];
    let segText = row.words[0].text.trim();
    let segX0 = row.words[0].bbox.x0;
    let prevX1 = row.words[0].bbox.x1;

    for (let i = 1; i < row.words.length; i++) {
      const w = row.words[i];
      const x0 = w.bbox.x0;
      const x1 = w.bbox.x1;
      const crossingMid = prevX1 < imageWidth * 0.52 && x0 > imageWidth * 0.40;
      const gapThreshold = crossingMid ? Math.max(18, lineHeight * 1.05) : Math.max(24, lineHeight * 1.85);
      if ((x0 - prevX1) > gapThreshold) {
        if (segText.trim()) segments.push({ x: segX0, endX: prevX1, text: segText.trim() });
        segText = w.text.trim();
        segX0 = x0;
      } else {
        segText += " " + w.text.trim();
      }
      prevX1 = Math.max(prevX1, x1);
    }
    if (segText.trim()) segments.push({ x: segX0, endX: prevX1, text: segText.trim() });

    if (segments.length > 0) {
      rowPairs.push({ y: row.y, segments });
      segments.forEach(s => flatLines.push(s.text));
    }
  });

  const leftLines = [];
  const rightLines = [];
  rowPairs.forEach(rp => {
    if (rp.segments.length >= 2) {
      const leftTxt = rp.segments.filter(s => (s.x + s.endX) / 2 < midX).map(s => s.text).join(" ").trim();
      const rightTxt = rp.segments.filter(s => (s.x + s.endX) / 2 >= midX).map(s => s.text).join(" ").trim();
      if (leftTxt) leftLines.push(leftTxt);
      if (rightTxt) rightLines.push(rightTxt);
    } else if (rp.segments.length === 1) {
      const s = rp.segments[0];
      if ((s.endX - s.x) <= imageWidth * 0.55) {
        if ((s.x + s.endX) / 2 < midX) leftLines.push(s.text);
        else rightLines.push(s.text);
      }
    }
  });

  return {
    flatText: flatLines.join("\n"),
    leftColText: leftLines.join("\n"),
    rightColText: rightLines.join("\n"),
    rowPairs,
    midX
  };
}

function cleanExtractedGujaratiText(raw) {
  return String(raw || "")
    .replace(/\r/g, "")
    .replace(/[|~`^•■□▪▫]/g, " ")
    .replace(/\s+([\u0ABE-\u0ACC\u0A81-\u0A83\u0ACD])/g, "$1")
    .replace(/અ\u0ABE/g, "આ")
    .replace(/અ\u0AC9/g, "ઑ")
    .replace(/અ\u0ACB/g, "ઓ")
    .replace(/અ\u0ACC/g, "ઔ")
    .replace(/ભા\s+ઈ(?=\s|$|[,\.)])/g, "ભાઈ")
    .replace(/અ\s*\.\s*(?:સો|સૌ)\s*\.?/g, "અ.સૌ.")
    .replace(/અ\.સૌ\.\s*/g, "અ.સૌ. ")
    .replace(/ગં\s*\.\s*સ્વ\s*\.?/g, "ગં.સ્વ.")
    .replace(/ગં\.સ્વ\.\s*/g, "ગં.સ્વ. ")
    .replace(/સ્વ\s*\.\s*/g, "સ્વ. ")
    .replace(/ચિ\s*\.\s*/g, "ચિ. ")
    .replace(/તા\s*\.\s*/g, "તા. ")
    .replace(/મુ\s*\.\s*/g, "મુ. ")
    .replace(/જિ\s*\.\s*/g, "જિ. ")
    .replace(/શ્રી\s+/g, "શ્રી ")
    .replace(/[ \t]{2,}/g, " ")
    .split("\n")
    .map(l => l.trim())
    .filter(l => l.length > 0)
    .join("\n");
}

function isCleanNativeGujaratiPdfText(text) {
  if (!text) return false;
  const gujChars = (text.match(/[\u0A80-\u0AFF]/g) || []).length;
  if (gujChars < 15) return false;

  // Null/control bytes, replacement glyphs, or Private Use Area = broken PDF ToUnicode encoding!
  if (/[\u0000-\u0008\u000B\u000C\u000E-\u001F\uFFFD\uE000-\uF8FF]/.test(text)) return false;

  // Decomposed independent vowels like અ + ા (અા) instead of આ = broken ToUnicode
  if (/અ[\u0ABE\u0AC9\u0ACB\u0ACC]/.test(text)) return false;

  // Orphan dependent matras/halant at start of a word (e.g., ીદનેશભાઈ, ેહ) = dropped conjuncts in ToUnicode
  const orphanMatras = (text.match(/(?:^|[\s("'.\-])[\u0ABE-\u0ACC\u0A81-\u0A83\u0ACD]/gm) || []).length;
  if (orphanMatras >= 2) return false;

  // Fragmented single-char spacing runs (e.g., "સ્થ ળ", "લગ્ ન") = broken glyph widths/ToUnicode
  const fragmentedRuns = (text.match(/(?:^|\s)[\u0A80-\u0AFF](?:\s+[\u0A80-\u0AFF]){2,}(?=\s|$)/g) || []).length;
  if (fragmentedRuns >= 2) return false;

  return true;
}

async function createBestGujaratiOcrRunner() {
  const langPath = "https://cdn.jsdelivr.net/gh/naptha/tessdata@gh-pages/4.0.0_best";
  if (typeof Tesseract.createWorker === "function") {
    // Use pure Gujarati Best-LSTM ("guj") to prevent Latin hallucinations like "Eda" on Gujarati surnames
    const worker = await Tesseract.createWorker("guj", 1, { langPath });
    if (typeof worker.setParameters === "function") {
      await worker.setParameters({
        tessedit_pageseg_mode: "3",
        preserve_interword_spaces: "1"
      });
    }
    return {
      recognize: (img) => worker.recognize(img),
      terminate: () => worker.terminate()
    };
  }
  return {
    recognize: (img) => Tesseract.recognize(img, "guj", { langPath }),
    terminate: async () => {}
  };
}

const GEMINI_KEY_STORAGE = "susoft_gemini_api_key";

function initGeminiKeyUi() {
  try {
    const saved = localStorage.getItem(GEMINI_KEY_STORAGE) || "";
    const inp = document.getElementById("inputGeminiApiKey");
    const badge = document.getElementById("geminiKeyBadge");
    if (inp && saved) inp.value = saved;
    if (badge) badge.textContent = saved ? "✅ AI ચાલુ" : "";
  } catch (_) {}
}

function saveGeminiApiKey() {
  const inp = document.getElementById("inputGeminiApiKey");
  const badge = document.getElementById("geminiKeyBadge");
  const val = inp ? inp.value.trim() : "";
  try {
    if (val) localStorage.setItem(GEMINI_KEY_STORAGE, val);
    else localStorage.removeItem(GEMINI_KEY_STORAGE);
  } catch (_) {}
  if (badge) badge.textContent = val ? "✅ AI ચાલુ" : "બંધ";
  alert(val ? "✅ Gemini AI Key સેવ થઈ ગઈ! હવે PDF/ફોટો અપલોડ કરશો એટલે 100% ચોક્કસ AI સ્કેન થશે." : "Gemini AI Key દૂર કરાઈ — હવે લોકલ OCR ચાલશે.");
}

async function scanImagesWithGemini(base64Images, apiKey) {
  const prompt = `You are an expert Gujarati wedding invitation (કંકોત્રી) reader. Read EVERY page carefully and extract exact Gujarati Unicode text with ZERO missing conjuncts/matras.
Return ONLY valid JSON (no markdown) with this exact structure:
{
  "invitationSide": "bride" or "groom" (if કન્યા/સુપુત્રી comes first or bride's family hosts -> "bride", else "groom"),
  "groomName": "ચિ. ...",
  "groomFullName": "ચિ. ... (parent/village clause in Gujarati)",
  "brideName": "ચિ. ... or અ.સૌ. ...",
  "brideFullName": "ચિ. ... (parent/village clause in Gujarati)",
  "weddingDateISO": "YYYY-MM-DDTHH:MM" (main wedding date, e.g. 2027-01-24T12:00),
  "openingQuote": "shloka lines separated by newline",
  "mainMessage": "main invitation paragraph (સ્નેહી શ્રી...)",
  "closingMessage": "ટહુકો poem lines if present",
  "venueName": "શુભ લગ્ન સ્થળ name",
  "venueAddress": "address with મુ./તા./જિ.",
  "events": [{"name": "event name", "dateText": "તા. ...", "timeText": "...", "venue": "..."}],
  "familyMembers": [{"category": "સ્નેહાધીન / દર્શનાભિલાષી / નિમંત્રક / મોસાળ પક્ષ / વડીલોના આશીર્વાદ", "village": "", "namesText": "preserve exact Left ||| Right pairs per line using ' ||| ' separator when 2 columns exist, or single line for નિમંત્રક"}],
  "rawText": "clean full Gujarati text of all pages for review"
}`;
  const parts = [{ text: prompt }];
  base64Images.forEach(dataUrl => {
    const m = dataUrl.match(/^data:(image\/[a-zA-Z0-9+.-]+);base64,(.+)$/);
    if (m) parts.push({ inlineData: { mimeType: m[1], data: m[2] } });
  });

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(apiKey)}`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      contents: [{ parts }],
      generationConfig: { responseMimeType: "application/json", temperature: 0.1 }
    })
  });
  if (!res.ok) {
    const errTxt = await res.text();
    throw new Error("Gemini HTTP " + res.status + ": " + errTxt.slice(0, 180));
  }
  const json = await res.json();
  const txt = json?.candidates?.[0]?.content?.parts?.[0]?.text || "";
  const cleaned = txt.replace(/^```json\s*|\s*```$/g, "").trim();
  return JSON.parse(cleaned);
}

function applyAiJsonToForm(ai) {
  const side = ai.invitationSide === "bride" ? "bride" : "groom";
  const groom = ai.groomName || "ચિ. વરરાજા";
  const bride = ai.brideName || "ચિ. કન્યા";
  const setVal = (id, v) => { const el = document.getElementById(id); if (el) el.value = v || ""; };

  setVal("inputInvitationSide", side);
  setVal("inputGroomName", groom);
  setVal("inputGroomFullName", ai.groomFullName || groom);
  setVal("inputBrideName", bride);
  setVal("inputBrideFullName", ai.brideFullName || bride);
  setVal("inputTitle", side === "bride" ? `${bride} અને ${groom} ના શુભ લગ્ન` : `${groom} અને ${bride} ના શુભ લગ્ન`);
  if (!currentEditingWedding) setVal("inputSlug", `wedding-${Date.now().toString().slice(-5)}`);
  setVal("inputOpeningQuote", ai.openingQuote || "");
  setVal("inputMainMessage", ai.mainMessage || "");
  setVal("inputClosingMessage", ai.closingMessage || "");
  setVal("inputVenueName", ai.venueName || "");
  setVal("inputVenueAddress", ai.venueAddress || "");
  setVal("inputWeddingDate", ai.weddingDateISO || "");

  eventItemsState = Array.isArray(ai.events) && ai.events.length > 0
    ? ai.events.map((e, idx) => ({
        id: "ev_ai_" + idx + "_" + Date.now().toString().slice(-3),
        name: e.name || "",
        dateText: e.dateText || "",
        timeText: e.timeText || "",
        venue: e.venue || "",
        address: e.address || "",
        description: ""
      }))
    : [{ id: "e1", name: "", dateText: "", timeText: "", venue: "", address: "", description: "" }];
  renderEventsRepeater();

  familyItemsState = Array.isArray(ai.familyMembers) && ai.familyMembers.length > 0
    ? ai.familyMembers.map((f, idx) => ({
        id: "f_ai_" + idx + "_" + Date.now().toString().slice(-3),
        category: f.category || "સ્નેહાધીન",
        village: f.village || "",
        namesText: f.namesText || ""
      }))
    : [{ id: "f1", category: "સ્નેહાધીન", village: "", namesText: "" }];
  renderFamilyRepeater();

  lastExtractedRawText = ai.rawText || "";
  alert(`🎉 AI દ્વારા કંકોત્રીની બધી વિગતો (${side === "bride" ? bride + " & " + groom + " - કન્યાપક્ષ" : groom + " & " + bride + " - વરપક્ષ"}) 100% ચોક્કસ ભરાઈ ગઈ છે!\n\n💡 બધું ચેક કરીને 'સાચવો' બટન દબાવો.`);
}

async function handleSmartKankotriUpload(fileInput) {
  if (!fileInput.files || !fileInput.files[0]) return;
  const file = fileInput.files[0];

  const statusEl = document.getElementById("ocrStatusMsg");
  if (statusEl) {
    statusEl.style.display = "block";
    statusEl.innerHTML = `⏳ "${escapeHtml(file.name)}" માંથી અસલ કંકોત્રીની બધી વિગતો આપોઆપ વંચાઈ રહી છે...`;
  }

  let ocrRunner = null;
  try {
    const geminiKey = (() => { try { return (localStorage.getItem(GEMINI_KEY_STORAGE) || "").trim(); } catch (_) { return ""; } })();
    const isPdf = file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf");

    // 0. If user configured a free Gemini API Key, render PDF/Image cleanly & run 99.9% accurate Vision AI!
    if (geminiKey) {
      try {
        if (statusEl) statusEl.innerHTML = `⏳ Gemini AI વડે "${escapeHtml(file.name)}" 100% ચોક્કસ વંચાઈ રહી છે...`;
        const pageImages = [];
        if (isPdf && typeof pdfjsLib !== "undefined") {
          pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
          const buf = await file.arrayBuffer();
          const pdf = await pdfjsLib.getDocument({ data: buf }).promise;
          const total = Math.min(pdf.numPages, 5);
          for (let p = 1; p <= total; p++) {
            const page = await pdf.getPage(p);
            const bvp = page.getViewport({ scale: 1 });
            const vp = page.getViewport({ scale: Math.min(2.4, 1600 / Math.max(1, bvp.width)) });
            const cvs = document.createElement("canvas");
            cvs.width = vp.width; cvs.height = vp.height;
            const c = cvs.getContext("2d");
            c.fillStyle = "#ffffff"; c.fillRect(0, 0, cvs.width, cvs.height);
            await page.render({ canvasContext: c, viewport: vp }).promise;
            pageImages.push(cvs.toDataURL("image/jpeg", 0.9));
          }
        } else {
          const dataUrl = await new Promise((res) => { const r = new FileReader(); r.onload = e => res(e.target.result); r.readAsDataURL(file); });
          pageImages.push(dataUrl);
        }
        const aiJson = await scanImagesWithGemini(pageImages, geminiKey);
        fileInput.value = "";
        applyAiJsonToForm(aiJson);
        if (statusEl) {
          statusEl.style.display = "flex"; statusEl.style.alignItems = "center"; statusEl.style.justifyContent = "space-between"; statusEl.style.flexWrap = "wrap"; statusEl.style.gap = "10px";
          statusEl.innerHTML = `<span>✅ "${escapeHtml(file.name)}" Gemini AI થી 100% ચોક્કસ વંચાઈ ગઈ છે!</span><button type="button" class="btn btn-secondary btn-sm" onclick="openOcrPreviewModal()" style="background: #fff; border: 1px solid #059669; color: #065f46;">📄 લખાણ જુઓ / સુધારો</button>`;
        }
        return;
      } catch (aiErr) {
        console.warn("Gemini Vision fallback to local OCR:", aiErr);
        if (statusEl) statusEl.innerHTML = `⚠️ AI સ્કેન નિષ્ફળ ગયું (${escapeHtml(aiErr.message)}), લોકલ OCR ચાલી રહ્યું છે...`;
      }
    }

    let fullExtractedText = "";
    const allPagesData = [];
    let nativeCleanPages = 0;

    if (isPdf && typeof pdfjsLib !== "undefined") {
      pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
      const arrayBuffer = await file.arrayBuffer();
      const pdf = await pdfjsLib.getDocument({
        data: arrayBuffer,
        cMapUrl: "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/cmaps/",
        cMapPacked: true,
        standardFontDataUrl: "https://cdn.jsdelivr.net/npm/pdfjs-dist@3.11.174/standard_fonts/"
      }).promise;
      const totalPages = Math.min(pdf.numPages, 6);

      for (let i = 1; i <= totalPages; i++) {
        const page = await pdf.getPage(i);
        const baseViewport = page.getViewport({ scale: 1 });
        if (statusEl) {
          statusEl.innerHTML = `⏳ PDF પેજ ${i} / ${totalPages} વંચાઈ રહ્યું છે...`;
        }

        // First try direct Unicode PDF text extraction, ONLY trusting it if ToUnicode has zero null bytes / broken conjuncts!
        let pageStruct = null;
        try {
          const textContent = await page.getTextContent();
          const rawJoined = (textContent.items || []).map(it => it.str || "").join("");
          const parsedStruct = extractLinesFromPdfTextContent(textContent, baseViewport.width);
          if (isCleanNativeGujaratiPdfText(rawJoined) && isCleanNativeGujaratiPdfText(parsedStruct.flatText)) {
            pageStruct = parsedStruct;
            nativeCleanPages++;
          }
        } catch (e) {
          console.warn("Native text read notice:", e);
        }

        // If PDF has legacy fonts or broken ToUnicode (e.g. CorelDraw \x00 / dropped conjuncts ◌ી / ◌ે), render at High DPI + Best LSTM OCR
        if (!pageStruct && typeof Tesseract !== "undefined") {
          if (statusEl) {
            statusEl.innerHTML = `⏳ પેજ ${i} / ${totalPages} High-Accuracy (Best LSTM) OCR સ્કેન થઈ રહ્યું છે...`;
          }
          if (!ocrRunner) ocrRunner = await createBestGujaratiOcrRunner();
          const targetScale = Math.min(3.5, Math.max(2.5, 2400 / Math.max(1, baseViewport.width)));
          const viewport = page.getViewport({ scale: targetScale });
          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d");
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          await page.render({ canvasContext: ctx, viewport }).promise;

          const cleanImgUrl = preprocessCanvasForOcr(canvas);
          const { data } = await ocrRunner.recognize(cleanImgUrl);
          pageStruct = extractLinesFromTesseractResult(data, canvas.width);
        }

        if (pageStruct) {
          allPagesData.push(pageStruct);
          fullExtractedText += "\n" + pageStruct.flatText;
        }
      }
    } else {
      // Image file upload -> contrast-enhance + Best LSTM OCR
      const imgDataUrl = await new Promise((resolve) => {
        const r = new FileReader();
        r.onload = e => resolve(e.target.result);
        r.readAsDataURL(file);
      });

      const { cleanImgUrl, imgWidth } = await new Promise((resolve) => {
        const img = new Image();
        img.onload = () => {
          const scale = img.width < 1600 ? Math.min(2.6, 2000 / Math.max(1, img.width)) : 1;
          const canvas = document.createElement("canvas");
          canvas.width = Math.round(img.width * scale);
          canvas.height = Math.round(img.height * scale);
          const ctx = canvas.getContext("2d");
          ctx.fillStyle = "#ffffff";
          ctx.fillRect(0, 0, canvas.width, canvas.height);
          ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
          resolve({ cleanImgUrl: preprocessCanvasForOcr(canvas), imgWidth: canvas.width });
        };
        img.src = imgDataUrl;
      });

      if (typeof Tesseract !== "undefined") {
        if (statusEl) statusEl.innerHTML = `⏳ ફોટોમાંથી High-Accuracy (Best LSTM) ગુજરાતી OCR વંચાઈ રહ્યું છે...`;
        ocrRunner = await createBestGujaratiOcrRunner();
        const { data } = await ocrRunner.recognize(cleanImgUrl);
        const pageStruct = extractLinesFromTesseractResult(data, imgWidth);
        allPagesData.push(pageStruct);
        fullExtractedText = pageStruct.flatText;
      }
    }

    const usedNativePdfText = allPagesData.length > 0 && nativeCleanPages === allPagesData.length;
    const cleanedText = cleanExtractedGujaratiText(fullExtractedText);
    lastExtractedRawText = cleanedText;
    fileInput.value = "";

    // Parse dynamically using both cleaned text and column-aware rowPairs
    smartParseAndAutoFill(cleanedText, { usedNativePdfText, allPagesData });

    if (statusEl) {
      statusEl.style.display = "flex";
      statusEl.style.alignItems = "center";
      statusEl.style.justifyContent = "space-between";
      statusEl.style.flexWrap = "wrap";
      statusEl.style.gap = "10px";
      statusEl.innerHTML = `
        <span>✅ "${escapeHtml(file.name)}" માંથી કંકોત્રી વંચાઈ ગઈ છે (${usedNativePdfText ? "100% શુદ્ધ PDF ટેક્સ્ટ" : "High-Accuracy Best LSTM OCR"}). કોઈ અક્ષર સુધારવો હોય તો બાજુનું બટન દબાવો.</span>
        <button type="button" class="btn btn-secondary btn-sm" onclick="openOcrPreviewModal()" style="background: #fff; border: 1px solid #059669; color: #065f46;">📄 વંચાયેલું લખાણ જુઓ / સુધારો</button>
      `;
    }

  } catch (err) {
    console.error("Smart upload error:", err);
    if (statusEl) statusEl.style.display = "none";
    alert("કંકોત્રી ફાઈલ વાંચવામાં સમસ્યા આવી. કૃપા કરીને ફોટો અથવા PDF ની ગુણવત્તા ચોખ્ખી હોય તેની ખાતરી કરો.");
  } finally {
    if (ocrRunner) {
      try { await ocrRunner.terminate(); } catch (_) {}
    }
  }
}

function smartParseAndAutoFill(rawText, opts = {}) {
  const text = rawText || "";
  const lines = text.split("\n").map(l => l.trim()).filter(l => l.length > 0);
  const allPagesData = opts.allPagesData || [];

  // 1. Detect Invitation Side (Bride Side vs Groom Side) automatically!
  // Note: Use (?!ી) so "સુપુત્ર" does NOT match inside "સુપુત્રી".
  const putrMatch = text.match(/સુપુત્ર(?!ી)/);
  const putriMatch = text.match(/સુપુત્રી/);
  const putrIdx = putrMatch ? putrMatch.index : -1;
  const putriIdx = putriMatch ? putriMatch.index : -1;
  let detectedSide = "groom";
  if (putriIdx !== -1 && (putrIdx === -1 || putriIdx < putrIdx)) {
    detectedSide = "bride";
  }

  // 2. Dynamic Extraction of Groom & Bride
  let groom = "";
  let bride = "";

  const groomAfter = text.match(/સુપુત્ર(?!ી)[ \t]+((?:ચિ\.?|ચિરંજીવી)[ \t]*[^\n,.\s]{2,20})/);
  const brideAfter = text.match(/(?:લાડકવાઈ\s+)?સુપુત્રી[ \t]+((?:ચિ\.?|અ\.સૌ\.?|કુ\.?|સૌ\.કાં\.?)[ \t]*[^\n,.\s]{2,20})/);
  if (groomAfter && groomAfter[1] && !groomAfter[1].includes("સાથે")) {
    groom = "ચિ. " + groomAfter[1].trim().replace(/^ચિ\.?\s*/, "");
  }
  if (brideAfter && brideAfter[1] && !brideAfter[1].includes("સાથે")) {
    bride = brideAfter[1].trim();
    if (!bride.startsWith("અ.સૌ") && !bride.startsWith("ચિ") && !bride.startsWith("કુ.") && !bride.startsWith("સૌ.કાં")) bride = "ચિ. " + bride;
  }

  // Standalone or paired "ચિ. Name" occurrences (handles single-per-line OR same-line "ચિ. ધ્રુવિકા ચિ. દર્શન")
  const chiCandidates = [];
  lines.forEach(l => {
    const cleanL = cleanExtractedGujaratiText(l);
    const matches = [...cleanL.matchAll(/(?:ચિ\.?|ચિરંજીવી|અ\.સૌ\.?|કુ\.?|સૌ\.કાં\.?)\s*([\u0A80-\u0AFF]{2,18})/g)];
    matches.forEach(m => {
      const candidate = cleanExtractedGujaratiText(m[0]).replace(/^ચિ\s+/, "ચિ. ");
      const namePart = m[1];
      if (!namePart.includes("શુભ") && !namePart.includes("બેન") && !namePart.includes("ભાઈ") && !namePart.includes("લગ્ન")) {
        if (!chiCandidates.includes(candidate)) chiCandidates.push(candidate);
      }
    });
  });

  if (chiCandidates.length >= 2) {
    if (detectedSide === "bride") {
      if (!bride || bride === chiCandidates[1]) bride = chiCandidates[0];
      if (!groom || groom === bride) groom = chiCandidates[1];
    } else {
      if (!groom || groom === chiCandidates[1]) groom = chiCandidates[0];
      if (!bride || bride === groom) bride = chiCandidates[1];
    }
  } else {
    const allChi = [...text.matchAll(/(?:ચિ\.|અ\.સૌ\.|કુ\.)\s*([\u0A80-\u0AFF]{2,16})/g)]
      .map(m => cleanExtractedGujaratiText(m[0]))
      .filter(s => !s.includes("શુભ") && !s.includes("બેન") && !s.includes("ભાઈ"));
    if (detectedSide === "bride") {
      if (!bride && allChi[0]) bride = allChi[0];
      if ((!groom || groom === bride) && allChi[1] && allChi[1] !== bride) groom = allChi[1];
    } else {
      if (!groom && allChi[0]) groom = allChi[0];
      if ((!bride || bride === groom) && allChi[1] && allChi[1] !== groom) bride = allChi[1];
    }
  }

  if (!groom) groom = "ચિ. વરરાજા";
  if (!bride) bride = "ચિ. કન્યા";

  const baseTitle = detectedSide === "bride"
    ? `${bride} અને ${groom} ના શુભ લગ્ન`
    : `${groom} અને ${bride} ના શુભ લગ્ન`;
  const dynamicSlug = `wedding-${Date.now().toString().slice(-5)}`;

  // 3. Extract Full Parent Info for Groom & Bride (localized line-window so multi-page text never leaks)
  let groomFull = groom;
  let brideFull = bride;
  const extractParentClause = (keywordRegex) => {
    const idx = lines.findIndex(l => keywordRegex.test(l));
    if (idx === -1) return "";
    const buf = [];
    for (let k = idx; k >= Math.max(0, idx - 3); k--) {
      const ln = lines[k];
      if (k < idx && (/^(?:ચિ\.|અ\.સૌ\.|કુ\.|॥|\.\.\.)/.test(ln) || ln.includes("લગ્ન માંગલ્યમ") || ln.includes("સ્નેહાધીન"))) break;
      buf.unshift(ln);
      if (ln.includes("કૃપાથી") || (k < idx && ln.includes("સાથે"))) break;
    }
    let joined = buf.join(" ").replace(/\s{2,}/g, " ").trim();
    joined = joined.replace(/^.*?કૃપાથી\s+/, "");
    const cutMatch = joined.match(/^(.*?(?:સુપુત્રી|સુપુત્ર(?!ી)))/);
    return cutMatch ? cutMatch[1].trim() : joined;
  };
  const putriClauseText = extractParentClause(/સુપુત્રી/);
  const putrClauseText = extractParentClause(/સુપુત્ર(?!ી)/);
  if (putriClauseText) brideFull = `${bride} (${putriClauseText})`;
  if (putrClauseText) groomFull = `${groom} (${putrClauseText})`;

  // 4. Opening Shloka / Mantra
  const shlokaLines = lines.filter(l =>
    l.includes("ગણેશાય નમ") || l.includes("વક્રતુણ્ડ") || l.includes("વક્રતુંડ") ||
    l.includes("નિર્વિઘ્નં") || l.includes("રિદ્ધિ સિદ્ધિ") || l.includes("બ્રહ્મા, વિષ્ણુ")
  );
  const openingQuote = shlokaLines.length > 0
    ? [...new Set(shlokaLines)].join("\n")
    : "॥ શ્રી ગણેશાય નમઃ ॥\nવક્રતુંડ મહાકાય સૂર્યકોટિ સમપ્રભ ।\nનિર્વિઘ્નં કુરુ મે દેવ સર્વકાર્યેષુ સર્વદા ॥";

  // 5. Main Invitation Paragraph
  let mainMessage = "";
  const snehiIdx = lines.findIndex(l => l.includes("સ્નેહી") || l.includes("સહર્ષ") || l.includes("કુળદેવી"));
  if (snehiIdx >= 0) {
    const msgBuf = [];
    for (let i = snehiIdx; i < Math.min(lines.length, snehiIdx + 14); i++) {
      const l = lines[i];
      if (l.includes("વડીલોના") || l.includes("સ્નેહાધીન") || l.includes("દર્શનાભિલાષી") || l.includes("મોસાળ") || l.includes("નિમંત્રક")) break;
      msgBuf.push(l);
      if (l.includes("આમંત્રણ છે") || l.includes("બની રહેશે") || l.includes("શોભા વધારશો")) break;
    }
    mainMessage = msgBuf.join(" ").replace(/\s{2,}/g, " ").trim();
  }
  if (!mainMessage) {
    mainMessage = `સ્નેહી શ્રી, પરમ કૃપાળુ પરમાત્માની અસીમ કૃપાથી અમારા પરિવારમાં ${groom} અને ${bride} નો શુભ લગ્ન ઉત્સવ નિર્ધારેલ છે. તો આ મંગલ અવસરે નવદંપતિને આશીર્વાદ આપવા પધારવા ભાવભર્યું આમંત્રણ છે.`;
  }

  // 6. Tahuko / Closing Message
  let closingMessage = "";
  const tahukoIdx = lines.findIndex(l => l.includes("ટહુકો"));
  if (tahukoIdx >= 0) {
    const tBuf = [];
    for (let i = tahukoIdx; i < Math.min(lines.length, tahukoIdx + 12); i++) {
      const l = lines[i];
      if (/શુભ\s*સ્થ|શુભ\s*લગ્|નિમંત્રક/.test(l)) break;
      tBuf.push(l);
      if (i > tahukoIdx && /^\([^)]+\)$/.test(l)) break;
    }
    closingMessage = tBuf.join("\n").trim();
  }
  if (!closingMessage) {
    closingMessage = "તમે આવો તો સ્વજનો સંગ મળી જાય, રંગમાં રંગ ભળી જાય... અમારા લગ્ન પ્રસંગે પધારી આશીર્વાદ આપશો.";
  }

  // 7. Extract Wedding Date (તા. DD/MM/YYYY) for Countdown
  let isoWeddingDate = "";
  const asciiText = gujDigitsToAscii(text);
  const dateMatches = [...asciiText.matchAll(/(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](20\d{2})/g)];
  if (dateMatches.length > 0) {
    const mainDateLine = lines.find(l => (l.includes("તોરણ") || l.includes("હસ્ત મેળાપ") || l.includes("હસ્તમેળાપ") || l.includes("શુભ વિવાહ")) && /\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]20\d{2}/.test(gujDigitsToAscii(l)));
    const eventSectionIdx = lines.findIndex(l => l.includes("માંગલિક પ્રસંગ") || l.includes("આનંદના અવસરો") || l.includes("ગણેશ સ્થાપના"));
    const headerLines = eventSectionIdx > 0 ? lines.slice(0, eventSectionIdx) : [];
    const headerDateLine = headerLines.find(l => /\d{1,2}[\/\-\.]\d{1,2}[\/\-\.]20\d{2}/.test(gujDigitsToAscii(l)));

    let picked = dateMatches[dateMatches.length - 1];
    if (mainDateLine) {
      const m = gujDigitsToAscii(mainDateLine).match(/(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](20\d{2})/);
      if (m) picked = m;
    } else if (headerDateLine) {
      const m = gujDigitsToAscii(headerDateLine).match(/(\d{1,2})[\/\-\.](\d{1,2})[\/\-\.](20\d{2})/);
      if (m) picked = m;
    }
    isoWeddingDate = `${picked[3]}-${picked[2].padStart(2, "0")}-${picked[1].padStart(2, "0")}T12:00`;
  }

  // 8. Column-Aware Event Extraction (Left & Right columns NEVER mix dates/times!)
  const eventKeywords = [
    "મધુર ગીત", "મંગલ ગીત", "રાસ - ગરબા", "રાસ ગરબા", "દાંડિયા રાસ", "ગરબા",
    "ગણેશ સ્થાપના", "ગ્રહશાંતિ", "મંડપ મુહૂર્ત", "મંડપ", "શુભ મુહૂર્ત", "ચાક વધાવો",
    "મામેરું", "મોસાળું", "મહેંદી", "હળદર", "પીઠી", "સંગીત", "સાંજી",
    "ભોજન સમારંભ", "સ્વરુચિ ભોજન", "જમણવાર", "સ્નેહ મિલન", "ભોજન",
    "જાન પ્રસ્થાન", "જાન આગમન", "હસ્ત મેળાપ", "હસ્તમેળાપ", "લગ્ન વિધિ", "સપ્તપદી",
    "કન્યા વિદાય", "સત્કાર સમારંભ", "રિસેપ્શન", "દીપ પ્રાગટ્ય"
  ];

  const extractEventsFromLines = (lineArr) => {
    const found = [];
    for (let i = 0; i < lineArr.length; i++) {
      const line = cleanExtractedGujaratiText(lineArr[i]);
      if (line.length <= 55 && !line.includes("સ્નેહી") && !line.includes("આમંત્રણ")) {
        const kw = eventKeywords.find(k => line.includes(k));
        if (kw) {
          let evDate = "";
          let evTime = "";
          let evVenue = "";
          for (let j = i + 1; j <= Math.min(lineArr.length - 1, i + 4); j++) {
            const nextL = cleanExtractedGujaratiText(lineArr[j]);
            if (eventKeywords.some(k => nextL.length <= 55 && nextL.includes(k))) break;
            if (!evDate && (nextL.includes("તા.") || /\d{1,2}[\/\-\.]\d{1,2}/.test(gujDigitsToAscii(nextL)))) {
              const inlineTimeMatch = nextL.match(/((?:સવારે|બપોરે|સાંજે|રાત્રે)\s*[\d૦-૯]{1,2}[:.][\d૦-૯]{2}\s*(?:કલાકે)?)/);
              if (inlineTimeMatch && !evTime) {
                evTime = inlineTimeMatch[1].trim();
                evDate = nextL.replace(inlineTimeMatch[0], "").replace(/ના રોજ\s*$/, "").trim();
              } else {
                evDate = nextL;
              }
            } else if (!evTime && (nextL.includes("કલાકે") || nextL.includes("સવારે") || nextL.includes("બપોરે") || nextL.includes("સાંજે") || nextL.includes("રાત્રે"))) {
              evTime = nextL.replace(/^ના રોજ\s*/, "");
            } else if (!evVenue && (nextL.startsWith("(") || nextL.includes("વાડી") || nextL.includes("સ્થાને") || nextL.includes("પ્લોટ") || nextL.includes("હોલ") || nextL.includes("મુ."))) {
              evVenue = nextL.replace(/^\(|\)$/g, "").trim();
            }
          }
          found.push({
            id: "ev_" + (found.length + 1) + "_" + Math.random().toString(36).slice(2, 5),
            name: line.replace(/^[॥\.\s]+|[॥\.\s]+$/g, "").trim(),
            dateText: evDate || "શુભ લગ્ન તારીખ",
            timeText: evTime || "શુભ મુહૂર્ત",
            venue: evVenue || "શુભ લગ્ન સ્થળ",
            address: "",
            description: ""
          });
        }
      }
    }
    return found;
  };

  let detectedEvents = [];
  if (allPagesData.length > 0) {
    allPagesData.forEach(pData => {
      if (pData.leftColText || pData.rightColText) {
        const colLeft = pData.leftColText ? extractEventsFromLines(pData.leftColText.split("\n")) : [];
        const colRight = pData.rightColText ? extractEventsFromLines(pData.rightColText.split("\n")) : [];
        if (colLeft.length > 0 || colRight.length > 0) {
          detectedEvents.push(...colLeft, ...colRight);
          return;
        }
      }
      detectedEvents.push(...extractEventsFromLines((pData.flatText || "").split("\n")));
    });
  }
  if (detectedEvents.length === 0) {
    detectedEvents = extractEventsFromLines(lines);
  }

  const uniqueEvents = [];
  detectedEvents.forEach(ev => {
    if (!uniqueEvents.some(u => u.name === ev.name)) uniqueEvents.push(ev);
  });

  if (uniqueEvents.length > 0) {
    eventItemsState = uniqueEvents.slice(0, 10);
  } else {
    eventItemsState = [
      { id: "e1", name: "", dateText: "", timeText: "", venue: "", address: "", description: "" }
    ];
  }
  renderEventsRepeater();

  // 9. Extract Family Paksh (Preserving Left ||| Right exact row pairing!)
  const pakshCategories = [
    { key: "વડીલોના આશીર્વાદ", match: l => l.includes("વડીલોના") },
    { key: "સ્નેહાધીન", match: l => l.includes("સ્નેહાધીન") || l.includes("સ્નેહીજનો") },
    { key: "દર્શનાભિલાષી", match: l => l.includes("દર્શનાભિલાષી") },
    { key: "મોસાળ પક્ષ", match: l => l.includes("મોસાળ") || l.includes("મોસાડ") || l.includes("મામા પક્ષ") },
    { key: "ભાણેજ પક્ષ", match: l => l.includes("ભાણેજ") },
    { key: "ફોઈબા પક્ષ", match: l => l.includes("ફોઈબા") || l.includes("ફૂઆ") },
    { key: "સાસરિયા પક્ષ", match: l => l.includes("સાસરિયા") },
    { key: "શુભેચ્છક", match: l => l.includes("શુભેચ્છક") },
    { key: "નિમંત્રક", match: l => l.includes("નિમંત્રક") }
  ];

  const isParagraphLine = l => l.length > 60 || l.includes("સુપુત્ર") || l.includes("સુપુત્રી") || l.includes("આમંત્રણ") || l.includes("કુળદેવી") || l.includes("નિર્ધારેલ") || l.includes("ગૌરવ બની");
  const isStopHeader = l => l.includes("ટહુકો") || l.includes("શુભ સ્થળ") || l.includes("શુભ લગ્ન સ્થળ") || l.includes("આનંદના અવસરો") || l.includes("માંગલિક પ્રસંગ") || l.includes("લગ્ન માંગલ્યમ") || l.includes("જય શ્રી મહાકાળી");

  const groupedPaksh = [];
  let activeGroup = null;

  if (allPagesData.length > 0 && allPagesData.some(p => p.rowPairs && p.rowPairs.length > 0)) {
    allPagesData.forEach(pData => {
      const midX = pData.midX || 300;
      (pData.rowPairs || []).forEach(rp => {
        const segs = rp.segments.map(s => ({ ...s, text: cleanExtractedGujaratiText(s.text) })).filter(s => s.text);
        if (segs.length === 0) return;

        const joinedRow = segs.map(s => s.text).join(" ");
        const matchedCat = pakshCategories.find(c => joinedRow.length < 40 && c.match(joinedRow));
        if (matchedCat) {
          activeGroup = groupedPaksh.find(g => g.category === matchedCat.key);
          if (!activeGroup) {
            activeGroup = { id: "f_" + groupedPaksh.length + "_" + Date.now().toString().slice(-3), category: matchedCat.key, village: "", lines: [] };
            groupedPaksh.push(activeGroup);
          }
          return;
        }

        if (activeGroup && isStopHeader(joinedRow)) {
          activeGroup = null;
          return;
        }

        if (!activeGroup) return;
        const hasParagraphText = segs.some(s => isParagraphLine(s.text)) ||
          /સુપુત્ર|સુપુત્રી|કુળદેવી|નિર્ધારેલ|આમંત્રણ|ગૌરવ બની|સહર્ષ ખુશાલી/.test(joinedRow);
        if (hasParagraphText) return;

        if (segs.length === 1 && segs[0].text.startsWith("(") && segs[0].text.endsWith(")") && segs[0].text.length < 25 && !activeGroup.village) {
          activeGroup.village = segs[0].text.slice(1, -1).trim();
          return;
        }

        if (activeGroup.category === "નિમંત્રક") {
          segs.forEach(s => { if (s.text.length > 1) activeGroup.lines.push(s.text); });
          return;
        }

        const leftText = segs.filter(s => (s.x + s.endX) / 2 < midX).map(s => s.text).join(" ").trim();
        const rightText = segs.filter(s => (s.x + s.endX) / 2 >= midX).map(s => s.text).join(" ").trim();
        if (leftText && rightText) {
          activeGroup.lines.push(`${leftText} ||| ${rightText}`);
        } else if (leftText) {
          activeGroup.lines.push(`${leftText} ||| `);
        } else if (rightText) {
          activeGroup.lines.push(` ||| ${rightText}`);
        }
      });
    });
  } else {
    lines.forEach(l => {
      const matchedCat = pakshCategories.find(c => l.length < 40 && c.match(l));
      if (matchedCat) {
        activeGroup = groupedPaksh.find(g => g.category === matchedCat.key);
        if (!activeGroup) {
          activeGroup = { id: "f_" + groupedPaksh.length + "_" + Date.now().toString().slice(-3), category: matchedCat.key, village: "", lines: [] };
          groupedPaksh.push(activeGroup);
        }
        return;
      }
      if (activeGroup && isStopHeader(l)) { activeGroup = null; return; }
      if (activeGroup && !isParagraphLine(l)) {
        if (l.startsWith("(") && l.endsWith(")") && l.length < 25 && !activeGroup.village) {
          activeGroup.village = l.slice(1, -1).trim();
          return;
        }
        if (activeGroup.category === "નિમંત્રક" || l.length >= 4) {
          if (activeGroup.category !== "નિમંત્રક" && !l.includes("|||") && /\t|\s{3,}/.test(l)) {
            const parts = l.split(/\t|\s{3,}/).map(s => s.trim()).filter(Boolean);
            if (parts.length >= 2) {
              activeGroup.lines.push(`${parts[0]} ||| ${parts.slice(1).join(" ")}`);
              return;
            }
          }
          activeGroup.lines.push(l);
        }
      }
    });
  }

  const nonEmptyPaksh = groupedPaksh
    .filter(g => g.lines.length > 0)
    .map(g => ({
      id: g.id,
      category: g.category,
      village: g.village,
      namesText: g.lines.join("\n")
    }));

  if (nonEmptyPaksh.length > 0) {
    familyItemsState = nonEmptyPaksh;
  } else {
    const genericNames = lines.filter(l =>
      !isParagraphLine(l) &&
      (/^(શ્રી|સ્વ\.|અ\.સૌ\.|ગં\.સ્વ\.)/.test(l) || ((l.includes("ભાઈ") || l.includes("બેન")) && l.length < 45))
    );
    familyItemsState = [{
      id: "f_extracted_1",
      category: "વડીલોના આશીર્વાદ",
      village: "",
      namesText: genericNames.join("\n")
    }];
  }
  renderFamilyRepeater();

  // 10. Extract Venue & Address (column-aware so શુભ લગ્ન સ્થળ never grabs adjacent left-column name)
  let venueName = "શુભ લગ્ન સ્થળ";
  let venueAddress = "";
  let foundVenueFromCol = false;
  if (allPagesData.length > 0) {
    for (const pData of allPagesData) {
      for (const colTxt of [pData.rightColText, pData.leftColText]) {
        if (!colTxt) continue;
        const colLines = colTxt.split("\n").map(s => cleanExtractedGujaratiText(s)).filter(Boolean);
        const vIdx = colLines.findIndex(l => l.includes("શુભ લગ્ન સ્થળ"));
        if (vIdx >= 0 && colLines[vIdx + 1]) {
          venueName = colLines[vIdx + 1].replace(/^\(|\)$/g, "").trim();
          foundVenueFromCol = true;
          break;
        }
      }
      if (foundVenueFromCol) break;
    }
  }
  if (!foundVenueFromCol) {
    const shubhLagnaIdx = lines.findIndex(l => l.includes("શુભ લગ્ન સ્થળ"));
    if (shubhLagnaIdx >= 0 && lines[shubhLagnaIdx + 1]) {
      venueName = lines[shubhLagnaIdx + 1].replace(/^\(|\)$/g, "").trim();
    } else {
      const venueLine = lines.find(l => l.includes("પાર્ટી પ્લોટ") || l.includes("લગ્નોત્સવ") || l.includes("વાડી") || l.includes("હોલ") || l.includes("બેન્ક્વેટ"));
      if (venueLine && venueLine.length < 60) venueName = venueLine.replace(/^\(|\)$/g, "").trim();
    }
  }
  const muLine = lines.find(l => l.includes("મુ."));
  const taLine = lines.find(l => l.includes("તા.") && (l.includes("જિ.") || l.includes("જી.")));
  if (muLine && taLine && muLine !== taLine) {
    venueAddress = `${muLine}, ${taLine}`;
  } else if (muLine || taLine) {
    venueAddress = (muLine || taLine).replace(/^\(|\)$/g, "").trim();
  }

  // Populate Form Inputs
  const setVal = (id, val) => { const el = document.getElementById(id); if (el && val !== undefined) el.value = val; };
  setVal("inputGroomName", groom);
  setVal("inputGroomFullName", groomFull);
  setVal("inputBrideName", bride);
  setVal("inputBrideFullName", brideFull);
  setVal("inputInvitationSide", detectedSide);
  setVal("inputTitle", baseTitle);
  if (!currentEditingWedding) setVal("inputSlug", dynamicSlug);
  setVal("inputOpeningQuote", openingQuote);
  setVal("inputMainMessage", mainMessage);
  setVal("inputClosingMessage", closingMessage);
  setVal("inputVenueName", venueName);
  setVal("inputVenueAddress", venueAddress || "");
  setVal("inputWeddingDate", isoWeddingDate || "");

  const methodNote = opts.usedNativePdfText
    ? "તમારી PDF માંથી સીધું જ ૧૦૦% શુદ્ધ Unicode લખાણ વંચાયું છે!"
    : "તમારી ફાઈલ Best LSTM High-HD OCR થી સ્કેન થઈ છે.";

  alert(`🎉 અભિનંદન! કંકોત્રીની વિગતો (${detectedSide === "bride" ? bride + " & " + groom + " - કન્યાપક્ષ" : groom + " & " + bride + " - વરપક્ષ"}) આપોઆપ ભરાઈ ગઈ છે!\n\n${methodNote}\n\n💡 બધું ચેક કરીને 'સાચવો' બટન દબાવો.`);
}

function closeOcrModal() {
  document.getElementById("ocrResultModal").classList.remove("active");
}

function reparseFromOcrModal() {
  const edited = document.getElementById("ocrExtractedText").value;
  if (!edited || !edited.trim()) {
    alert("કૃપા કરીને પહેલા કંકોત્રીનું લખાણ ટાઈપ અથવા પેસ્ટ કરો.");
    return;
  }
  const cleaned = cleanExtractedGujaratiText(edited);
  lastExtractedRawText = cleaned;
  smartParseAndAutoFill(cleaned, { usedNativePdfText: false, allPagesData: [] });
  closeOcrModal();
}

function applyOcrToFamily() {
  const extracted = document.getElementById("ocrExtractedText").value;
  if (!extracted.trim()) return;

  // Add a new family block with extracted text
  familyItemsState.push({
    id: "f_" + Date.now(),
    category: "સ્નેહાધીન",
    village: "",
    namesText: extracted
  });

  renderFamilyRepeater();
  closeOcrModal();

  // Switch to Family tab automatically
  const tabBtn = document.querySelector('[data-tab="tabFamily"]');
  if (tabBtn) tabBtn.click();

  alert("સ્કેન કરેલા નામો પરિવારજનોની યાદીમાં ઉમેરાઈ ગયા છે!");
}
async function fetchGoogleGujarati(text) {
  if (!text || !text.trim()) return text;
  try {
    const response = await fetch(`https://inputtools.google.com/request?text=${encodeURIComponent(text)}&itc=gu-t-i0-und&num=3`);
    if (response.ok) {
      const data = await response.json();
      if (data && data[0] === "SUCCESS" && data[1] && data[1][0] && data[1][0][1]) {
        return data[1][0][1][0]; // Most accurate 100% Gujarati candidate
      }
    }
  } catch (e) {
    console.warn("Google transliteration fallback to local:", e);
  }
  return transliterateToGujarati(text);
}

async function autoSuggestGujarati(elementId) {
  const el = document.getElementById(elementId);
  if (!el || !el.value.trim()) return;

  const val = el.value.trim();
  if (/[\u0A80-\u0AFF]/.test(val)) return;

  const converted = await fetchGoogleGujarati(val);
  if (converted && converted !== val) {
    const ok = confirm(`💡 ગુજરાતી સુઝાવ:\n"${val}" ને બદલે:\n"${converted}"\n\nશું તમે આ સાચું ગુજરાતી રાખવા માંગો છો?`);
    if (ok) {
      el.value = converted;
    }
  }
}

async function suggestFieldGuj(inputEl) {
  if (!inputEl || !inputEl.value.trim()) return;
  const val = inputEl.value.trim();
  if (/[\u0A80-\u0AFF]/.test(val)) return;
  const converted = await fetchGoogleGujarati(val);
  if (converted && converted !== val) {
    if (confirm(`💡 ગુજરાતી સુઝાવ:\n"${converted}" રાખવું છે?`)) {
      inputEl.value = converted;
    }
  }
}

async function suggestEventGuj(index, val) {
  if (!val || /[\u0A80-\u0AFF]/.test(val)) return;
  const converted = await fetchGoogleGujarati(val);
  if (converted && converted !== val) {
    if (confirm(`💡 પ્રસંગનું ગુજરાતી સુઝાવ:\n"${converted}" રાખવું છે?`)) {
      eventItemsState[index].name = converted;
      renderEventsRepeater();
    }
  }
}

async function suggestNamesGuj(index, textareaEl) {
  const val = textareaEl.value;
  if (!val.trim() || /[\u0A80-\u0AFF]/.test(val)) return;
  const converted = await fetchGoogleGujarati(val);
  if (converted && converted !== val) {
    if (confirm(`💡 નામોનું સાચું ગુજરાતી સુઝાવ:\n"${converted}" રાખવું છે?`)) {
      textareaEl.value = converted;
      familyItemsState[index].namesText = converted;
      familyItemsState[index].names = converted;
    }
  }
}

// Full Phonetic Gujarati Transliteration Engine (No half-English anywhere)
function transliterateToGujarati(text) {
  if (!text) return "";
  let s = text.trim();

  // Common titles & prefixes
  s = s.replace(/\bchi\b\.?/gi, "ચિ. ");
  s = s.replace(/\basou\b\.?/gi, "અ.સૌ. ");
  s = s.replace(/\bshree\b\.?/gi, "શ્રી ");
  s = s.replace(/\bshri\b\.?/gi, "શ્રી ");
  s = s.replace(/\bsw\b\.?/gi, "સ્વ. ");
  s = s.replace(/\band\b/gi, "અને");

  // Word-level common replacements
  const wordMap = {
    "dinesh": "દિનેશ", "dineshbhai": "દિનેશભાઈ",
    "kalu": "કાળુ", "kalubhai": "કાળુભાઈ",
    "ishwar": "ઈશ્વર", "ishwarbhai": "ઈશ્વરભાઈ",
    "darshan": "દર્શન", "darshankumar": "દર્શનકુમાર",
    "dhruvika": "ધ્રુવિકા", "dhruvikaben": "ધ્રુવિકાબેન",
    "vaishali": "વૈશાલી", "vaishaliben": "વૈશાલીબેન",
    "devaiya": "દેવૈયા", "golani": "ગોલાણી", "patel": "પટેલ", "shah": "શાહ",
    "pratik": "પ્રતિક", "rina": "રીના", "meet": "મિત", "hetal": "હેતલ",
    "jay": "જય", "kinjal": "કિંજલ", "nagnesh": "નાગણેશ",
    "bhai": "ભાઈ", "ben": "બેન", "kumar": "કુમાર",
    "lallu": "લલ્લુ", "lallubhai": "લલ્લુભાઈ",
    "bharat": "ભરત", "bharatbhai": "ભરતભાઈ",
    "dhansukh": "ધનસુખ", "dhansukhbhai": "ધનસુખભાઈ",
    "dharamshi": "ધરમશી", "dharamshibhai": "ધરમશીભાઈ",
    "italiya": "ઇટાલીયા", "lathiya": "લાઠીયા",
    "parents": "માતા - પિતા", "mata": "માતા", "pita": "પિતા",
    "father": "પિતાશ્રી", "mother": "માતાશ્રી",
    "brother": "ભાઈ", "sister": "બહેન",
    "party": "પાર્ટી", "plot": "પ્લોટ", "hall": "હોલ", "road": "રોડ"
  };

  const words = s.split(/(\s+)/);
  return words.map(w => {
    const clean = w.toLowerCase().replace(/[^a-z]/g, "");
    if (wordMap[clean]) {
      return wordMap[clean];
    }
    // If not in wordMap, perform letter-by-letter phonetic conversion
    return convertPhonetic(w);
  }).join("");
}

function convertPhonetic(word) {
  if (!word || /[\u0A80-\u0AFF]/.test(word)) return word;

  let str = word.toLowerCase();

  // Multi-character consonants
  const multi = [
    ["shh", "ષ"], ["ksh", "ક્ષ"], ["gny", "જ્ઞ"], ["dny", "જ્ઞ"],
    ["kh", "ખ"], ["gh", "ઘ"], ["ch", "ચ"], ["chh", "છ"],
    ["jh", "ઝ"], ["th", "થ"], ["dh", "ધ"], ["ph", "ફ"],
    ["bh", "ભ"], ["sh", "શ"]
  ];

  for (const [m, g] of multi) {
    str = str.split(m).join(g);
  }

  // Single consonants
  const singles = {
    "k": "ક", "g": "ગ", "j": "જ", "t": "ત", "d": "દ", "n": "ન",
    "p": "પ", "f": "ફ", "b": "બ", "m": "મ", "y": "ય", "r": "ર",
    "l": "લ", "v": "વ", "w": "વ", "s": "સ", "h": "હ"
  };

  let res = "";
  for (let i = 0; i < str.length; i++) {
    const ch = str[i];
    if (singles[ch]) {
      res += singles[ch];
    } else if (ch === "a" || ch === "e" || ch === "i" || ch === "o" || ch === "u") {
      // vowel endings
      if (ch === "i" || ch === "e") res += "ી";
      else if (ch === "u" || ch === "o") res += "ુ";
      else if (ch === "a" && i > 0 && i < str.length - 1) res += "ા";
    } else {
      res += ch;
    }
  }

  // Fix common trailing patterns
  res = res.replace(/બહાઈ/g, "ભાઈ");
  res = res.replace(/બહેન/g, "બેન");
  return res || word;
}

function translateEnglishToGuj(str) {
  let lower = str.toLowerCase().trim();
  if (GUJ_DICT[lower]) return GUJ_DICT[lower];

  return transliterateToGujarati(str);
}
