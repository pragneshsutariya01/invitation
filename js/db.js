/**
 * SuSoft Gujarati Marriage Invitation Database & Storage Engine
 * Works across:
 * 1. Cloudflare Pages + Functions (with D1 / KV / Edge Storage)
 * 2. Standalone static hosting (with persistent localStorage + IndexedDB)
 * 3. Local Node.js server
 */

// Default Seed Weddings for Instant Testing & Out-of-the-box Experience
const SEED_WEDDINGS = [
  {
    id: "wed-kaushik-ankita",
    slug: "kaushik-ankita",
    title: "કૌશિક અને અંકિતાના શુભ લગ્ન",
    invitationSide: "groom",
    status: "published",
    theme: "theme-green",
    groomName: "ચિ. કૌશિક",
    groomFullName: "ચિ. કૌશિકકુમાર વાસુદેવભાઈ સુતરીયા",
    brideName: "ચિ. અંકિતા",
    brideFullName: "ચિ. અંકિતાકુમારી બળદેવભાઈ ભાલાળા",
    groomPhoto: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=800&q=80",
    bridePhoto: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80",
    couplePhoto: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80",
    openingQuote: "॥ શ્રી ગણેશાય નમઃ ॥\nવક્રતુણ્ડ મહાકાય સૂર્યકોટિ સમપ્રભઃ ।\nનિર્વિઘ્નં કુરુમેદેવ સર્વકાર્યેષુ સર્વદા ॥\n\n“રિદ્ધિ સિદ્ધિ સહિત પધારજો શ્રી ગૌરીનંદન ગણેશ\nસહકુટુંબ સહિત પધારજો બ્રહ્મા, વિષ્ણુ, મહેશ”",
    mainMessage: "સ્નેહી શ્રી, સહર્ષ ખુશાલી સાથે જણાવવાનું કે અમારા કુળદેવી શ્રી મહાકાળી માતાજી તથા શ્રી સ્વામિનારાયણ ભગવાનની અસીમ કૃપાથી બાજરડા નિવાસી (હાલ સુરત) અ.સૌ. ભગવતીબેન તથા શ્રી વાસુદેવભાઈ ગંગારામભાઈ સુતરીયા ના સુપુત્ર ચિ. કૌશિક ના શુભ લગ્ન ગામ બોડીયા નિવાસી અ.સૌ. ગાયત્રીબેન તથા શ્રી બળદેવભાઈ કાનજીભાઈ ભાલાળાની લાડકવાઈ સુપુત્રી ચિ. અંકિતા સાથે સંવંત ૨૦૮૨ ના મહા વદ બીજ ને મંગળવાર તા. ૦૩/૦૨/૨૦૨૬ ના રોજ શુભ દિને તોરણ નિર્ધાર્યા છે, તો આ શુભ પ્રસંગે નવદંપતિને આશીર્વાદ આપવા તથા શુભપ્રસંગની શોભામાં અભિવૃદ્ધિ કરવા અમારૂં ભાવભર્યું આમંત્રણ છે.",
    closingMessage: "તમે આવો તો સ્વજનો સંગ મળી જાય, તમે આવો તો રંગમાં રંગ ભળી જાય,\nઆમ તો લગ્ન એ એક પરંપરા છે આપણી,\nપણ જો... તમે આવો તો આ પરંપરા એક પ્રસંગ બની જાય...\nતો મારા કાકા - મામાના લગ્નમાં જરૂરથી આવજો...\nલિ. વ્રજ, મોક્ષ, નિત્ય, જય, શ્વેત",
    weddingDate: "2026-02-03T12:01:00",
    musicUrl: "https://actions.google.com/sounds/v1/ambiences/temple_bell_at_dusk.ogg",
    musicEnabled: true,
    countdownEnabled: true,
    venueName: "શુભ લગ્ન સ્થળ",
    venueAddress: "મુ. બોડીયા, તા. લીંબડી, જી. સુરેન્દ્રનગર",
    shubhSthalGroom: "શ્રી વાસુદેવભાઈ ગંગારામભાઈ સુતરીયા\nઅ.સૌ. ભગવતીબેન વાસુદેવભાઈ સુતરીયા\n૧૮૯, મનમંદિર સોસાયટી, પોકેટ સ્ટોરની બાજુમાં, છાપરાભાઠા રોડ, અમરોલી, સુરત.\nMo. 98254 12632, 63522 25744",
    shubhSthalBride: "શ્રી બળદેવભાઈ કાનજીભાઈ ભાલાળા\nઅ.સૌ. ગાયત્રીબેન બળદેવભાઈ ભાલાળા\nમુ. બોડીયા તા. લીંબડી જી. સુરેન્દ્રનગર",
    tahuko: "તમે આવો તો સ્વજનો સંગ મળી જાય, તમે આવો તો રંગમાં રંગ ભળી જાય,\nઆમ તો લગ્ન એ એક પરંપરા છે આપણી,\nપણ જો... તમે આવો તો આ પરંપરા એક પ્રસંગ બની જાય...\nતો મારા કાકા - મામાના લગ્નમાં જરૂરથી આવજો...\nવ્રજ, મોક્ષ, નિત્ય, જય, શ્વેત",
    googleMapsUrl: "https://maps.google.com/?q=Bodiya+Limbdi+Surendranagar",
    familyMembers: [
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
        namesText: "શ્રી વાસુદેવભાઈ ગંગારામભાઈ સુતરીયા\nશ્રી પ્રજ્ઞેશભાઈ વાસુદેવભાઈ સુતરીયા\n૧૮૯, મનમંદિર સોસાયટી, પોકેટ સ્ટોરની બાજુમાં, છાપરાભાઠા રોડ, અમરોલી, સુરત.\nMo. 98254 12632, 63522 25744"
      }
    ],
    events: [
      {
        id: "ev1",
        name: "મધુર ગીત",
        dateText: "રવિવાર, ૦૧/૦૨/૨૦૨૬",
        timeText: "સવારે ૯:૦૦ કલાકે",
        venue: "અમારા નિવાસ સ્થાને",
        address: "૧૮૯, મનમંદિર સોસાયટી, છાપરાભાઠા રોડ, અમરોલી, સુરત",
        description: "મંગલ ગીતોની રમઝટ.",
        icon: "music"
      },
      {
        id: "ev2",
        name: "રાસ ગરબા",
        dateText: "રવિવાર, ૦૧/૦૨/૨૦૨૬",
        timeText: "સાંજે ૮:૦૦ કલાકે",
        venue: "મનમંદિર સોસાયટીની વાડી",
        address: "અમરોલી, સુરત",
        description: "પારંપરિક રાસ-ગરબા.",
        icon: "music"
      },
      {
        id: "ev3",
        name: "ગણેશ સ્થાપના",
        dateText: "સોમવાર, ૦૨/૦૨/૨૦૨૬",
        timeText: "સવારે ૯:૦૦ કલાકે",
        venue: "અમારા નિવાસ સ્થાને",
        address: "૧૮૯, મનમંદિર સોસાયટી, સુરત",
        description: "પ્રથમ પૂજ્ય ગણેશજીની સ્થાપના.",
        icon: "om"
      },
      {
        id: "ev4",
        name: "ભોજન સમારંભ",
        dateText: "સોમવાર, ૦૨/૦૨/૨૦૨૬",
        timeText: "સવારે ૧૧:૦૦ કલાકે",
        venue: "મનમંદિર સોસાયટીની વાડી",
        address: "અમરોલી, સુરત",
        description: "સ્નેહ ભોજન પ્રસાદ.",
        icon: "food"
      },
      {
        id: "ev5",
        name: "જાન પ્રસ્થાન",
        dateText: "સોમવાર, ૦૨/૦૨/૨૦૨૬",
        timeText: "સાંજે ૯:૦૦ કલાકે",
        venue: "મનમંદિર સોસાયટીની વાડીથી",
        address: "અમરોલી, સુરત",
        description: "જાન પ્રસ્થાન મુ. બોડીયા જવા માટે.",
        icon: "lagna"
      },
      {
        id: "ev6",
        name: "હસ્ત મેળાપ (શુભ લગ્ન)",
        dateText: "મંગળવાર, ૦૩/૦૨/૨૦૨૬",
        timeText: "બપોરે ૧૨:૦૧ કલાકે (વિજય મુહૂર્ત)",
        venue: "શુભ લગ્ન સ્થળ",
        address: "મુ. બોડીયા, તા. લીંબડી, જી. સુરેન્દ્રનગર",
        description: "માંગલિક લગ્ન વિધિ & સપ્તપદી.",
        icon: "lagna"
      }
    ],
    gallery: [
      { id: "g1", url: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=80", caption: "શુભ લગ્ન" }
    ],
    createdAt: "2026-11-30T00:00:00Z",
    updatedAt: "2026-11-30T00:00:00Z"
  },
  {
    id: "wed-001",
    slug: "pratik-rina",
    title: "પ્રતિક અને રીનાના શુભ લગ્ન",
    status: "published",
    theme: "theme-maroon",
    groomName: "ચિ. પ્રતિક",
    groomFullName: "ચિરંજીવી પ્રતિકકુમાર હસમુખભાઈ પટેલ",
    brideName: "અ.સૌ. રીના",
    brideFullName: "અખંડ સૌભાગ્યકાંક્ષિણી રીનાકુમારી રમેશભાઈ પ્રજાપતિ",
    groomPhoto: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=800&q=80",
    bridePhoto: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=800&q=80",
    couplePhoto: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80",
    openingQuote: "॥ શ્રી ગણેશાય નમઃ ॥\nવક્રતુંડ મહાકાય સૂર્યકોટિ સમપ્રભ ।\nનિર્વિઘ્નં કુરુ મે દેવ સર્વકાર્ય Rayesu સર્વદા ॥",
    mainMessage: "સ્નેહી શ્રી, પરમ કૃપાળુ પરમાત્માની અસીમ કૃપાથી અમારા સુપુત્ર ચિ. પ્રતિક ના શુભ લગ્ન અ.સૌ. રીના સાથે નિર્ધારેલ છે. તો આ મંગલ અવસરે નવદંપતીને સ્નેહપૂર્વક આશીર્વાદ આપવા આપ સર્વે સહકુટુંબ પધારવા અમારું હાર્દિક નિમંત્રણ છે.",
    closingMessage: "આપની ઉપસ્થિતિ અને આશીર્વાદ અમારા માટે અમૂલ્ય છે.\nલિ. પટેલ પરિવાર ના સ્નેહભર્યા પ્રણામ.",
    weddingDate: "2026-12-15T10:30:00",
    musicUrl: "https://actions.google.com/sounds/v1/ambiences/temple_bell_at_dusk.ogg",
    musicEnabled: true,
    countdownEnabled: true,
    venueName: "શ્રી શિવમ પાર્ટી પ્લોટ",
    venueAddress: "એસ. જી. હાઇવે, સાયન્સ સિટી રોડ પાસે, સોલા, અમદાવાદ - 380060",
    googleMapsUrl: "https://maps.google.com/?q=Ahmedabad",
    familyMembers: [
      { id: "f1", relation: "દાદા - દાદી", names: "સ્વ. શાંતિલાલ પટેલ અને સ્વ. ચંપાબેન પટેલ" },
      { id: "f2", relation: "માતા - પિતા", names: "શ્રી હસમુખભાઈ પટેલ અને શ્રીમતી ગીતાબેન પટેલ" },
      { id: "f3", relation: "મોટા પપ્પા - મોટી મમ્મી", names: "શ્રી કાંતિભાઈ પટેલ અને શ્રીમતી મંજુલાબેન પટેલ" },
      { id: "f4", relation: "કાકા - કાકી", names: "શ્રી રમેશભાઈ પટેલ અને શ્રીમતી કલ્પનાબેન પટેલ" },
      { id: "f5", relation: "ભાઈ - ભાભી", names: "ચિ. ભાર્ગવ પટેલ અને અ.સૌ. પૂજા પટેલ" },
      { id: "f6", relation: "દર્શનાભિલાષી", names: "સમસ્ત પટેલ પરિવાર (વિસનગર વાળા)" }
    ],
    events: [
      {
        id: "e1",
        name: "શ્રી ગણેશ સ્થાપના & મંડપ મુહૂર્ત",
        dateText: "રવિવાર, ૧૩ ડિસેમ્બર ૨૦૨૬",
        timeText: "સવારે ૮:૧૫ કલાકે",
        venue: "નિજ નિવાસસ્થાન, અમદાવાદ",
        address: "૧૨, ગોકુલધામ સોસાયટી, અમદાવાદ",
        description: "પ્રથમ ગણેશજીની પૂજા અર્ચના અને સ્થાપના કરી લગ્ન કાર્યનો મંગલ પ્રારંભ કરવામાં આવશે.",
        icon: "om",
        photo: ""
      },
      {
        id: "e2",
        name: "મહેંદી રસમ & હળદર રસમ",
        dateText: "સોમવાર, ૧૪ ડિસેમ્બર ૨૦૨૬",
        timeText: "બપોરે ૩:૦૦ કલાકે",
        venue: "શ્રી શિવમ વાટિકા હોલ",
        address: "સોલા, અમદાવાદ",
        description: "રૂપ અને સોહાગના રંગોથી શોભતી મહેંદી તથા મંગલકારી હળદરનો ઉત્સવ.",
        icon: "haldi",
        photo: ""
      },
      {
        id: "e3",
        name: "સંગીત સંધ્યા & રાસ ગરબા",
        dateText: "સોમવાર, ૧૪ ડિસેમ્બર ૨૦૨૬",
        timeText: "રાત્રે ૮:૦૦ કલાકે",
        venue: "શ્રી શિવમ પાર્ટી પ્લોટ",
        address: "એસ. જી. હાઇવે, અમદાવાદ",
        description: "સંગીતના સુરે અને ઢોલના તાલે પારંપરિક ગુજરાતી રાસ-ગરબાની રમઝટ.",
        icon: "music",
        photo: ""
      },
      {
        id: "e4",
        name: "જાન પ્રસ્થાન & હસ્તમેળાપ (શુભ લગ્ન)",
        dateText: "મંગળવાર, ૧૫ ડિસેમ્બર ૨૦૨૬",
        timeText: "સવારે ૧૦:૩૦ કલાકે (વિજય મુહૂર્ત)",
        venue: "શ્રી શિવમ પાર્ટી પ્લોટ",
        address: "એસ. જી. હાઇવે, સોલા, અમદાવાદ",
        description: "વૈદિક મંત્રોચ્ચાર સાથે વર-કન્યા સપ્તપદીના પવિત્ર ફેરા ફરી પ્રભુતામાં પગલાં પાડશે.",
        icon: "lagna",
        photo: ""
      },
      {
        id: "e5",
        name: "પ્રીતિભોજન (સહભોજન)",
        dateText: "મંગળવાર, ૧૫ ડિસેમ્બર ૨૦૨૬",
        timeText: "બપોરે ૧૨:૩૦ થી ૪:૦૦",
        venue: "શ્રી શિવમ બેન્ક્વેટ",
        address: "અમદાવાદ",
        description: "નવદંપતીને શુભેચ્છા આપી આપ સર્વે ભોજન પ્રસાદ ગ્રહણ કરશો.",
        icon: "food",
        photo: ""
      }
    ],
    gallery: [
      { id: "g1", url: "https://images.unsplash.com/photo-1583939003579-730e3918a45a?auto=format&fit=crop&w=1000&q=80", caption: "શુભ પ્રારંભ" },
      { id: "g2", url: "https://images.unsplash.com/photo-1610030469983-98e550d6193c?auto=format&fit=crop&w=1000&q=80", caption: "રૂપક શૃંગાર" },
      { id: "g3", url: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1000&q=80", caption: "પ્રણય મુહૂર્ત" }
    ],
    createdAt: "2026-11-20T10:00:00Z",
    updatedAt: "2026-11-20T10:00:00Z"
  },
  {
    id: "wed-002",
    slug: "meet-hetal",
    title: "મિત અને હેતલના શુભ લગ્ન",
    status: "published",
    theme: "theme-green",
    groomName: "ચિ. મિત",
    groomFullName: "ચિ. મિતકુમાર વિનોદરાય શાહ",
    brideName: "અ.સૌ. હેતલ",
    brideFullName: "અ.સૌ. હેતલકુમારી સુરેશભાઈ મહેતા",
    groomPhoto: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&w=800&q=80",
    bridePhoto: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=800&q=80",
    couplePhoto: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1200&q=80",
    openingQuote: "॥ ૐ નમો અરિહંતાણં ॥\n॥ શ્રી વિઘ્નહર્તાય નમઃ ॥",
    mainMessage: "અમારા આંગણે પધારી રહેલા મંગલ અવસરે ચિ. મિત તથા અ.સૌ. હેતલ ના શુભ વિવાહ નિમિત્તે આપના સ્નેહ આશીર્વાદ અર્પવા પધારશો.",
    closingMessage: "આપની પધરામણી એજ અમારું સન્માન છે.\nશાહ પરિવાર ના જય જિનેન્દ્ર.",
    weddingDate: "2027-01-20T11:00:00",
    musicUrl: "",
    musicEnabled: false,
    countdownEnabled: true,
    venueName: "રોયલ ઓર્કિડ બેન્ક્વેટ",
    venueAddress: "અલકાપુરી, વડોદરા - 390007",
    googleMapsUrl: "https://maps.google.com/?q=Vadodara",
    familyMembers: [
      { id: "f201", relation: "માતા - પિતા", names: "શ્રી વિનોદરાય શાહ અને શ્રીમતી ભારતીબેન શાહ" },
      { id: "f202", relation: "મોસાડ પક્ષ", names: "શ્રી મહેન્દ્રભાઈ શાહ પરિવાર" }
    ],
    events: [
      {
        id: "e201",
        name: "સાંજી સંગીત",
        dateText: "મંગળવાર, ૧૯ જાન્યુઆરી ૨૦૨૭",
        timeText: "સાંજે ૭:૦૦ કલાકે",
        venue: "રોયલ ઓર્કિડ હોલ, વડોદરા",
        address: "અલકાપુરી, વડોદરા",
        description: "ગીત સંગીત અને આનંદોત્સવ.",
        icon: "music",
        photo: ""
      },
      {
        id: "e202",
        name: "શુભ લગ્ન & હસ્તમેળાપ",
        dateText: "બુધવાર, ૨૦ જાન્યુઆરી ૨૦૨૭",
        timeText: "સવારે ૧૧:૦૦ કલાકે",
        venue: "રોયલ ઓર્કિડ બેન્ક્વેટ",
        address: "અલકાપુરી, વડોદરા",
        description: "માંગલિક લગ્ન વિધિ.",
        icon: "lagna",
        photo: ""
      }
    ],
    gallery: [
      { id: "g201", url: "https://images.unsplash.com/photo-1511285560929-80b456fea0bc?auto=format&fit=crop&w=1000&q=80", caption: "સ્નેહ બંધન" }
    ],
    createdAt: "2026-11-22T10:00:00Z",
    updatedAt: "2026-11-22T10:00:00Z"
  },
  {
    id: "wed-003",
    slug: "jay-kinjal",
    title: "જય અને કિંજલના શુભ લગ્ન",
    status: "published",
    theme: "theme-pink",
    groomName: "ચિ. જય",
    groomFullName: "ચિ. જયકુમાર કિશોરભાઈ સોની",
    brideName: "અ.સૌ. કિંજલ",
    brideFullName: "અ.સૌ. કિંજલકુમારી નરેશભાઈ પંચાલ",
    groomPhoto: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&w=800&q=80",
    bridePhoto: "https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&w=800&q=80",
    couplePhoto: "https://images.unsplash.com/photo-1519741497674-611481863552?auto=format&fit=crop&w=1200&q=80",
    openingQuote: "॥ શ્રી ગણેશાય નમઃ ॥\n॥ શ્રી કુળદેવ્યૈ નમઃ ॥",
    mainMessage: "સ્નેહ અને સંબંધોના પવિત્ર બંધનમાં બંધાતા ચિ. જય અને અ.સૌ. કિંજલ ના લગ્ન મહોત્સવમાં પધારી નવદંપતીને આશીર્વાદ આપવા નમ્ર નિમંત્રણ છે.",
    closingMessage: "આપની પધરામણી અમારા આનંદમાં વધારો કરશે.\nસોની પરિવાર.",
    weddingDate: "2027-02-14T09:00:00",
    musicUrl: "",
    musicEnabled: false,
    countdownEnabled: true,
    venueName: "વૃંદાવન ગાર્ડન & બેન્ક્વેટ",
    venueAddress: "કાલાવડ રોડ, રાજકોટ - 360005",
    googleMapsUrl: "https://maps.google.com/?q=Rajkot",
    familyMembers: [
      { id: "f301", relation: "માતા - પિતા", names: "શ્રી કિશોરભાઈ સોની અને શ્રીમતી ભાવનાબેન સોની" }
    ],
    events: [
      {
        id: "e301",
        name: "શુભ વિવાહ પ્રસંગ",
        dateText: "રવિવાર, ૧૪ ફેબ્રુઆરી ૨૦૨૭",
        timeText: "સવારે ૯:૧૫ કલાકે",
        venue: "વૃંદાવન ગાર્ડન, રાજકોટ",
        address: "કાલાવડ રોડ, રાજકોટ",
        description: "મંગલ લગ્ન સમારોહ.",
        icon: "lagna",
        photo: ""
      }
    ],
    gallery: [],
    createdAt: "2026-11-25T10:00:00Z",
    updatedAt: "2026-11-25T10:00:00Z"
  }
];

const STORAGE_KEY = "susoft_weddings_db_v2";
const ADMIN_SESSION_KEY = "susoft_admin_session";
const IDB_NAME = "SuSoftWeddingDB_v2";
const IDB_STORE = "weddings_store";

// IndexedDB Helper for Large Files (Audio MP3 / Large Photos)
function openIDB() {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.indexedDB) {
      resolve(null);
      return;
    }
    const request = indexedDB.open(IDB_NAME, 1);
    request.onupgradeneeded = (e) => {
      const db = e.target.result;
      if (!db.objectStoreNames.contains(IDB_STORE)) {
        db.createObjectStore(IDB_STORE, { keyPath: "id" });
      }
    };
    request.onsuccess = (e) => resolve(e.target.result);
    request.onerror = (e) => resolve(null);
  });
}

