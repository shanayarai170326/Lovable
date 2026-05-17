import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Check, MapPin, MessageSquare, X } from "lucide-react";
import { useStore, store, inr, type Offer, type Shop } from "@/lib/store";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/shop-owner")({
  validateSearch: (s: Record<string, unknown>) => ({
    offerId: typeof s.offerId === "string" ? s.offerId : undefined,
  }),
  component: ShopOwner,
});

function ShopOwner() {
  const { t } = useI18n();
  const offers = useStore((s) => s.offers);
  const shops = useStore((s) => s.shops);
  const { offerId } = Route.useSearch();
  const [tab, setTab] = useState<"shops" | "offers">("offers");

  useEffect(() => {
    if (offerId) setTab("offers");
  }, [offerId]);

  return (
    <div className="container-page py-5">
      <h1 className="text-2xl font-semibold text-ink">{t("owner.title")}</h1>
      <p className="text-sm text-muted-foreground mt-1">{t("owner.subtitle")}</p>

      <div className="mt-4 flex p-1 rounded-full bg-secondary border border-border">
        <TabBtn active={tab === "offers"} onClick={() => setTab("offers")}>{t("owner.tab.offers")} · {offers.length}</TabBtn>
        <TabBtn active={tab === "shops"} onClick={() => setTab("shops")}>{t("owner.tab.shops")} · {shops.length}</TabBtn>
      </div>

      {tab === "offers" ? <Offers focusOfferId={offerId} /> : <MyShops />}
    </div>
  );
}

function TabBtn({ active, onClick, children }: { active: boolean; onClick: () => void; children: React.ReactNode }) {
  return (
    <button
      onClick={onClick}
      className={"flex-1 px-4 py-2 rounded-full text-sm font-medium transition-colors " + (active ? "bg-ink text-background" : "text-foreground/70")}
    >
      {children}
    </button>
  );
}

function Offers({ focusOfferId }: { focusOfferId?: string }) {
  const { t } = useI18n();
  const offers = useStore((s) => s.offers);
  const shops = useStore((s) => s.shops);
  const [active, setActive] = useState<Offer | null>(null);

  useEffect(() => {
    if (!focusOfferId) return;
    const found = offers.find((o) => o.id === focusOfferId);
    if (found) setActive(found);
  }, [focusOfferId, offers]);

  if (offers.length === 0) {
    return <div className="card-paper p-8 mt-5 text-center text-sm text-muted-foreground">{t("owner.empty")}</div>;
  }

  return (
    <div className="space-y-3 mt-5">
      {offers.map((o) => {
        const shop = shops.find((s) => s.id === o.shopId);
        if (!shop) return null;
        return <OfferCard key={o.id} offer={o} shop={shop} onOpen={() => setActive(o)} />;
      })}
      {active && <NegotiateDialog offer={active} shop={shops.find((s) => s.id === active.shopId)!} onClose={() => setActive(null)} />}
    </div>
  );
}

function statusColor(status: string) {
  switch (status) {
    case "pending": return "bg-warning/20 text-warning-foreground border-warning/40";
    case "countered": return "bg-primary/15 text-primary border-primary/30";
    case "accepted": case "finalized": case "approved": return "bg-success/15 text-success border-success/30";
    case "rejected": return "bg-destructive/15 text-destructive border-destructive/30";
    default: return "";
  }
}

type StatusKey = "status.pending" | "status.countered" | "status.accepted" | "status.finalized" | "status.rejected" | "status.approved";

function OfferCard({ offer, shop, onOpen }: { offer: Offer; shop: Shop; onOpen: () => void }) {
  const { t } = useI18n();
  const last = offer.history[offer.history.length - 1];
  const lastBy = last.by === "owner" ? t("owner.you") : t("owner.buyer");
  return (
    <button onClick={onOpen} className="card-paper overflow-hidden text-left w-full active:scale-[0.99] transition-transform">
      <div className="flex">
        <img src={shop.photo} alt={shop.name} className="w-24 h-24 object-cover shrink-0" />
        <div className="p-3 flex-1 min-w-0">
          <div className="flex items-start justify-between gap-2">
            <div className="min-w-0">
              <div className="font-medium text-ink truncate">{shop.name}</div>
              <div className="text-[11px] text-muted-foreground flex items-center gap-1 truncate">
                <MapPin className="size-3 shrink-0" /> {shop.area}, {shop.city}
              </div>
            </div>
            <span className={"pill capitalize shrink-0 " + statusColor(offer.status)}>{t(`status.${offer.status}` as StatusKey)}</span>
          </div>
          <div className="text-[11px] text-muted-foreground mt-1 truncate">{offer.buyerCompany} · {offer.durationMonths}mo · {t("owner.last_by")} {lastBy}</div>
          <div className="mt-1 flex items-end justify-between">
            <div className="font-display text-lg text-primary">{inr(offer.currentPrice)}</div>
            <span className="text-xs text-primary inline-flex items-center gap-1"><MessageSquare className="size-3.5" /> {t("owner.open")}</span>
          </div>
        </div>
      </div>
    </button>
  );
}

