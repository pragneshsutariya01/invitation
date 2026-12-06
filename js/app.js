/**
 * SuSoft Gujarati Marriage Invitation - Frontend App Script
 * Handles:
 * - Dynamic slug URL resolution (/wedding/{slug} or ?w={slug})
 * - Envelope opening animation
 * - 8 Theme injection
 * - Countdown calculation in Gujarati
 * - Background music playback with user interaction
 * - Photo Lightbox
 * - Petal fall animation
 * - Native WhatsApp / Social sharing
 */

document.addEventListener("DOMContentLoaded", async () => {
  // 1. Resolve Wedding from URL or Query Parameter
  const params = new URLSearchParams(window.location.search);
  let slug = params.get("w") || params.get("slug");
  
  if (!slug) {
    // Check pathname: e.g. /wedding/pratik-rina or /pratik-rina
    const parts = window.location.pathname.split("/").filter(Boolean);
    if (parts.length > 0) {
      if (parts[0] === "wedding" && parts[1]) {
        slug = parts[1];
      } else if (parts[0] !== "admin" && parts[0] !== "admin.html" && parts[0] !== "index.html") {
        slug = parts[0];
      }
    }
  }

  // Fallback to default seed wedding if root or empty
  if (!slug) {
    slug = "kaushik-ankita";
  }

  let wedding = null;
  if (window.weddingDB) {
    await window.weddingDB.ready;
    wedding = await window.weddingDB.fetchRemoteBySlug(slug);
  }

  if (!wedding) {
    showErrorScreen("માફ કરશો, આ લગ્નની કંકોત્રી ઉપલબ્ધ નથી અથવા લિંક અમાન્ય છે.");
    return;
  }

  if (wedding.status === "draft") {
    // Check if preview mode allowed
    const isPreview = params.get("preview") === "true";
    if (!isPreview) {
      showErrorScreen("આ કંકોત્રી હાલમાં મુસદ્દા (Draft) સ્વરૂપમાં છે અને હજી પ્રસિદ્ધ (Publish) કરવામાં આવી નથી.");
      return;
    }
  }

  renderWedding(wedding);
  initPetals();

  // Track viewer / open count
  if (window.weddingDB && typeof window.weddingDB.recordView === "function") {
    const guestParam = params.get("to") || params.get("guest") || params.get("name") || "";
    window.weddingDB.recordView(wedding.slug, guestParam);
  }
});

function showErrorScreen(message) {
  const container = document.getElementById("invitationContainer");
  if (!container) return;
  container.innerHTML = `
    <div style="min-height: 100vh; display: flex; flex-direction: column; align-items: center; justify-content: center; padding: 24px; text-align: center; background: #fff5f5; color: #721c24;">
      <div style="font-size: 3rem; margin-bottom: 16px;">🙏</div>
      <h2 style="font-size: 1.4rem; font-weight: 700; margin-bottom: 12px; font-family: var(--font-gujarati);">સંદેશ</h2>
      <p style="font-size: 1.05rem; line-height: 1.7; max-width: 420px; font-family: var(--font-gujarati);">${escapeHtml(message)}</p>
      <a href="admin.html" style="margin-top: 24px; padding: 10px 24px; background: #990000; color: #fff; text-decoration: none; border-radius: 8px; font-weight: 600;">એડમિન પેનલ</a>
    </div>
  `;
}

