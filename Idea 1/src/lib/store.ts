// @ts-expect-error - shim path has no .d.ts but resolves at runtime
import { useSyncExternalStoreWithSelector } from "use-sync-external-store/shim/with-selector.js";
import shop1 from "@/assets/shop-1.jpg";
import shop2 from "@/assets/shop-2.jpg";
import shop3 from "@/assets/shop-3.jpg";
import { createDataRepository } from "@/lib/dataRepository";

export type ShopStatus = "pending" | "approved" | "rejected";
export type OfferStatus = "pending" | "countered" | "accepted" | "rejected" | "finalized";

export interface Shop {
  id: string;
  name: string;
  ownerName: string;
  ownerEmail: string;
  category: string;
  city: string;
  area: string;
  address: string;
  bannerArea: string; // e.g. "10ft x 6ft front wall"
  askingPrice: number; // per month INR
  photo: string;
  proofDoc: string;
  status: ShopStatus;
  createdAt: number;
}

export interface Offer {
  id: string;
  shopId: string;
  buyerName: string;
  buyerCompany: string;
  initialPrice: number;
  currentPrice: number;
  durationMonths: number;
  status: OfferStatus;
  // negotiation history
  history: { by: "buyer" | "owner"; price: number; note?: string; at: number }[];
  createdAt: number;
}

export interface AppState {
  shops: Shop[];
  offers: Offer[];
}

const seed: AppState = {
  shops: [
    {
      id: "s1",
      name: "Aarya Fashion Studio",
      ownerName: "Rohit Sharma",
      ownerEmail: "rohit@aarya.in",
      category: "Apparel",
      city: "Mumbai",
      area: "Bandra West",
      address: "Linking Road, Bandra W",
      bannerArea: "Front wall · 12ft × 8ft",
      askingPrice: 18000,
      photo: shop1,
      proofDoc: "GST_AARYA_2024.pdf",
      status: "approved",
      createdAt: Date.now() - 86400000 * 12,
    },
    {
      id: "s2",
      name: "Cellpoint Electronics",
      ownerName: "Anita Verma",
      ownerEmail: "anita@cellpoint.in",
      category: "Electronics",
      city: "Pune",
      area: "FC Road",
      address: "Opp. Fergusson College Gate",
      bannerArea: "Façade hoarding · 20ft × 6ft",
      askingPrice: 32000,
      photo: shop2,
      proofDoc: "SHOP_LICENSE_CELL.pdf",
      status: "approved",
      createdAt: Date.now() - 86400000 * 8,
    },
    {
      id: "s3",
      name: "Krishna Kirana Mart",
      ownerName: "Suresh Patel",
      ownerEmail: "suresh@krishnakirana.in",
      category: "Grocery",
      city: "Ahmedabad",
      area: "Maninagar",
      address: "Maninagar Main Road",
      bannerArea: "Side wall · 8ft × 10ft",
      askingPrice: 9500,
      photo: shop3,
      proofDoc: "AADHAAR_SP.pdf",
      status: "approved",
      createdAt: Date.now() - 86400000 * 5,
    },
    {
      id: "s4",
      name: "Tandoor Junction",
      ownerName: "Mohit Kapoor",
      ownerEmail: "mohit@tandoorj.in",
      category: "Restaurant",
      city: "Delhi",
      area: "Lajpat Nagar",
      address: "Central Market, Lajpat Nagar II",
      bannerArea: "Awning panel · 14ft × 4ft",
      askingPrice: 14000,
      photo: shop1,
      proofDoc: "FSSAI_TJ.pdf",
      status: "pending",
      createdAt: Date.now() - 86400000 * 1,
    },
  ],
  offers: [
    {
      id: "o1",
      shopId: "s1",
      buyerName: "Priya Nair",
      buyerCompany: "Bloom Beauty Co.",
      initialPrice: 14000,
      currentPrice: 16000,
      durationMonths: 3,
      status: "countered",
      history: [
        { by: "buyer", price: 14000, note: "Initial offer for Q1 campaign", at: Date.now() - 86400000 * 2 },
        { by: "owner", price: 16000, note: "Can do 16k, prime location", at: Date.now() - 86400000 * 1 },
      ],
      createdAt: Date.now() - 86400000 * 2,
    },
    {
      id: "o2",
      shopId: "s2",
      buyerName: "Karan Mehta",
      buyerCompany: "NovaTel Mobiles",
      initialPrice: 30000,
      currentPrice: 30000,
      durationMonths: 6,
      status: "pending",
      history: [
        { by: "buyer", price: 30000, note: "6-month exclusive", at: Date.now() - 3600000 * 6 },
      ],
      createdAt: Date.now() - 3600000 * 6,
    },
  ],
};

