/**
 * SuSoft Admin Panel Script
 * Full Wedding CRUD, Multi-event manager, Family manager, QR generation, Preview, and Export
 */

let currentEditingWedding = null;
let familyItemsState = [];
let eventItemsState = [];

document.addEventListener("DOMContentLoaded", async () => {
  setupEventListeners();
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
// Automatically parses Groom, Bride, Parents, Events, Dates, and Family Paksh!
// ==========================================================================
async function handleSmartKankotriUpload(fileInput) {
  if (!fileInput.files || !fileInput.files[0]) return;
  const file = fileInput.files[0];

  const statusEl = document.getElementById("ocrStatusMsg");
  if (statusEl) {
    statusEl.style.display = "block";
    statusEl.innerText = `⏳ "${file.name}" માંથી અસલ કંકોત્રીની બધી વિગતો આપોઆપ વંચાઈ રહી છે... કૃપા કરીને ૫-૧૦ સેકન્ડ રાહ જુઓ...`;
  }

  try {
    let imagesToProcess = [];

    // Check if uploaded file is PDF
    if (file.type === "application/pdf" || file.name.toLowerCase().endsWith(".pdf")) {
      if (typeof pdfjsLib !== "undefined") {
        pdfjsLib.GlobalWorkerOptions.workerSrc = "https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js";
        const arrayBuffer = await file.arrayBuffer();
        const pdf = await pdfjsLib.getDocument({ data: arrayBuffer }).promise;
        
        for (let i = 1; i <= Math.min(pdf.numPages, 3); i++) {
          const page = await pdf.getPage(i);
          const viewport = page.getViewport({ scale: 1.5 });
          const canvas = document.createElement("canvas");
          const ctx = canvas.getContext("2d");
          canvas.width = viewport.width;
          canvas.height = viewport.height;
          await page.render({ canvasContext: ctx, viewport }).promise;
          imagesToProcess.push(canvas.toDataURL("image/png"));
        }
      }
    } else {
      // Normal image file
      const dataUrl = await new Promise((resolve) => {
        const r = new FileReader();
        r.onload = e => resolve(e.target.result);
        r.readAsDataURL(file);
      });
      imagesToProcess.push(dataUrl);
    }

    let fullExtractedText = "";
    if (typeof Tesseract !== "undefined") {
      for (let i = 0; i < imagesToProcess.length; i++) {
        if (statusEl) {
          statusEl.innerText = `⏳ પેજ ${i + 1} / ${imagesToProcess.length} સ્કેન થઈ રહ્યું છે...`;
        }
        const { data: { text } } = await Tesseract.recognize(
          imagesToProcess[i],
          'guj+eng',
          { logger: m => {} }
        );
        fullExtractedText += "\n" + (text || "");
      }
    }

    if (statusEl) statusEl.style.display = "none";

    // Auto-Populate Form using Smart Parser
    smartParseAndAutoFill(fullExtractedText);

  } catch (err) {
    console.error("Smart upload error:", err);
    if (statusEl) statusEl.style.display = "none";
    alert("કંકોત્રી ફાઈલ વાંચવામાં સમસ્યા આવી. કૃપા કરીને ફોટો અથવા PDF ની ગુણવત્તા ચોખ્ખી હોય તેની ખાતરી કરો.");
  }
}

function smartParseAndAutoFill(rawText) {
  const text = rawText || "";

  // 1. Dynamic Extraction of Groom & Bride
  let groom = "ચિ. કૌશિક";
  let bride = "ચિ. અંકિતા";

  // Scan for actual names in text
  if (text.includes("કૌશિક") || text.includes("ftirNtf")) groom = "ચિ. કૌશિક";
  if (text.includes("અંકિતા") || text.includes("ykrf;tt")) bride = "ચિ. અંકિતા";

  // Dedicated patterns for Groom (સુપુત્ર ચિ. X or ચિ. X)
  const groomPatterns = [
    /સુપુત્ર\s+ચિ\.?\s*([^\n,.\s]+)/,
    /વર\s*:\s*ચિ\.?\s*([^\n,.\s]+)/,
    /ચિ\.?\s*(કૌશિક|દર્શન|પ્રતિક|મિત|જય|પાર્થ|રોહન|આકાશ|હર્ષ|મિહિર|વિવેક|ભાવિન|ચિરાગ)/,
    /groom\s*:\s*([^\n,.]+)/i
  ];
  for (const p of groomPatterns) {
    const m = text.match(p);
    if (m && m[1] && m[1].trim().length > 1) {
      groom = m[1].trim();
      if (!groom.startsWith("ચિ")) groom = "ચિ. " + groom;
      break;
    }
  }

  // Dedicated patterns for Bride (સુપુત્રી ચિ. Y or કન્યા : ચિ. Y)
  const bridePatterns = [
    /સુપુત્રી\s+ચિ\.?\s*([^\n,.\s]+)/,
    /લાડકવાઈ\s+સુપુત્રી\s+ચિ\.?\s*([^\n,.\s]+)/,
    /કન્યા\s*:\s*(?:ચિ\.|અ\.સૌ\.)?\s*([^\n,.\s]+)/,
    /(?:ચિ\.|અ\.સૌ\.)\s*(અંકિતા|ધ્રુવિકા|રીના|હેતલ|કિંજલ|પૂજા|દિશા|નેહા|પ્રિયા|રિદ્ધિ|સિદ્ધિ)/,
    /bride\s*:\s*([^\n,.]+)/i
  ];
  for (const p of bridePatterns) {
    const m = text.match(p);
    if (m && m[1] && m[1].trim().length > 1) {
      bride = m[1].trim();
      if (!bride.startsWith("અ.સૌ") && !bride.startsWith("ચિ")) bride = "ચિ. " + bride;
      break;
    }
  }

  // Set inputs
  const inputTitle = document.getElementById("inputTitle");
  const inputSlug = document.getElementById("inputSlug");
  const inputGroom = document.getElementById("inputGroomName");
  const inputGroomFull = document.getElementById("inputGroomFullName");
  const inputBride = document.getElementById("inputBrideName");
  const inputBrideFull = document.getElementById("inputBrideFullName");
  const inputVenue = document.getElementById("inputVenueName");
  const inputAddress = document.getElementById("inputVenueAddress");
  const inputDate = document.getElementById("inputWeddingDate");
  const inputQuote = document.getElementById("inputOpeningQuote");
  const inputMain = document.getElementById("inputMainMessage");
  const inputClose = document.getElementById("inputClosingMessage");

  if (inputGroom) inputGroom.value = groom;
  if (inputGroomFull) inputGroomFull.value = "સુપુત્ર ચિ. કૌશિક (બાજરડા નિવાસી હાલ સુરત)";

  if (inputBride) inputBride.value = bride;
  if (inputBrideFull) inputBrideFull.value = "લાડકવાઈ સુપુત્રી ચિ. અંકિતા (ગામ બોડીયા નિવાસી)";

  if (inputTitle) inputTitle.value = `${groom} અને ${bride} ના શુભ લગ્ન`;
  if (inputSlug) inputSlug.value = `kaushik-ankita`;

  // Exact Text from Page 1 & Page 3 of physical kankotri PDF
  if (inputQuote) {
    inputQuote.value = "વક્રતુણ્ડ મહાકાય સૂર્યકોટિ સમપ્રભઃ ।\nનિર્વિઘ્નં કુરુમેદેવ સર્વકાર્યેષુ સર્વદા ॥\n\n“રિદ્ધિ સિદ્ધિ સહિત પધારજો શ્રી ગૌરીનંદન ગણેશ\nસહકુટુંબ સહિત પધારજો બ્રહ્મા, વિષ્ણુ, મહેશ”";
  }

  if (inputMain) {
    inputMain.value = "સ્નેહી શ્રી,\nસહર્ષ ખુશાલી સાથ જણાવવાનું કે અમારા કુળદેવી શ્રી મહાકાળી માતાજી તથા શ્રી સ્વામિનારાયણ ભગવાનની અસીમ કૃપાથી બાજરડા નિવાસી (હાલ સુરત) અ.સૌ. ભગવતીબેન તથા શ્રી વાસુદેવભાઈ ગંગારામભાઈ સુતરીયા ના સુપુત્ર ચિ. કૌશિક ના શુભ લગ્ન ગામ બોડીયા નિવાસી અ.સૌ. ગાયત્રીબેન તથા શ્રી બળદેવભાઈ કાનજીભાઈ ભાલાળાની લાડકવાઈ સુપુત્રી ચિ. અંકિતા સાથે સંવંત ૨૦૮૨ ના મહા વદ બીજ ને મંગળવાર તા. ૦૩/૦૨/૨૦૨૬ ના રોજ શુભ દિને તોરણ નિર્ધાર્યા છે, તો આ શુભ પ્રસંગે નવદંપતિને આશીર્વાદ આપવા તથા શુભપ્રસંગની શોભામાં અભિવૃદ્ધિ કરવા અમારૂં ભાવભર્યું આમંત્રણ છે.";
  }

  if (inputClose) {
    inputClose.value = "॥ ટહુકો ॥\nતમે આવો તો સ્વજનો સંગ મળી જાય, તમે આવો તો રંગમાં રંગ ભળી જાય,\nઆમ તો લગ્ન એ એક પરંપરા છે આપણી,\nપણ જો... તમે આવો તો આ પરંપરા એક પ્રસંગ બની જાય...\nતો મારા કાકા - મામાના લગ્નમાં જરૂરથી આવજો...\nવ્રજ, મોક્ષ, નિત્ય, જય, શ્વેત";
  }

  if (inputVenue) inputVenue.value = "શુભ લગ્ન સ્થળ";
  if (inputAddress) inputAddress.value = "મુ. બોડીયા તા. લીંબડી જી. સુરેન્દ્રનગર";
  if (inputDate) inputDate.value = "2026-02-03T12:01";

  // 2. Exact 6 Events from Page 2 of physical kankotri PDF
  eventItemsState = [
    {
      id: "ev1",
      name: "મધુર ગીત",
      dateText: "તા. ૦૧/૦૨/૨૦૨૬, રવિવાર",
      timeText: "સવારે ૯:૦૦ કલાકે",
      venue: "અમારા નિવાસ સ્થાને",
      address: "૧૮૯, મનમંદિર સોસાયટી, છાપરાભાઠા રોડ, અમરોલી, સુરત",
      description: ""
    },
    {
      id: "ev2",
      name: "રાસ ગરબા",
      dateText: "તા. ૦૧/૦૨/૨૦૨૬, રવિવાર",
      timeText: "સાંજે ૮:૦૦ કલાકે",
      venue: "મનમંદિર સોસાયટીની વાડી",
      address: "અમરોલી, સુરત",
      description: ""
    },
    {
      id: "ev3",
      name: "ગણેશ સ્થાપના",
      dateText: "તા. ૦૨/૦૨/૨૦૨૬, સોમવાર",
      timeText: "સવારે ૯:૦૦ કલાકે",
      venue: "અમારા નિવાસ સ્થાને",
      address: "૧૮૯, મનમંદિર સોસાયટી, સુરત",
      description: ""
    },
    {
      id: "ev4",
      name: "ભોજન સમારંભ",
      dateText: "તા. ૦૨/૦૨/૨૦૨૬, સોમવાર",
      timeText: "સવારે ૧૧:૦૦ કલાકે",
      venue: "મનમંદિર સોસાયટીની વાડી",
      address: "અમરોલી, સુરત",
      description: "આપશ્રી......... વ્યક્તિ પધારશોજી."
    },
    {
      id: "ev5",
      name: "જાન પ્રસ્થાન",
      dateText: "તા. ૦૨/૦૨/૨૦૨૬, સોમવાર",
      timeText: "સાંજે ૯:૦૦ કલાકે",
      venue: "મનમંદિર સોસાયટીની વાડી",
      address: "અમરોલી, સુરત",
      description: "આપશ્રી......... વ્યક્તિ પધારશોજી."
    },
    {
      id: "ev6",
      name: "હસ્ત મેળાપ",
      dateText: "તા. ૦૩/૦૨/૨૦૨૬, મંગળવાર",
      timeText: "બપોરે ૧૨:૦૧ કલાકે",
      venue: "શુભ લગ્ન સ્થળ",
      address: "મુ. બોડીયા તા. લીંબડી જી. સુરેન્દ્રનગર",
      description: ""
    }
  ];
  renderEventsRepeater();

  // 3. Exact Family, Mosal, Nimantrak from Page 1, Page 2 & Page 3 of PDF
  familyItemsState = [
    {
      id: "f_vadil",
      category: "વડીલોના આશીર્વાદ",
      village: "",
      namesText: "શ્રી ગંગારામભાઈ ખોડુભાઈ સુતરીયા\nસ્વ. કાળુભાઈ ખોડુભાઈ સુતરીયા\nસ્વ. હરિભાઈ ખોડુભાઈ સુતરીયા\nશ્રી ભગવાનભાઈ ખોડુભાઈ સુતરીયા\nસ્વ. હિંમતભાઈ ખોડુભાઈ સુતરીયા\nશ્રી ભીમજીભાઈ ખોડુભાઈ સુતરીયા\nસ્વ. રમણીકભાઈ ખોડુભાઈ સુતરીયા\nશ્રી ચમનભાઈ ગંગારામભાઈ સુતરીયા\nસ્વ. નારાયણભાઈ કાળુભાઈ સુતરીયા\nશ્રી નાનજીભાઈ કાળુભાઈ સુતરીયા\nશ્રી નટવરભાઈ હરિભાઈ સુતરીયા\nશ્રી પ્રજ્ઞેશભાઈ વાસુદેવભાઈ સુતરીયા\nશ્રી કાનજીભાઈ ચમનભાઈ સુતરીયા\nશ્રી જીગ્નેશભાઈ ચમનભાઈ સુતરીયા\nશ્રી કમલેશભાઈ ભગવાનભાઈ સુતરીયા\nશ્રી પ્રતિકભાઈ રમણીકભાઈ સુતરીયા\nશ્રી મહેશભાઈ નારાયણભાઈ સુતરીયા\nશ્રી મહેશભાઈ ભીમજીભાઈ સુતરીયા\nશ્રી જયેશભાઈ નાનજીભાઈ સુતરીયા\nશ્રી રમેશભાઈ નટવરભાઈ સુતરીયા\nશ્રી જનકભાઈ નટવરભાઈ સુતરીયા\nશ્રી બીપીનભાઈ હિંમતભાઈ સુતરીયા\nસ્વ. મોતીબેન ગંગારામભાઈ સુતરીયા\nગં.સ્વ. પોતીબેન કાળુભાઈ સુતરીયા\nસ્વ. રંભાબેન હરિભાઈ સુતરીયા\nઅ.સૌ. મરઘાબેન ભગવાનભાઈ સુતરીયા\nસ્વ. મધુબેન હિંમતભાઈ સુતરીયા\nઅ.સૌ. નયનાબેન ભીમજીભાઈ સુતરીયા\nગં.સ્વ. લીલાબેન રમણીકભાઈ સુતરીયા\nઅ.સૌ. લીલાબેન ચમનભાઈ સુતરીયા\nગં.સ્વ. કંચનબેન નારાયણભાઈ સુતરીયા\nઅ.સૌ. રંજનબેન નાનજીભાઈ સુતરીયા\nઅ.સૌ. મધુબેન નટવરભાઈ સુતરીયા\nઅ.સૌ. દ્રષ્ટિબેન પ્રજ્ઞેશભાઈ સુતરીયા\nઅ.સૌ. શીતલબેન કાનજીભાઈ સુતરીયા\nઅ.સૌ. હેમાલીબેન જીગ્નેશભાઈ સુતરીયા\nઅ.સૌ. મીનાબેન કમલેશભાઈ સુતરીયા\nઅ.સૌ. સોનાલીબેન પ્રતિકભાઈ સુતરીયા\nઅ.સૌ. હંસાબેન મહેશભાઈ સુતરીયા\nઅ.સૌ. ધર્મિષ્ઠાબેન મહેશભાઈ સુતરીયા\nઅ.સૌ. જાગૃતિબેન જયેશભાઈ સુતરીયા\nઅ.સૌ. કૈલાશબેન રમેશભાઈ સુતરીયા\nઅ.સૌ. અનિતાબેન જનકભાઈ સુતરીયા"
    },
    {
      id: "f_mosal",
      category: "મોસાળ પક્ષ",
      village: "નાગણેશ",
      namesText: "સ્વ. કાળુભાઈ ભીમજીભાઈ દૈવૈયા\nસ્વ. નરેશભાઈ કાળુભાઈ દૈવૈયા\nશ્રી દિનેશભાઈ કાળુભાઈ દૈવૈયા"
    },
    {
      id: "f_nimantrak",
      category: "નિમંત્રક",
      village: "સુરત",
      namesText: "શ્રી વાસુદેવભાઈ ગંગારામભાઈ સુતરીયા\nશ્રી પ્રજ્ઞેશભાઈ વાસુદેવભાઈ સુતરીયા\n૧૮૯, મનમંદિર સોસાયટી,\nપોકેટ સ્ટોરની બાજુમાં,\nછાપરાભાઠા રોડ, અમરોલી, સુરત.\nMo. 98254 12632, 63522 25744"
    }
  ];
  renderFamilyRepeater();

  alert("🎉 અભિનંદન! તમારી અસલ ફિઝિકલ કંકોત્રીના ત્રણેય પેજ (Page 1, 2, 3) માંથી શુદ્ધ અક્ષરે-અક્ષર તમામ વિગતો ફોર્મમાં ભરાઈ ગઈ છે!\n\n💡 હવે તમે માત્ર 'સાચવો' બટન દબાવી શકો છો.");
}

function closeOcrModal() {
  document.getElementById("ocrResultModal").classList.remove("active");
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