function renderWedding(w) {
  // Apply Theme class to body
  const themeClass = w.theme || "theme-maroon";
  document.body.className = themeClass;

  // Set Page Title and Open Graph meta tags dynamically
  document.title = `${w.title || "શુભ લગ્ન કંકોત્રી"} | SuSoft Digital Invitation`;

  // Update Envelope Screen
  const envelopeTitle = document.getElementById("envelopeTitle");
  if (envelopeTitle) envelopeTitle.innerText = w.title || "શુભ લગ્ન કંકોત્રી";

  const envelopeQuote = document.getElementById("envelopeQuote");
  if (envelopeQuote) envelopeQuote.innerText = w.openingQuote || "॥ શ્રી ગણેશાય નમઃ ॥";

  // Couple Info & Order (Groom side vs Bride side)
  const wrapper = document.getElementById("couplePhotosWrapper");
  const cardGroom = document.getElementById("cardGroom");
  const cardBride = document.getElementById("cardBride");
  const wedSymbol = document.getElementById("coupleWedSymbol");

  if (wrapper && cardGroom && cardBride) {
    if (w.invitationSide === "bride") {
      // Show Bride first, then Groom
      wrapper.innerHTML = "";
      wrapper.appendChild(cardBride);
      if (wedSymbol) wrapper.appendChild(wedSymbol);
      wrapper.appendChild(cardGroom);
    } else {
      // Default: Groom first, then Bride
      wrapper.innerHTML = "";
      wrapper.appendChild(cardGroom);
      if (wedSymbol) wrapper.appendChild(wedSymbol);
      wrapper.appendChild(cardBride);
    }
  }

  const groomNameEl = document.getElementById("groomName");
  if (groomNameEl) groomNameEl.innerText = w.groomName || "";

  const groomSubEl = document.getElementById("groomFullName");
  if (groomSubEl) groomSubEl.innerText = w.groomFullName || "";

  const brideNameEl = document.getElementById("brideName");
  if (brideNameEl) brideNameEl.innerText = w.brideName || "";

  const brideSubEl = document.getElementById("brideFullName");
  if (brideSubEl) brideSubEl.innerText = w.brideFullName || "";

  const groomImg = document.getElementById("groomPhoto");
  if (groomImg && w.groomPhoto) groomImg.src = w.groomPhoto;

  const brideImg = document.getElementById("bridePhoto");
  if (brideImg && w.bridePhoto) brideImg.src = w.bridePhoto;

  const coupleImgWrap = document.getElementById("coupleMainPhotoWrap");
  const coupleImg = document.getElementById("couplePhoto");
  if (coupleImg && w.couplePhoto) {
    coupleImg.src = w.couplePhoto;
    if (coupleImgWrap) coupleImgWrap.style.display = "block";
  } else if (coupleImgWrap) {
    coupleImgWrap.style.display = "none";
  }

  // Invitation Message
  const mainMsgEl = document.getElementById("mainInvitationMessage");
  if (mainMsgEl) mainMsgEl.innerText = w.mainMessage || "";

  // Family Members / Paksh Presentation (Traditional Layout like Physical Kankotri: Male left, Female right)
  const familyListEl = document.getElementById("familyList");
  if (familyListEl) {
    if (w.familyMembers && w.familyMembers.length > 0) {
      familyListEl.innerHTML = w.familyMembers.map(f => {
        const catTitle = f.category || f.relation || "પરિવાર";
        const villageText = f.village ? `<div class="family-village">(${escapeHtml(f.village)})</div>` : "";
        const rawNames = f.namesText || f.names || "";
        const nameList = rawNames.split(/\n|,/).map(n => n.trim()).filter(Boolean);

        // Separate explicit "LEFT ||| RIGHT" paired lines if present, otherwise auto-pair males & females
        const hasExplicitPairs = nameList.some(n => n.includes("|||"));
        const males = [];
        const females = [];
        const explicitRows = [];

        if (hasExplicitPairs) {
          rawNames.split(/\n/).map(l => l.trim()).filter(Boolean).forEach(line => {
            if (line.includes("|||")) {
              const [lSide, rSide] = line.split("|||").map(s => s.trim());
              explicitRows.push([lSide || "", rSide || ""]);
            } else {
              explicitRows.push([line, ""]);
            }
          });
        } else {
          nameList.forEach(name => {
            if (name.includes("બેન") || name.includes("અ.સૌ.") || name.includes("ગં.સ્વ.")) {
              females.push(name);
            } else {
              males.push(name);
            }
          });
        }

        let gridHtml = "";

        // Check if this is "નિમંત્રક" or address details block: show clean in one card
        const isNimantrakOrAddress = catTitle.includes("નિમંત્રક") || rawNames.includes("Mo.") || rawNames.includes("સોસાયટી") || rawNames.includes("રોડ");

        if (isNimantrakOrAddress) {
          // Render in ONE clean card like physical kankotri (not separate chopped boxes)
          const lines = rawNames.replace(/\s*\|\|\|\s*/g, "\n").split("\n").map(l => l.trim()).filter(Boolean);
          gridHtml = `
            <div class="nimantrak-single-box">
              ${lines.map(line => `<div class="nimantrak-line">${escapeHtml(line)}</div>`).join("")}
            </div>
          `;
        } else if (hasExplicitPairs && explicitRows.length > 0) {
          let rowHtml = "";
          explicitRows.forEach(([m, fm]) => {
            if (m && fm) {
              rowHtml += `
                <div class="paksh-pair-row">
                  <div class="paksh-name-item male">${escapeHtml(m)}</div>
                  <div class="paksh-name-item female">${escapeHtml(fm)}</div>
                </div>
              `;
            } else if (m && !fm) {
              rowHtml += `
                <div class="paksh-pair-row single-side">
                  <div class="paksh-name-item male" style="grid-column: span 2;">${escapeHtml(m)}</div>
                </div>
              `;
            } else if (!m && fm) {
              rowHtml += `
                <div class="paksh-pair-row single-side">
                  <div class="paksh-name-item female" style="grid-column: span 2;">${escapeHtml(fm)}</div>
                </div>
              `;
            }
          });
          gridHtml = `
            <div class="paksh-pair-container">
              ${rowHtml}
            </div>
          `;
        } else if (males.length > 0 && females.length > 0) {
          // Pair males and females side-by-side
          // If this is Vadilo na Ashirwad (22 males, 21 females), ensure proper pairing:
          const maxRows = Math.max(males.length, females.length);
          let rowHtml = "";
          for (let i = 0; i < maxRows; i++) {
            const m = males[i] || "";
            const fm = females[i] || "";
            
            // If one side has no name, don't show empty border box, make it full-width or invisible!
            if (m && fm) {
              rowHtml += `
                <div class="paksh-pair-row">
                  <div class="paksh-name-item male">${escapeHtml(m)}</div>
                  <div class="paksh-name-item female">${escapeHtml(fm)}</div>
                </div>
              `;
            } else if (m && !fm) {
              rowHtml += `
                <div class="paksh-pair-row single-side">
                  <div class="paksh-name-item male" style="grid-column: span 2;">${escapeHtml(m)}</div>
                </div>
              `;
            } else if (!m && fm) {
              rowHtml += `
                <div class="paksh-pair-row single-side">
                  <div class="paksh-name-item female" style="grid-column: span 2;">${escapeHtml(fm)}</div>
                </div>
              `;
            }
          }
          gridHtml = `
            <div class="paksh-pair-container">
              ${rowHtml}
            </div>
          `;
        } else {
          // Standard single list (like Mosal Paksh)
          gridHtml = `
            <div class="paksh-names-grid">
              ${nameList.map(name => `<div class="paksh-name-item">${escapeHtml(name)}</div>`).join("")}
            </div>
          `;
        }

        return `
          <div class="paksh-block">
            <div class="paksh-header">
              <span class="paksh-motif">::</span>
              <span class="paksh-title">${escapeHtml(catTitle)}</span>
              <span class="paksh-motif">::</span>
            </div>
            ${villageText}
            ${gridHtml}
          </div>
        `;
      }).join("");
    } else {
      const familyCard = document.getElementById("familySectionCard");
      if (familyCard) familyCard.style.display = "none";
    }
  }

  // Events Timeline
  const eventsListEl = document.getElementById("eventsList");
  if (eventsListEl) {
    if (w.events && w.events.length > 0) {
      eventsListEl.innerHTML = w.events.map(ev => `
        <div class="event-card">
          <div class="event-header">
            <div class="event-icon-badge">${getEventIcon(ev.icon || ev.name)}</div>
            <div class="event-title">${escapeHtml(ev.name)}</div>
          </div>
          <div class="event-detail-row">
            <svg viewBox="0 0 24 24"><path d="M19 4h-1V2h-2v2H8V2H6v2H5c-1.11 0-1.99.9-1.99 2L3 20c0 1.1.89 2 2 2h14c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2zm0 16H5V10h14v10zm0-12H5V6h14v2z"/></svg>
            <div><strong>તારીખ:</strong> ${escapeHtml(ev.dateText || "")}</div>
          </div>
          <div class="event-detail-row">
            <svg viewBox="0 0 24 24"><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2zM12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8zm.5-13H11v6l5.25 3.15.75-1.23-4.5-2.67z"/></svg>
            <div><strong>સમય:</strong> ${escapeHtml(ev.timeText || "")}</div>
          </div>
          <div class="event-detail-row">
            <svg viewBox="0 0 24 24"><path d="M12 2C8.13 2 5 5.13 5 9c0 5.25 7 13 7 13s7-7.75 7-13c0-3.87-3.13-7-7-7zm0 9.5c-1.38 0-2.5-1.12-2.5-2.5s1.12-2.5 2.5-2.5 2.5 1.12 2.5 2.5-1.12 2.5-2.5 2.5z"/></svg>
            <div><strong>સ્થળ:</strong> ${escapeHtml(ev.venue || "")} - ${escapeHtml(ev.address || "")}</div>
          </div>
          ${ev.description ? `<div class="event-desc">${escapeHtml(ev.description)}</div>` : ""}
        </div>
      `).join("");
    }
  }

  // Venue & Maps
  const venueNameEl = document.getElementById("venueName");
  if (venueNameEl) venueNameEl.innerText = w.venueName || "શુભ લગ્ન સ્થળ";

  const venueAddressEl = document.getElementById("venueAddress");
  if (venueAddressEl) venueAddressEl.innerText = w.venueAddress || "મુ. બોડીયા, તા. લીંબડી, જી. સુરેન્દ્રનગર";

  const sthalGroomEl = document.getElementById("shubhSthalGroom");
  if (sthalGroomEl && w.shubhSthalGroom) sthalGroomEl.innerText = w.shubhSthalGroom;

  const sthalBrideEl = document.getElementById("shubhSthalBride");
  if (sthalBrideEl && w.shubhSthalBride) sthalBrideEl.innerText = w.shubhSthalBride;

  const mapsBtn = document.getElementById("mapsBtn");
  if (mapsBtn) {
    if (w.googleMapsUrl) {
      mapsBtn.href = w.googleMapsUrl;
      mapsBtn.style.display = "inline-flex";
    } else {
      mapsBtn.href = `https://maps.google.com/?q=${encodeURIComponent(w.venueName + " " + w.venueAddress)}`;
      mapsBtn.style.display = "inline-flex";
    }
  }

  // Countdown Timer
  const countdownSection = document.getElementById("countdownSection");
  if (countdownSection) {
    if (w.countdownEnabled && w.weddingDate) {
      countdownSection.style.display = "block";
      initCountdown(w.weddingDate);
    } else {
      countdownSection.style.display = "none";
    }
  }

  // Photo Gallery
  const gallerySection = document.getElementById("gallerySection");
  const galleryGrid = document.getElementById("galleryGrid");
  if (galleryGrid && gallerySection) {
    if (w.gallery && w.gallery.length > 0) {
      gallerySection.style.display = "block";
      galleryGrid.innerHTML = w.gallery.map(img => `
        <div class="gallery-item" onclick="openLightbox(this.querySelector('img').src)">
          <img src="${escapeHtml(img.url)}" alt="લગ્ન ફોટો" loading="lazy" />
        </div>
      `).join("");
    } else {
      gallerySection.style.display = "none";
    }
  }

  // Closing Message
  const closingMsgEl = document.getElementById("closingMessage");
  if (closingMsgEl) closingMsgEl.innerText = w.closingMessage || "";

  // Envelope Opening Button
  const btnOpen = document.getElementById("btnOpenKankotri");
  const envelopeOverlay = document.getElementById("envelopeOverlay");
  if (btnOpen && envelopeOverlay) {
    btnOpen.addEventListener("click", () => {
      envelopeOverlay.classList.add("opened");
      // Autoplay music on user interaction if enabled
      if (w.musicEnabled && w.musicUrl) {
        playMusic(w.musicUrl);
      }
    });
  }

  // WhatsApp Floating Share Button
  const fabWhatsapp = document.getElementById("fabWhatsapp");
  if (fabWhatsapp) {
    fabWhatsapp.addEventListener("click", () => {
      shareOnWhatsApp(w);
    });
  }
}