const dataRepository = createDataRepository();

let state: AppState = seed;
let hydrationPromise: Promise<void> | undefined;
const listeners = new Set<() => void>();

function persist() {
  void dataRepository.save(state).catch((error) => {
    console.error("Failed to persist app data", error);
  });
}
function emit({ shouldPersist = true }: { shouldPersist?: boolean } = {}) {
  if (shouldPersist) persist();
  listeners.forEach((l) => l());
}

export const store = {
  get: () => state,
  subscribe(l: () => void) {
    listeners.add(l);
    return () => listeners.delete(l);
  },
  hydrate() {
    if (!hydrationPromise) {
      hydrationPromise = dataRepository
        .load(seed)
        .then((loadedState) => {
          state = loadedState;
          emit({ shouldPersist: false });
        })
        .catch((error) => {
          hydrationPromise = undefined;
          console.error("Failed to load app data", error);
        });
    }
    return hydrationPromise;
  },
  reset() {
    state = seed;
    void dataRepository.clear().catch((error) => {
      console.error("Failed to clear app data", error);
    });
    emit();
  },
  addShop(s: Omit<Shop, "id" | "status" | "createdAt">) {
    const shop: Shop = { ...s, id: `s${Date.now()}`, status: "pending", createdAt: Date.now() };
    state = { ...state, shops: [shop, ...state.shops] };
    emit();
    return shop;
  },
  setShopStatus(id: string, status: ShopStatus) {
    state = { ...state, shops: state.shops.map((s) => (s.id === id ? { ...s, status } : s)) };
    emit();
  },
  addOffer(o: Omit<Offer, "id" | "status" | "history" | "createdAt" | "currentPrice"> & { note?: string }) {
    const offer: Offer = {
      id: `o${Date.now()}`,
      shopId: o.shopId,
      buyerName: o.buyerName,
      buyerCompany: o.buyerCompany,
      initialPrice: o.initialPrice,
      currentPrice: o.initialPrice,
      durationMonths: o.durationMonths,
      status: "pending",
      history: [{ by: "buyer", price: o.initialPrice, note: o.note, at: Date.now() }],
      createdAt: Date.now(),
    };
    state = { ...state, offers: [offer, ...state.offers] };
    emit();
    return offer;
  },
  counterOffer(id: string, by: "buyer" | "owner", price: number, note?: string) {
    state = {
      ...state,
      offers: state.offers.map((o) =>
        o.id === id
          ? {
              ...o,
              currentPrice: price,
              status: "countered",
              history: [...o.history, { by, price, note, at: Date.now() }],
            }
          : o,
      ),
    };
    emit();
  },
  setOfferStatus(id: string, status: OfferStatus) {
    state = { ...state, offers: state.offers.map((o) => (o.id === id ? { ...o, status } : o)) };
    emit();
  },
};

function shallowEqual(a: unknown, b: unknown): boolean {
  if (Object.is(a, b)) return true;
  if (typeof a !== "object" || a === null || typeof b !== "object" || b === null) return false;
  if (Array.isArray(a) && Array.isArray(b)) {
    if (a.length !== b.length) return false;
    for (let i = 0; i < a.length; i++) if (!Object.is(a[i], b[i])) return false;
    return true;
  }
  const ka = Object.keys(a as object);
  const kb = Object.keys(b as object);
  if (ka.length !== kb.length) return false;
  for (const k of ka) {
    if (!Object.is((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k])) return false;
  }
  return true;
}

export function useStore<T>(selector: (s: AppState) => T): T {
  return useSyncExternalStoreWithSelector(
    store.subscribe,
    () => state,
    () => state,
    selector,
    shallowEqual,
  );
}

export const inr = (n: number) =>
  new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", maximumFractionDigits: 0 }).format(n);