function NegotiateDialog({ offer, shop, onClose }: { offer: Offer; shop: Shop; onClose: () => void }) {
  const { t } = useI18n();
  const [counter, setCounter] = useState(offer.currentPrice);
  const [note, setNote] = useState("");
  const live = useStore((s) => s.offers.find((o) => o.id === offer.id)) ?? offer;

  const send = (by: "owner" | "buyer") => {
    store.counterOffer(offer.id, by, counter, note || undefined);
    setNote("");
  };
  const accept = () => store.setOfferStatus(offer.id, "finalized");
  const reject = () => { store.setOfferStatus(offer.id, "rejected"); onClose(); };

  return (
    <div className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-sm flex items-end justify-center" onClick={onClose}>
      <div className="bg-card w-full max-w-[560px] rounded-t-3xl border-t border-x border-border max-h-[92vh] flex flex-col safe-bottom" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-center pt-2"><div className="w-10 h-1.5 rounded-full bg-border" /></div>
        <div className="px-5 pt-3 pb-3 border-b border-border flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div className="font-display text-lg text-ink truncate">{shop.name}</div>
            <div className="text-xs text-muted-foreground truncate">{live.buyerCompany} · {live.durationMonths} {t("offer.months").toLowerCase()}</div>
          </div>
          <button onClick={onClose} className="size-9 grid place-items-center rounded-full hover:bg-secondary shrink-0"><X className="size-4" /></button>
        </div>

        <div className="px-5 py-4 space-y-2.5 overflow-auto flex-1">
          {live.history.map((h, i) => (
            <div key={i} className={"flex " + (h.by === "owner" ? "justify-end" : "justify-start")}>
              <div className={"max-w-[82%] rounded-2xl px-3.5 py-2 text-sm border " + (h.by === "owner" ? "bg-primary text-primary-foreground border-primary" : "bg-secondary border-border")}>
                <div className="text-[10px] uppercase tracking-wide opacity-70">{h.by === "owner" ? t("owner.you") : t("owner.buyer")}</div>
                <div className="font-display text-base">{inr(h.price)}</div>
                {h.note && <div className="opacity-90 mt-0.5 text-[13px]">{h.note}</div>}
              </div>
            </div>
          ))}
        </div>

        {live.status === "finalized" ? (
          <div className="m-5 mt-0 rounded-xl bg-success/10 text-success p-4 text-sm">
            {t("owner.deal", { price: inr(live.currentPrice), months: live.durationMonths })}
          </div>
        ) : live.status === "rejected" ? (
          <div className="m-5 mt-0 rounded-xl bg-destructive/10 text-destructive p-4 text-sm">{t("owner.rejected")}</div>
        ) : (
          <div className="px-5 py-3 border-t border-border space-y-3 bg-card">
            <div className="grid grid-cols-2 gap-2">
              <label className="block">
                <div className="text-[11px] text-muted-foreground mb-1">{t("owner.counter")}</div>
                <input type="number" value={counter} onChange={(e) => setCounter(+e.target.value)} className="w-full bg-background border border-input rounded-lg px-3 py-2.5 text-sm" />
              </label>
              <label className="block">
                <div className="text-[11px] text-muted-foreground mb-1">{t("owner.note")}</div>
                <input value={note} onChange={(e) => setNote(e.target.value)} className="w-full bg-background border border-input rounded-lg px-3 py-2.5 text-sm" placeholder={t("owner.note_ph")} />
              </label>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={() => send("buyer")} className="rounded-full border border-border py-2.5 text-sm">{t("owner.counter_buyer")}</button>
              <button onClick={() => send("owner")} className="rounded-full bg-ink text-background py-2.5 text-sm">{t("owner.counter_owner")}</button>
            </div>
            <div className="grid grid-cols-2 gap-2">
              <button onClick={reject} className="rounded-full border border-destructive/40 text-destructive py-2.5 text-sm inline-flex items-center justify-center gap-1.5"><X className="size-3.5" /> {t("owner.reject")}</button>
              <button onClick={accept} className="rounded-full bg-primary text-primary-foreground py-2.5 text-sm font-medium inline-flex items-center justify-center gap-1.5"><Check className="size-3.5" /> {t("owner.finalize")}</button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

function MyShops() {
  const { t } = useI18n();
  const shops = useStore((s) => s.shops);
  return (
    <div className="space-y-3 mt-5">
      {shops.map((s) => (
        <div key={s.id} className="card-paper overflow-hidden flex">
          <img src={s.photo} alt={s.name} className="w-24 h-24 object-cover shrink-0" />
          <div className="p-3 flex-1 min-w-0">
            <div className="flex items-center justify-between gap-2">
              <div className="font-medium text-ink truncate">{s.name}</div>
              <span className={"pill capitalize shrink-0 " + statusColor(s.status)}>{t(`status.${s.status}` as StatusKey)}</span>
            </div>
            <div className="text-[11px] text-muted-foreground mt-1 truncate">{s.area}, {s.city}</div>
            <div className="text-[11px] text-muted-foreground truncate">{s.bannerArea}</div>
            <div className="font-display text-base text-primary mt-1">{inr(s.askingPrice)}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