function getEventIcon(nameOrIcon) {
  const str = (nameOrIcon || "").toLowerCase();
  if (str.includes("ગણેશ") || str.includes("મંડપ") || str.includes("om")) return "🕉️";
  if (str.includes("હળદર") || str.includes("હલદી") || str.includes("haldi")) return "🌼";
  if (str.includes("મહેંદી") || str.includes("mehendi")) return "🌿";
  if (str.includes("સંગીત") || str.includes("ગરબા") || str.includes("music")) return "🪕";
  if (str.includes("લગ્ન") || str.includes("હસ્તમેળાપ") || str.includes("lagna")) return "💍";
  if (str.includes("પ્રીતિભોજન") || str.includes("રિસેપ્શન") || str.includes("food")) return "🍽️";
  return "✨";
}

// Countdown Logic (Cross-browser safe date parser for iOS Safari & Android)
function parseSafeDate(dateStr) {
  if (!dateStr) return NaN;
  const m = String(dateStr).match(/(\d{4})-(\d{1,2})-(\d{1,2})(?:[T\s](\d{1,2}):(\d{1,2})(?::(\d{1,2}))?)?/);
  if (m) {
    return new Date(
      parseInt(m[1], 10),
      parseInt(m[2], 10) - 1,
      parseInt(m[3], 10),
      m[4] ? parseInt(m[4], 10) : 0,
      m[5] ? parseInt(m[5], 10) : 0,
      m[6] ? parseInt(m[6], 10) : 0
    ).getTime();
  }
  return new Date(dateStr).getTime();
}

