import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

export type Lang = "en" | "hi";

const en = {
  // Nav
  "nav.home": "Home",
  "nav.browse": "Browse",
  "nav.register": "List",
  "nav.shopOwner": "Inbox",
  "nav.admin": "Admin",
  "lang.label": "Language",

  // Home
  "hero.badge": "For Indian shopfronts",
  "hero.title": "Rent your shop wall as ad space.",
  "hero.subtitle": "List your wall. Get offers from local brands. Negotiate and go live.",
  "hero.cta.list": "List my shop",
  "hero.cta.browse": "Browse spaces",
  "hero.stat.amount": "Avg. ₹14,500 / mo",
  "hero.stat.label": "Earned by listed shops",
  "hero.trust.verified": "Verified owners",
  "hero.trust.counter": "Counter-offers",
  "hero.trust.proof": "Weekly proofs",

  "how.title": "How it works",
  "how.s1.t": "List your wall",
  "how.s1.d": "Add a photo, area and price.",
  "how.s2.t": "Get offers",
  "how.s2.d": "Brands send price offers.",
  "how.s3.t": "Negotiate & go live",
  "how.s3.d": "Counter, accept, get paid.",

  "live.title": "Live spaces",
  "live.seeAll": "See all",

  "cta.title": "Got blank wall space?",
  "cta.subtitle": "List it in 2 minutes.",

  "footer.tagline": "ShopSpot · India's local shopfronts",
  "footer.copy": "ShopSpot",

  // Browse
  "browse.title": "Browse spaces",
  "browse.subtitle": "Pick a shop, send an offer.",
  "browse.search": "Search shop, area, city",
  "browse.filters": "Filters",
  "browse.count": "{n} spaces",
  "browse.empty": "No spaces match your filters.",
  "browse.city": "City",
  "browse.category": "Category",
  "browse.maxPrice": "Max price",
  "browse.show": "Show {n} spaces",
  "browse.all": "All",

  // Offer dialog
  "offer.asking": "Asking",
  "offer.your_name": "Your name",
  "offer.company": "Company",
  "offer.price": "Offer (₹/mo)",
  "offer.months": "Months",
  "offer.note": "Note",
  "offer.note_ph": "Campaign details…",
  "offer.send": "Send offer",
  "offer.sent": "Offer sent. The owner can accept, counter or reject.",
  "common.close": "Close",
  "common.cancel": "Cancel",
  "common.home": "Home",

  // Register
  "reg.title": "List your shop",
  "reg.subtitle": "Tell us about your storefront.",
  "reg.shopName": "Shop name",
  "reg.category": "Category",
  "reg.ownerName": "Owner name",
  "reg.email": "Email",
  "reg.city": "City",
  "reg.area": "Area",
  "reg.address": "Full address",
  "reg.bannerArea": "Banner area",
  "reg.bannerArea_ph": "Front wall · 12ft × 8ft",
  "reg.price": "Asking price (₹ / month)",
  "reg.proof": "Owner proof (GST / license)",
  "reg.photoNote": "📸 Add banner photos from your dashboard after approval.",
  "reg.submit": "Submit for review",
  "reg.done.title": "Submitted for review",
  "reg.done.body": "We'll verify your shop. Once approved, your space goes live.",
  "reg.done.go": "Go to my dashboard",

  // Shop owner
  "owner.title": "Owner dashboard",
  "owner.subtitle": "Review offers and manage listings.",
  "owner.tab.offers": "Offers",
  "owner.tab.shops": "Shops",
  "owner.empty": "No offers yet.",
  "owner.you": "You",
  "owner.buyer": "Buyer",
  "owner.counter": "Counter (₹/mo)",
  "owner.note": "Note",
  "owner.note_ph": "Optional",
  "owner.counter_buyer": "Counter as buyer",
  "owner.counter_owner": "Counter as owner",
  "owner.reject": "Reject",
  "owner.finalize": "Finalize",
  "owner.deal": "Deal finalized at {price} for {months} months.",
  "owner.rejected": "Offer rejected.",
  "owner.last_by": "last by",
  "owner.open": "Open",

  // Admin
  "admin.title": "Admin",
  "admin.subtitle": "Verify shop registrations.",
  "admin.reset": "Reset",
  "admin.pending": "Pending",
  "admin.live": "Live",
  "admin.rejected": "Rejected",
  "admin.section.pending": "Pending review",
  "admin.section.approved": "Approved",
  "admin.section.rejected": "Rejected",
  "admin.approve": "Approve",
  "admin.reject": "Reject",

  // Statuses
  "status.pending": "pending",
  "status.countered": "countered",
  "status.accepted": "accepted",
  "status.finalized": "finalized",
  "status.rejected": "rejected",
  "status.approved": "approved",

  // Voice
  "voice.search": "Speak to search",
  "voice.search.hint": "Tip: tap the mic and say e.g. \"apparel in Mumbai under 20000\".",
  "voice.fill": "Speak to fill",
  "voice.reg.hint": "Tap the mic and describe your shop in one go — we'll fill the form.",
  "voice.reg.cta": "Tap & describe your shop",
  "voice.reg.listening": "Listening… speak now",
  "voice.reg.example": "e.g. \"Shop name Aarya Fashion, owner Ramesh, category apparel, city Mumbai, area Bandra West, address 12 Hill Road, banner front wall 12 by 8 feet, price 18000\"",
  "voice.reg.filled": "Filled {n} fields from your voice. Edit anything below.",
  "voice.reg.heard": "Heard:",
  "voice.search.cta": "Tap & say what you're looking for",
  "voice.search.example": "e.g. \"apparel in Mumbai under 20000\"",
  "voice.search.applied": "Applied {n} filter(s) from your voice.",

  // Notifications
  "notif.title": "Notifications",
  "notif.empty": "No new offers yet.",
  "notif.count": "{n} total",
  "notif.unread": "{n} unread",
  "notif.action": "Tap to negotiate",
  "notif.item.new": "{buyer} sent an offer of {price}/mo",
  "notif.item.counter": "{buyer} countered at {price}/mo",
};

