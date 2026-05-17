// Lightweight bilingual (EN/HI) parser to map a free-form spoken sentence
// into structured shop-listing or search fields. No backend required.

export type ShopFields = {
  name?: string;
  ownerName?: string;
  ownerEmail?: string;
  category?: string;
  city?: string;
  area?: string;
  address?: string;
  bannerArea?: string;
  askingPrice?: number;
};

const CATEGORIES = ["Apparel", "Electronics", "Grocery", "Restaurant", "Pharmacy", "Salon", "Other"];
const CATEGORY_ALIASES: Record<string, string> = {
  apparel: "Apparel", clothes: "Apparel", clothing: "Apparel", कपड़े: "Apparel", अपैरल: "Apparel",
  electronics: "Electronics", इलेक्ट्रॉनिक्स: "Electronics", mobile: "Electronics",
  grocery: "Grocery", kirana: "Grocery", किराना: "Grocery",
  restaurant: "Restaurant", food: "Restaurant", cafe: "Restaurant", रेस्तरां: "Restaurant", रेस्टोरेंट: "Restaurant",
  pharmacy: "Pharmacy", medical: "Pharmacy", दवा: "Pharmacy",
  salon: "Salon", parlour: "Salon", parlor: "Salon", सैलून: "Salon",
};

// Section markers map a field key to spoken phrases that introduce it.
// Order matters — longer phrases first.
const MARKERS: Record<keyof ShopFields, string[]> = {
  name:        ["shop name is", "shop name", "name of shop", "store name is", "store name", "दुकान का नाम है", "दुकान का नाम", "नाम है"],
  ownerName:   ["owner name is", "owner name", "my name is", "owner is", "मेरा नाम है", "मालिक का नाम है", "मालिक का नाम"],
  ownerEmail:  ["email is", "email", "ईमेल है", "ईमेल"],
  category:    ["category is", "category", "type is", "type", "श्रेणी है", "श्रेणी"],
  city:        ["city is", "city", "in city", "शहर है", "शहर"],
  area:        ["area is", "area", "locality", "neighbourhood", "neighborhood", "क्षेत्र है", "क्षेत्र", "इलाक़ा", "इलाका"],
  address:     ["full address is", "address is", "address", "located at", "पूरा पता है", "पता है", "पता"],
  bannerArea:  ["banner area is", "banner area", "banner size is", "banner size", "wall size is", "wall size", "wall is", "बैनर क्षेत्र", "बैनर का आकार", "दीवार"],
  askingPrice: ["asking price is", "asking price", "price is", "rent is", "rate is", "price", "rent", "क़ीमत है", "क़ीमत", "किराया है", "किराया", "रेट है", "दाम"],
};

// Strip common filler before/after a value
function clean(v: string): string {
  return v.replace(/[.,;।]+$/g, "").replace(/^(is|are|the|a|an|एक|है)\s+/i, "").trim();
}

function findMarker(lower: string): { key: keyof ShopFields; idx: number; len: number } | null {
  let best: { key: keyof ShopFields; idx: number; len: number } | null = null;
  for (const key of Object.keys(MARKERS) as (keyof ShopFields)[]) {
    for (const m of MARKERS[key]) {
      const idx = lower.indexOf(m);
      if (idx === -1) continue;
      // Prefer earliest, then longest
      if (!best || idx < best.idx || (idx === best.idx && m.length > best.len)) {
        best = { key, idx, len: m.length };
      }
    }
  }
  return best;
}

function parsePrice(s: string): number | undefined {
  const m = s.match(/(\d[\d,]*)\s*(k|थाउज़ंड|थाउजेंड|हज़ार|हजार|lakh|लाख)?/i);
  if (!m) return undefined;
  let n = parseInt(m[1].replace(/,/g, ""), 10);
  if (isNaN(n)) return undefined;
  const unit = (m[2] || "").toLowerCase();
  if (unit.startsWith("k") || unit.includes("हज़") || unit.includes("हज")) n *= 1000;
  if (unit.includes("lakh") || unit.includes("लाख")) n *= 100000;
  return n;
}