async function idbSaveAll(list) {
  try {
    const db = await openIDB();
    if (!db) return false;
    const tx = db.transaction(IDB_STORE, "readwrite");
    const store = tx.objectStore(IDB_STORE);
    store.clear();
    for (const item of list) {
      store.put(item);
    }
    return new Promise(r => { tx.oncomplete = () => r(true); tx.onerror = () => r(false); });
  } catch (e) {
    return false;
  }
}

async function idbGetAll() {
  try {
    const db = await openIDB();
    if (!db) return null;
    const tx = db.transaction(IDB_STORE, "readonly");
    const store = tx.objectStore(IDB_STORE);
    const req = store.getAll();
    return new Promise(r => { req.onsuccess = () => r(req.result); req.onerror = () => r(null); });
  } catch (e) {
    return null;
  }
}

class WeddingStore {
  constructor() {
    this.inMemoryList = null;
    this.cloudConnected = null;
    this.ready = this.init();
  }

  async init() {
    try {
      if (typeof window !== "undefined") {
        const idbData = await idbGetAll();
        if (idbData && idbData.length > 0) {
          this.inMemoryList = idbData;
        } else if (window.localStorage) {
          const stored = localStorage.getItem(STORAGE_KEY);
          if (stored) {
            this.inMemoryList = JSON.parse(stored);
            await idbSaveAll(this.inMemoryList);
          } else {
            this.inMemoryList = JSON.parse(JSON.stringify(SEED_WEDDINGS));
            localStorage.setItem(STORAGE_KEY, JSON.stringify(this.inMemoryList));
            await idbSaveAll(this.inMemoryList);
          }
        }
        await this.checkCloudHealth();
      }
    } catch (e) {
      console.warn("Storage init notice:", e);
    }
  }