type Key = keyof typeof en;

const hi: Record<Key, string> = {
  "nav.home": "होम",
  "nav.browse": "खोजें",
  "nav.register": "सूचीबद्ध",
  "nav.shopOwner": "इनबॉक्स",
  "nav.admin": "एडमिन",
  "lang.label": "भाषा",

  "hero.badge": "भारतीय दुकानों के लिए",
  "hero.title": "अपनी दुकान की दीवार किराए पर दें।",
  "hero.subtitle": "दीवार सूचीबद्ध करें। ब्रांडों से ऑफ़र पाएँ। मोलभाव करके लाइव जाएँ।",
  "hero.cta.list": "मेरी दुकान सूचीबद्ध करें",
  "hero.cta.browse": "जगहें देखें",
  "hero.stat.amount": "औसत ₹14,500 / माह",
  "hero.stat.label": "सूचीबद्ध दुकानों की कमाई",
  "hero.trust.verified": "सत्यापित मालिक",
  "hero.trust.counter": "मोलभाव",
  "hero.trust.proof": "साप्ताहिक प्रूफ़",

  "how.title": "यह कैसे काम करता है",
  "how.s1.t": "दीवार सूचीबद्ध करें",
  "how.s1.d": "फ़ोटो, क्षेत्र और क़ीमत डालें।",
  "how.s2.t": "ऑफ़र पाएँ",
  "how.s2.d": "ब्रांड क़ीमत के ऑफ़र भेजते हैं।",
  "how.s3.t": "मोलभाव करें और लाइव जाएँ",
  "how.s3.d": "काउंटर करें, स्वीकार करें, भुगतान पाएँ।",

  "live.title": "उपलब्ध जगहें",
  "live.seeAll": "सभी देखें",

  "cta.title": "क्या आपकी दुकान के बाहर खाली दीवार है?",
  "cta.subtitle": "2 मिनट में सूचीबद्ध करें।",

  "footer.tagline": "ShopSpot · भारत की स्थानीय दुकानें",
  "footer.copy": "ShopSpot",

  "browse.title": "जगहें देखें",
  "browse.subtitle": "दुकान चुनें, ऑफ़र भेजें।",
  "browse.search": "दुकान, क्षेत्र, शहर खोजें",
  "browse.filters": "फ़िल्टर",
  "browse.count": "{n} जगहें",
  "browse.empty": "कोई जगह आपके फ़िल्टर से मेल नहीं खाती।",
  "browse.city": "शहर",
  "browse.category": "श्रेणी",
  "browse.maxPrice": "अधिकतम क़ीमत",
  "browse.show": "{n} जगहें दिखाएँ",
  "browse.all": "सभी",

  "offer.asking": "माँग",
  "offer.your_name": "आपका नाम",
  "offer.company": "कंपनी",
  "offer.price": "ऑफ़र (₹/माह)",
  "offer.months": "महीने",
  "offer.note": "नोट",
  "offer.note_ph": "अभियान विवरण…",
  "offer.send": "ऑफ़र भेजें",
  "offer.sent": "ऑफ़र भेजा गया। मालिक स्वीकार, काउंटर या अस्वीकार कर सकता है।",
  "common.close": "बंद करें",
  "common.cancel": "रद्द करें",
  "common.home": "होम",

  "reg.title": "अपनी दुकान सूचीबद्ध करें",
  "reg.subtitle": "अपनी दुकान के बारे में बताएँ।",
  "reg.shopName": "दुकान का नाम",
  "reg.category": "श्रेणी",
  "reg.ownerName": "मालिक का नाम",
  "reg.email": "ईमेल",
  "reg.city": "शहर",
  "reg.area": "क्षेत्र",
  "reg.address": "पूरा पता",
  "reg.bannerArea": "बैनर क्षेत्र",
  "reg.bannerArea_ph": "सामने की दीवार · 12फ़ीट × 8फ़ीट",
  "reg.price": "माँग क़ीमत (₹ / माह)",
  "reg.proof": "मालिक प्रमाण (GST / लाइसेंस)",
  "reg.photoNote": "📸 स्वीकृति के बाद डैशबोर्ड से बैनर फ़ोटो जोड़ें।",
  "reg.submit": "समीक्षा के लिए जमा करें",
  "reg.done.title": "समीक्षा के लिए जमा किया गया",
  "reg.done.body": "हम आपकी दुकान सत्यापित करेंगे। स्वीकृत होने पर जगह लाइव हो जाएगी।",
  "reg.done.go": "मेरे डैशबोर्ड पर जाएँ",

  "owner.title": "मालिक डैशबोर्ड",
  "owner.subtitle": "ऑफ़र देखें और सूचियाँ प्रबंधित करें।",
  "owner.tab.offers": "ऑफ़र",
  "owner.tab.shops": "दुकानें",
  "owner.empty": "अभी कोई ऑफ़र नहीं।",
  "owner.you": "आप",
  "owner.buyer": "ख़रीदार",
  "owner.counter": "काउंटर (₹/माह)",
  "owner.note": "नोट",
  "owner.note_ph": "वैकल्पिक",
  "owner.counter_buyer": "ख़रीदार के रूप में काउंटर",
  "owner.counter_owner": "मालिक के रूप में काउंटर",
  "owner.reject": "अस्वीकार",
  "owner.finalize": "अंतिम रूप दें",
  "owner.deal": "{price} पर {months} महीनों के लिए सौदा अंतिम।",
  "owner.rejected": "ऑफ़र अस्वीकृत।",
  "owner.last_by": "अंतिम",
  "owner.open": "खोलें",

  "admin.title": "एडमिन",
  "admin.subtitle": "दुकान पंजीकरण सत्यापित करें।",
  "admin.reset": "रीसेट",
  "admin.pending": "लंबित",
  "admin.live": "लाइव",
  "admin.rejected": "अस्वीकृत",
  "admin.section.pending": "समीक्षा हेतु लंबित",
  "admin.section.approved": "स्वीकृत",
  "admin.section.rejected": "अस्वीकृत",
  "admin.approve": "स्वीकारें",
  "admin.reject": "अस्वीकार",

  "status.pending": "लंबित",
  "status.countered": "काउंटर",
  "status.accepted": "स्वीकृत",
  "status.finalized": "अंतिम",
  "status.rejected": "अस्वीकृत",
  "status.approved": "स्वीकृत",

  "voice.search": "बोलकर खोजें",
  "voice.search.hint": "टिप: माइक दबाएँ और बोलें, जैसे \"मुंबई में अपैरल 20000 से कम\"।",
  "voice.fill": "बोलकर भरें",
  "voice.reg.hint": "माइक दबाएँ और एक बार में अपनी दुकान बताएँ — हम फ़ॉर्म भर देंगे।",
  "voice.reg.cta": "दबाएँ और दुकान बताएँ",
  "voice.reg.listening": "सुन रहे हैं… अब बोलें",
  "voice.reg.example": "जैसे \"दुकान का नाम आर्या फ़ैशन, मालिक रमेश, श्रेणी अपैरल, शहर मुंबई, क्षेत्र बांद्रा वेस्ट, पता 12 हिल रोड, बैनर सामने की दीवार 12 बाई 8 फ़ीट, क़ीमत 18000\"",
  "voice.reg.filled": "आपकी आवाज़ से {n} फ़ील्ड भरे गए। नीचे संपादित करें।",
  "voice.reg.heard": "सुना:",
  "voice.search.cta": "दबाएँ और बताएँ कि क्या ढूँढ रहे हैं",
  "voice.search.example": "जैसे \"मुंबई में अपैरल 20000 से कम\"",
  "voice.search.applied": "आपकी आवाज़ से {n} फ़िल्टर लागू हुए।",

  "notif.title": "सूचनाएँ",
  "notif.empty": "अभी कोई नया ऑफ़र नहीं।",
  "notif.count": "कुल {n}",
  "notif.unread": "{n} अनदेखे",
  "notif.action": "मोलभाव के लिए टैप करें",
  "notif.item.new": "{buyer} ने {price}/माह का ऑफ़र भेजा",
  "notif.item.counter": "{buyer} ने {price}/माह पर काउंटर किया",
};

const dicts: Record<Lang, Record<Key, string>> = { en, hi };

type Ctx = {
  lang: Lang;
  setLang: (l: Lang) => void;
  t: (k: Key, vars?: Record<string, string | number>) => string;
};
const I18nContext = createContext<Ctx | null>(null);
const STORAGE_KEY = "shopspot.lang";

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLangState] = useState<Lang>("en");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as Lang | null;
      if (saved === "en" || saved === "hi") setLangState(saved);
    } catch {
      // Language selection can fall back to English if browser storage is unavailable.
    }
  }, []);

  const value = useMemo<Ctx>(() => {
    const setLang = (l: Lang) => {
      setLangState(l);
      try {
        localStorage.setItem(STORAGE_KEY, l);
      } catch {
        // Ignore storage failures; the in-memory language state has already updated.
      }
    };
    const t = (k: Key, vars?: Record<string, string | number>) => {
      let s = dicts[lang][k] ?? en[k] ?? String(k);
      if (vars) for (const [n, v] of Object.entries(vars)) s = s.replace(`{${n}}`, String(v));
      return s;
    };
    return { lang, setLang, t };
  }, [lang]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) throw new Error("useI18n must be used within I18nProvider");
  return ctx;
}