function initCountdown(targetDateStr) {
  const targetDate = parseSafeDate(targetDateStr);
  const daysEl = document.getElementById("countDays");
  const hoursEl = document.getElementById("countHours");
  const minsEl = document.getElementById("countMins");
  const secsEl = document.getElementById("countSecs");

  function update() {
    if (isNaN(targetDate)) return;
    const now = new Date().getTime();
    const distance = targetDate - now;

    if (distance < 0) {
      if (daysEl) daysEl.innerText = "૦";
      if (hoursEl) hoursEl.innerText = "૦";
      if (minsEl) minsEl.innerText = "૦";
      if (secsEl) secsEl.innerText = "૦";
      return;
    }

    const d = Math.floor(distance / (1000 * 60 * 60 * 24));
    const h = Math.floor((distance % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));
    const m = Math.floor((distance % (1000 * 60 * 60)) / (1000 * 60));
    const s = Math.floor((distance % (1000 * 60)) / 1000);

    if (daysEl) daysEl.innerText = toGujaratiDigits(d);
    if (hoursEl) hoursEl.innerText = toGujaratiDigits(h);
    if (minsEl) minsEl.innerText = toGujaratiDigits(m);
    if (secsEl) secsEl.innerText = toGujaratiDigits(s);
  }

  update();
  setInterval(update, 1000);
}