  async checkCloudHealth() {
    try {
      const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), 5000) : null;
      const res = await fetch("/api/weddings?health=1", {
        cache: "no-store",
        signal: controller ? controller.signal : undefined
      });
      if (timer) clearTimeout(timer);
      if (res.ok) {
        const data = await res.json();
        this.cloudConnected = !!data.dbConnected;
        return this.cloudConnected;
      }
    } catch (e) {
      // Offline or static preview without functions
    }
    this.cloudConnected = false;
    return false;
  }

  async fetchRemoteBySlug(slug) {
    await this.ready;
    const cleanSlug = (slug || "").trim().toLowerCase();
    try {
      const controller = typeof AbortController !== "undefined" ? new AbortController() : null;
      const timer = controller ? setTimeout(() => controller.abort(), 6000) : null;
      const res = await fetch(`/api/weddings?slug=${encodeURIComponent(cleanSlug)}`, {
        cache: "no-store",
        signal: controller ? controller.signal : undefined
      });
      if (timer) clearTimeout(timer);

      if (res.ok) {
        const remoteWedding = await res.json();
        if (remoteWedding && remoteWedding.slug) {
          this._upsertLocalCache(remoteWedding);
          return remoteWedding;
        }
      } else if (res.status === 404) {
        // If D1 is active and doesn't have it yet, check SEED_WEDDINGS for demo defaults
        const seedMatch = SEED_WEDDINGS.find(w => (w.slug || "").toLowerCase() === cleanSlug);
        if (seedMatch) return seedMatch;
        // Also check local cache in case admin is previewing on same device
        return this.getBySlug(cleanSlug);
      }
    } catch (e) {
      console.warn("Remote fetch fallback to local:", e);
    }
    return this.getBySlug(cleanSlug);
  }

  async syncFromCloud() {
    await this.ready;
    try {
      const res = await fetch("/api/weddings", { cache: "no-store" });
      if (!res.ok) return { cloudConnected: false, list: this.getAll() };
      const data = await res.json();
      if (!data.dbConnected) {
        this.cloudConnected = false;
        return { cloudConnected: false, list: this.getAll() };
      }

      this.cloudConnected = true;
      const remoteList = Array.isArray(data.weddings) ? data.weddings : [];
      const localList = this.getAll();
      const seedIds = new Set(SEED_WEDDINGS.map(s => s.id));
      const remoteIds = new Set(remoteList.map(r => r.id));
      const remoteSlugs = new Set(remoteList.map(r => (r.slug || "").toLowerCase()));

      // Auto-migrate any custom local weddings that aren't in cloud yet
      const localCustomOnly = localList.filter(w => !remoteIds.has(w.id) && !remoteSlugs.has((w.slug || "").toLowerCase()) && !seedIds.has(w.id));
      for (const localW of localCustomOnly) {
        try {
          const uploaded = await this._uploadWeddingToCloud(localW);
          if (uploaded) {
            remoteList.unshift(uploaded);
            remoteIds.add(uploaded.id);
            remoteSlugs.add((uploaded.slug || "").toLowerCase());
          }
        } catch (err) {
          console.warn("Auto-sync local wedding error:", err);
        }
      }

      // Include SEED_WEDDINGS as fallback starters if not overridden on cloud
      const merged = [...remoteList];
      for (const seed of SEED_WEDDINGS) {
        if (!remoteIds.has(seed.id) && !remoteSlugs.has((seed.slug || "").toLowerCase())) {
          merged.push(seed);
        }
      }

      this.inMemoryList = merged;
      await idbSaveAll(merged);
      this._saveLocalStorageLight(merged);
      return { cloudConnected: true, list: merged };
    } catch (e) {
      console.warn("Cloud sync skipped:", e);
      return { cloudConnected: false, list: this.getAll() };
    }
  }

  _upsertLocalCache(wedding) {
    const list = this.getAll();
    const idx = list.findIndex(w => w.id === wedding.id || (w.slug || "").toLowerCase() === (wedding.slug || "").toLowerCase());
    if (idx >= 0) {
      list[idx] = wedding;
    } else {
      list.unshift(wedding);
    }
    this.inMemoryList = list;
    idbSaveAll(list);
    this._saveLocalStorageLight(list);
  }

  _saveLocalStorageLight(list) {
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
      }
    } catch (e) {
      try {
        const lightList = list.map(item => {
          const copy = { ...item };
          if (copy.musicUrl && copy.musicUrl.length > 50000) copy.musicUrl = "";
          return copy;
        });
        localStorage.setItem(STORAGE_KEY, JSON.stringify(lightList));
      } catch (innerErr) {
        console.warn("Storage managed via IndexedDB.");
      }
    }
  }

  async _uploadAssetIfDataUrl(weddingId, value, prefix) {
    if (!value || typeof value !== "string" || !value.startsWith("data:")) {
      return value;
    }
    const commaIdx = value.indexOf(",");
    if (commaIdx === -1) return value;
    const header = value.slice(5, commaIdx); // e.g. image/jpeg;base64
    const mimeType = header.split(";")[0] || "application/octet-stream";
    const b64 = value.slice(commaIdx + 1);
    const assetId = `${weddingId}_${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 6)}`;

    // Split base64 into 600,000-char chunks (multiple of 4 => ~450KB raw bytes each, safely < 2MB D1 limit)
    const CHUNK_SIZE = 600000;
    const totalChunks = Math.max(1, Math.ceil(b64.length / CHUNK_SIZE));
    for (let i = 0; i < totalChunks; i++) {
      const chunkB64 = b64.slice(i * CHUNK_SIZE, (i + 1) * CHUNK_SIZE);
      const res = await fetch("/api/weddings?action=upload_asset", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assetId,
          weddingId,
          mimeType,
          chunkIndex: i,
          totalChunks,
          dataB64: chunkB64
        })
      });
      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "ફોટો/ઓડિયો ક્લાઉડ પર અપલોડ થવામાં નિષ્ફળ ગયું.");
      }
    }
    return `/api/weddings?asset=${encodeURIComponent(assetId)}`;
  }

  async _uploadWeddingToCloud(wedding) {
    const cloudReady = this.cloudConnected !== null ? this.cloudConnected : await this.checkCloudHealth();
    if (!cloudReady) return null;

    const cloudCopy = JSON.parse(JSON.stringify(wedding));
    cloudCopy.groomPhoto = await this._uploadAssetIfDataUrl(cloudCopy.id, cloudCopy.groomPhoto, "groom");
    cloudCopy.bridePhoto = await this._uploadAssetIfDataUrl(cloudCopy.id, cloudCopy.bridePhoto, "bride");
    cloudCopy.couplePhoto = await this._uploadAssetIfDataUrl(cloudCopy.id, cloudCopy.couplePhoto, "couple");
    cloudCopy.musicUrl = await this._uploadAssetIfDataUrl(cloudCopy.id, cloudCopy.musicUrl, "music");

    if (Array.isArray(cloudCopy.gallery)) {
      for (let i = 0; i < cloudCopy.gallery.length; i++) {
        if (cloudCopy.gallery[i] && cloudCopy.gallery[i].url) {
          cloudCopy.gallery[i].url = await this._uploadAssetIfDataUrl(cloudCopy.id, cloudCopy.gallery[i].url, `gal_${i}`);
        }
      }
    }

    const res = await fetch("/api/weddings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(cloudCopy)
    });
    const result = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(result.error || "ક્લાઉડ પર સેવ કરવામાં ભૂલ આવી.");
    }
    return cloudCopy;
  }

  getAll() {
    if (this.inMemoryList && this.inMemoryList.length > 0) {
      return this.inMemoryList;
    }
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        const data = localStorage.getItem(STORAGE_KEY);
        if (data) {
          this.inMemoryList = JSON.parse(data);
          return this.inMemoryList;
        }
      }
    } catch (e) {
      console.error("Error reading storage:", e);
    }
    return SEED_WEDDINGS;
  }

  getBySlug(slug) {
    const list = this.getAll();
    const cleanSlug = (slug || "").trim().toLowerCase();
    return list.find(w => (w.slug || "").trim().toLowerCase() === cleanSlug) || null;
  }

  getById(id) {
    const list = this.getAll();
    return list.find(w => w.id === id) || null;
  }

  save(wedding) {
    const list = this.getAll();
    const now = new Date().toISOString();
    
    // Check slug uniqueness
    const cleanSlug = (wedding.slug || "").trim().toLowerCase().replace(/[^a-z0-9\-]/g, "-");
    const existingIndex = list.findIndex(w => w.id === wedding.id);
    
    // Validate slug uniqueness against other records
    const slugClash = list.find(w => (w.slug || "").toLowerCase() === cleanSlug && w.id !== wedding.id);
    if (slugClash) {
      throw new Error(`આ URL (slug) '${cleanSlug}' પહેલેથી બીજા લગ્ન માટે વપરાયેલ છે. કૃપા કરીને અલગ slug લખો.`);
    }

    wedding.slug = cleanSlug;
    wedding.updatedAt = now;
    wedding.views = wedding.views !== undefined ? wedding.views : 0;
    wedding.viewers = Array.isArray(wedding.viewers) ? wedding.viewers : [];

    if (existingIndex >= 0) {
      list[existingIndex] = { ...list[existingIndex], ...wedding };
      wedding = list[existingIndex];
    } else {
      wedding.id = wedding.id || "wed-" + Date.now();
      wedding.createdAt = now;
      wedding.views = 0;
      wedding.viewers = [];
      list.unshift(wedding);
    }

    this.inMemoryList = list;
    idbSaveAll(list);
    this._saveLocalStorageLight(list);
    return wedding;
  }

  async saveAsync(wedding) {
    await this.ready;
    let savedLocal = this.save(wedding);
    try {
      const cloudResult = await this._uploadWeddingToCloud(savedLocal);
      if (cloudResult) {
        this._upsertLocalCache(cloudResult);
        return { wedding: cloudResult, cloudSaved: true };
      }
    } catch (err) {
      throw err;
    }
    return { wedding: savedLocal, cloudSaved: false };
  }

  delete(id) {
    let list = this.getAll();
    list = list.filter(w => w.id !== id);
    this.inMemoryList = list;
    idbSaveAll(list);
    this._saveLocalStorageLight(list);
    return true;
  }

  async deleteAsync(id) {
    await this.ready;
    this.delete(id);
    try {
      const cloudReady = this.cloudConnected !== null ? this.cloudConnected : await this.checkCloudHealth();
      if (cloudReady) {
        await fetch(`/api/weddings?id=${encodeURIComponent(id)}`, { method: "DELETE" });
      }
    } catch (e) {
      console.warn("Cloud delete notice:", e);
    }
    return true;
  }

  updateStatus(id, status) {
    const list = this.getAll();
    const target = list.find(w => w.id === id);
    if (target) {
      target.status = status;
      target.updatedAt = new Date().toISOString();
      idbSaveAll(list);
      this._saveLocalStorageLight(list);
      return target;
    }
    return null;
  }

  async updateStatusAsync(id, status) {
    await this.ready;
    const target = this.updateStatus(id, status);
    if (target) {
      try {
        await this._uploadWeddingToCloud(target);
      } catch (e) {
        console.warn("Cloud status update notice:", e);
      }
    }
    return target;
  }

  recordView(slug, guestName = "") {
    const list = this.getAll();
    const target = list.find(w => (w.slug || "").toLowerCase() === (slug || "").toLowerCase());
    if (target) {
      target.views = (target.views || 0) + 1;
      target.viewers = target.viewers || [];
      const now = new Date();
      const timeStr = now.toLocaleDateString("gu-IN") + " " + now.toLocaleTimeString("en-US", { hour: '2-digit', minute: '2-digit' });
      target.viewers.unshift({
        name: guestName || "સામાન્ય મુલાકાતી (Guest)",
        time: timeStr,
        timestamp: Date.now()
      });
      if (target.viewers.length > 100) target.viewers = target.viewers.slice(0, 100);
      this._saveLocalStorageLight(list);
    }

    // Always try recording view on Cloud DB so Admin sees opens from ANY phone!
    try {
      if (typeof fetch === "function") {
        fetch("/api/weddings?action=view", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ slug, guestName }),
          keepalive: true
        }).catch(() => {});
      }
    } catch (e) {}

    return target ? target.views : 0;
  }

  resetToDefault() {
    this.inMemoryList = JSON.parse(JSON.stringify(SEED_WEDDINGS));
    this._saveLocalStorageLight(this.inMemoryList);
    idbSaveAll(this.inMemoryList);
    return this.inMemoryList;
  }

  exportDataJson() {
    return JSON.stringify(this.getAll(), null, 2);
  }

  importDataJson(jsonString) {
    try {
      const parsed = JSON.parse(jsonString);
      if (Array.isArray(parsed)) {
        this.inMemoryList = parsed;
        idbSaveAll(parsed);
        this._saveLocalStorageLight(parsed);
        return true;
      }
    } catch (e) {
      throw new Error("Invalid JSON data format.");
    }
    return false;
  }
}

// Global instance
const weddingDB = new WeddingStore();
if (typeof window !== "undefined") {
  window.weddingDB = weddingDB;
}