export function parseShopFromSpeech(text: string): ShopFields {
  const out: ShopFields = {};
  const original = text.trim();
  const lower = " " + original.toLowerCase() + " ";

  // Email — extract regardless of markers
  const emailMatch = original.match(/[\w.+-]+@[\w-]+\.[\w.-]+/);
  if (emailMatch) out.ownerEmail = emailMatch[0];

  // Category by alias scan (works even without "category" marker)
  for (const [alias, canonical] of Object.entries(CATEGORY_ALIASES)) {
    if (lower.includes(" " + alias + " ") || lower.includes(" " + alias + ".") || lower.includes(" " + alias + ",")) {
      out.category = canonical;
      break;
    }
  }
  if (!out.category) {
    const direct = CATEGORIES.find((c) => lower.includes(" " + c.toLowerCase() + " "));
    if (direct) out.category = direct;
  }

  // Walk markers in order, slicing values between them
  let working = original;
  let workingLower = working.toLowerCase();
  const segments: { key: keyof ShopFields; value: string }[] = [];
  while (true) {
    const hit = findMarker(workingLower);
    if (!hit) break;
    const after = working.slice(hit.idx + hit.len);
    const afterLower = after.toLowerCase();
    const next = findMarker(afterLower);
    const value = next ? after.slice(0, next.idx) : after;
    segments.push({ key: hit.key, value: clean(value) });
    if (!next) break;
    working = after.slice(next.idx);
    workingLower = working.toLowerCase();
  }

  for (const { key, value } of segments) {
    if (!value) continue;
    if (key === "askingPrice") {
      const p = parsePrice(value);
      if (p) out.askingPrice = p;
    } else if (key === "category") {
      const v = value.toLowerCase();
      const alias = Object.entries(CATEGORY_ALIASES).find(([a]) => v.includes(a));
      if (alias) out.category = alias[1];
      else {
        const direct = CATEGORIES.find((c) => v.includes(c.toLowerCase()));
        if (direct) out.category = direct;
      }
    } else if (key === "ownerEmail") {
      const m = value.match(/[\w.+-]+@[\w-]+\.[\w.-]+/);
      if (m) out.ownerEmail = m[0];
    } else if (!out[key]) {
      (out as any)[key] = value;
    }
  }

  // Loose fallback: if a price wasn't bound to a marker, scan whole string
  if (out.askingPrice === undefined) {
    const m = original.match(/(?:₹|rs\.?|inr)\s*(\d[\d,]*)\s*(k|हज़ार|हजार|lakh|लाख)?/i);
    if (m) {
      const p = parsePrice(m[0].replace(/(?:₹|rs\.?|inr)\s*/i, ""));
      if (p) out.askingPrice = p;
    }
  }

  return out;
}

// ---- Search filters ----
export type SearchFilters = {
  query?: string;
  city?: string;
  category?: string;
  maxPrice?: number;
};

export function parseSearchFromSpeech(text: string, knownCities: string[], knownCategories: string[]): SearchFilters {
  const out: SearchFilters = {};
  let rest = " " + text.toLowerCase() + " ";

  const priceMatch = text.toLowerCase().match(/(?:under|below|less than|upto|up to|max|maximum|कम|तक|से कम)\s*₹?\s*(\d[\d,]*)\s*(k|हज़ार|हजार|lakh|लाख)?/);
  if (priceMatch) {
    const p = parsePrice(priceMatch[1] + (priceMatch[2] ? " " + priceMatch[2] : ""));
    if (p) {
      out.maxPrice = p;
      rest = rest.replace(priceMatch[0].toLowerCase(), " ");
    }
  }

  const city = knownCities.find((c) => rest.includes(" " + c.toLowerCase() + " "));
  if (city) {
    out.city = city;
    rest = rest.replace(" " + city.toLowerCase() + " ", " ");
  }

  let cat: string | undefined;
  for (const [alias, canonical] of Object.entries(CATEGORY_ALIASES)) {
    if (rest.includes(" " + alias + " ")) {
      if (knownCategories.includes(canonical)) {
        cat = canonical;
        rest = rest.replace(" " + alias + " ", " ");
        break;
      }
    }
  }
  if (!cat) {
    const direct = knownCategories.find((c) => rest.includes(" " + c.toLowerCase() + " "));
    if (direct) {
      cat = direct;
      rest = rest.replace(" " + direct.toLowerCase() + " ", " ");
    }
  }
  if (cat) out.category = cat;

  const cleaned = rest
    .replace(/\b(in|at|near|show|find|me|please|with|the|a|an|दिखा|दिखाओ|में|कृपया)\b/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (cleaned) out.query = cleaned;
  return out;
}