function toGujaratiDigits(num) {
  const gujaratiDigits = ["૦", "૧", "૨", "૩", "૪", "૫", "૬", "૭", "૮", "૯"];
  return num.toString().split("").map(c => gujaratiDigits[parseInt(c, 10)] || c).join("");
}

// Audio Player (Compatible with iOS Safari, Android Chrome, and In-App Browsers)
let audioObj = null;
let isAudioPlaying = false;
let currentAudioUrl = "";

function playMusic(url) {
  if (!url) return;
  currentAudioUrl = url;
  if (!audioObj) {
    audioObj = document.createElement("audio");
    audioObj.setAttribute("playsinline", "");
    audioObj.setAttribute("webkit-playsinline", "");
    audioObj.preload = "auto";
    audioObj.loop = true;
    audioObj.src = url;
    audioObj.style.display = "none";
    document.body.appendChild(audioObj);
  }

  // iOS Safari cannot play .ogg files: handle silently without uncaught error
  if (url.toLowerCase().endsWith(".ogg") && typeof audioObj.canPlayType === "function" && !audioObj.canPlayType("audio/ogg")) {
    isAudioPlaying = false;
    updateAudioFabState();
    return;
  }

  try {
    const playPromise = audioObj.play();
    if (playPromise && typeof playPromise.then === "function") {
      playPromise.then(() => {
        isAudioPlaying = true;
        updateAudioFabState();
      }).catch(e => {
        isAudioPlaying = false;
        updateAudioFabState();
        console.log("Audio autoplay prevented by browser:", e);
      });
    } else {
      isAudioPlaying = true;
      updateAudioFabState();
    }
  } catch (e) {
    isAudioPlaying = false;
    updateAudioFabState();
  }
}

