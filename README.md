# SuSoft – Gujarati Digital Marriage Invitation Maker

> **૧૦૦% ગુજરાતી ડિજિટલ કંકોત્રી અને વેડિંગ મેનેજમેન્ટ પ્લેટફોર્મ (Mobile-First, Zero ₹0 Cost Deployment)**

---

## 🌟 Overview (પરિચય)

**SuSoft** એ એક અત્યાધુનિક, મોબાઇલ-ફર્સ્ટ ડિજિટલ ગુજરાતી કંકોત્રી બનાવવાની એપ્લિકેશન છે.
આ એક જ વેબસાઇટ દ્વારા તમે અલગ-અલગ અનેક લગ્નો માટે સંપૂર્ણ સ્વતંત્ર કંકોત્રી બનાવી શકો છો.

### મુખ્ય વિશેષતાઓ:
1. **૧૦૦% ગુજરાતી લિપિ સપોર્ટ:** Noto Sans Gujarati યુનિકોડ ફોન્ટ સાથે નિર્દોષ ગુજરાતી જોડણી, માત્રા, જોડાક્ષર અને શ્લોકો.
2. **મોબાઇલ-ફર્સ્ટ ફુલ સ્ક્રીન ડિઝાઇન:** ૩૨૦px થી ૪૩૦px+ ના તમામ Android અને iPhone સ્માર્ટફોન પર ક્યાંય આડું સ્ક્રોલિંગ (horizontal scrolling) કે ફોટો સ્ટ્રેચિંગ વગર સર્વોચ્ચ સ્પષ્ટતા.
3. **અનેક લગ્નોનું સંચાલન (Multi-Wedding Management):** દરેક લગ્ન માટે અલગ URL (દા.ત. `/wedding/pratik-rina`, `/wedding/meet-hetal`), અલગ વર-કન્યા, અલગ ફોટા, અલગ પરિવાર અને અલગ પ્રસંગો.
4. **૮ શાહી અને પરંપરાગત થીમ્સ:**
   - ૧. પરંપરાગત મરૂન અને સોનેરી (Traditional Maroon & Gold)
   - ૨. રોયલ લાલ અને સોનેરી (Royal Red & Gold)
   - ૩. ફ્લોરલ ગુલાબી (Floral Pink)
   - ૪. આઇવરી અને ગોલ્ડ (Ivory & Gold)
   - ૫. રાજવી લીલો (Royal Green)
   - ૬. આધુનિક મિનિમલ (Modern Minimal)
   - ૭. ગુજરાતી પરંપરાગત બાંધણી (Gujarati Traditional)
   - ૮. પ્રીમિયમ ડાર્ક અને ગોલ્ડ (Premium Dark Theme)
5. **મંગલ પ્રવેશ & એનિમેશન:** ॥ શ્રી ગણેશાય નમઃ ॥ સાથે કવર, "કંકોત્રી ખોલો" બટન, અને ફૂલોની પાંખડીઓનું હળવું એનિમેશન.
6. **બેકગ્રાઉન્ડ શરણાઈ સંગીત & કાઉન્ટડાઉન:** ગુજરાતી અંકોમાં લગ્નના મુહૂર્તની ઊલટી ગણતરી.
7. **Google Maps નેવિગેશન:** "સ્થળ જોવા માટે અહીં ક્લિક કરો" સીધા ગૂગલ મેપ્સ ખોલવા માટે.
8. **QR Code & WhatsApp શેરિંગ:** ડાયનેમિક લિંક સાથે સિંગલ-ક્લિક શેરિંગ.
9. **સંપૂર્ણ ₹૦ ખર્ચ (100% Free Lifetime Hosting):** Cloudflare Pages પર ₹0 ખર્ચે લાઈફટાઇમ હોસ્ટિંગ, ફ્રી HTTPS, કોઈ ક્રેડિટ કાર્ડની જરૂર નથી.

---

## 📁 Project Directory Structure

```text
Marriage Invitation/
├── public/                     # Static Web root
│   ├── index.html              # 100% Gujarati Public Invitation Template
│   ├── admin.html              # Complete Admin Panel Dashboard & Editor
│   ├── css/
│   │   ├── invitation.css      # Mobile-first Full Screen Responsive Styling
│   │   └── admin.css           # Clean & Elegant Admin UI
│   ├── js/
│   │   ├── db.js               # Cross-environment Data Engine & Seeder
│   │   ├── app.js              # Invitation App, Countdown, Music & Petals
│   │   └── admin.js            # Admin Dashboard, Form CRUD, QR & WhatsApp
│   └── _redirects              # Clean URL rewriting rules for Cloudflare Pages
├── functions/api/
│   └── weddings.js             # Cloudflare Serverless Function for Edge REST API
├── schema.sql                  # Database Schema for Cloudflare D1 (SQLite)
├── server.js                   # Node.js zero-config development server
├── README.md                   # Project Overview
├── USER_GUIDE.md               # Step-by-step Gujarati/English User Guide
├── TESTING_GUIDE.md            # Comprehensive Mobile & Data Isolation Guide
├── DEPLOYMENT_GUIDE.md         # Free Cloudflare Pages deployment tutorial
├── TROUBLESHOOTING.md          # Easy-to-understand problem resolution
└── FREE_HOSTING_GUIDE.md       # ₹0 Cost breakdown and plan limits
```

---

## 🚀 Quick Local Run (સ્થાનિક કમ્પ્યુટર પર શરૂ કરવા માટે)

1. પ્રોજેક્ટ ફોલ્ડરમાં કમાન્ડ પ્રોમ્પ્ટ ખોલો:
   ```bash
   node server.js
   ```
2. બ્રાઉઝરમાં નીચેની લિંક્સ ખોલો:
   - **કંકોત્રી જોવા માટે:** `http://localhost:3000/index.html?w=pratik-rina`
   - **એડમિન પેનલ માટે:** `http://localhost:3000/admin.html`