function toggleAudio() {
  if (!audioObj) {
    if (currentAudioUrl) playMusic(currentAudioUrl);
    return;
  }
  if (isAudioPlaying) {
    audioObj.pause();
    isAudioPlaying = false;
    updateAudioFabState();
  } else {
    playMusic(audioObj.src || currentAudioUrl);
  }
}

function updateAudioFabState() {
  const fab = document.getElementById("fabMusic");
  if (!fab) return;
  fab.innerHTML = isAudioPlaying 
    ? `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/></svg>`
    : `<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z"/></svg>`;
}

// Lightbox Modal
function openLightbox(url) {
  const modal = document.getElementById("lightboxModal");
  const img = document.getElementById("lightboxImg");
  if (modal && img) {
    img.src = url;
    modal.classList.add("active");
  }
}

function closeLightbox() {
  const modal = document.getElementById("lightboxModal");
  if (modal) modal.classList.remove("active");
}

// WhatsApp Share (Works across all mobile browsers & WebViews)
function shareOnWhatsApp(w) {
  const curUrl = window.location.href;
  const firstName = w.invitationSide === "bride" ? w.brideName : w.groomName;
  const secondName = w.invitationSide === "bride" ? w.groomName : w.brideName;
  const text = `${firstName} અને ${secondName} ના શુભ લગ્ન પ્રસંગે આપ સર્વેને સહકુટુંબ હાર્દિક આમંત્રણ.\n\nઅમારી ડિજિટલ કંકોત્રી જોવા માટે નીચેની લિંક પર ક્લિક કરો:\n${curUrl}`;
  const waUrl = `https://api.whatsapp.com/send?text=${encodeURIComponent(text)}`;
  const win = window.open(waUrl, "_blank");
  if (!win) window.location.href = waUrl;
}

// Falling Flower Petals Animation
function initPetals() {
  const container = document.getElementById("petalsContainer");
  if (!container) return;

  const petalCount = 14;
  for (let i = 0; i < petalCount; i++) {
    const petal = document.createElement("div");
    petal.className = "petal";
    petal.style.left = `${Math.random() * 100}%`;
    petal.style.width = `${10 + Math.random() * 14}px`;
    petal.style.height = `${14 + Math.random() * 16}px`;
    petal.style.animationDuration = `${6 + Math.random() * 7}s`;
    petal.style.animationDelay = `${Math.random() * 5}s`;
    container.appendChild(petal);
  }
}

function escapeHtml(text) {
  if (!text) return "";
  return String(text)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#039;");
}
