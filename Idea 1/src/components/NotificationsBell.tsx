import { useEffect, useMemo, useRef, useState } from "react";
import { Bell, Inbox } from "lucide-react";
import { useNavigate } from "@tanstack/react-router";
import { useStore, inr } from "@/lib/store";
import { useI18n } from "@/lib/i18n";

const SEEN_KEY = "shopspot.notif.seenAt";

function getSeenAt(): number {
  if (typeof window === "undefined") return 0;
  try {
    return Number(localStorage.getItem(SEEN_KEY) ?? 0);
  } catch {
    return 0;
  }
}

export function NotificationsBell() {
  const { t, lang } = useI18n();
  const navigate = useNavigate();
  const offers = useStore((s) => s.offers);
  const shops = useStore((s) => s.shops);
  const [open, setOpen] = useState(false);
  const [seenAt, setSeenAt] = useState<number>(() => getSeenAt());
  const ref = useRef<HTMLDivElement>(null);

  // Notifications: offers awaiting owner action (last move by buyer, not finalized/rejected)
  const items = useMemo(() => {
    return offers
      .map((o) => {
        const last = o.history[o.history.length - 1];
        const shop = shops.find((s) => s.id === o.shopId);
        return { offer: o, shop, last };
      })
      .filter(
        (x) =>
          x.shop &&
          x.last &&
          x.last.by === "buyer" &&
          (x.offer.status === "pending" || x.offer.status === "countered"),
      )
      .sort((a, b) => b.last!.at - a.last!.at);
  }, [offers, shops]);

  const unread = items.filter((i) => i.last!.at > seenAt).length;

  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, [open]);

  const toggle = () => {
    const next = !open;
    setOpen(next);
    if (next) {
      const now = Date.now();
      try {
        localStorage.setItem(SEEN_KEY, String(now));
      } catch {
        // Ignore private-mode storage failures; the bell can still open normally.
      }
      setSeenAt(now);
    }
  };

  const openOffer = (offerId: string) => {
    setOpen(false);
    navigate({ to: "/shop-owner", search: { offerId } });
  };

  const fmtTime = (at: number) => {
    const diff = Date.now() - at;
    const m = Math.floor(diff / 60000);
    if (m < 1) return lang === "hi" ? "अभी" : "now";
    if (m < 60) return lang === "hi" ? `${m} मि` : `${m}m`;
    const h = Math.floor(m / 60);
    if (h < 24) return lang === "hi" ? `${h} घं` : `${h}h`;
    const d = Math.floor(h / 24);
    return lang === "hi" ? `${d} दि` : `${d}d`;
  };

  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        onClick={toggle}
        aria-label={t("notif.title")}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="relative grid place-items-center size-9 rounded-full border border-border bg-background hover:bg-secondary transition-colors"
      >
        <Bell className="size-4 text-foreground" />
        {unread > 0 && (
          <span
            aria-label={t("notif.unread", { n: unread })}
            className="absolute -top-1 -right-1 min-w-[18px] h-[18px] px-1 rounded-full bg-primary text-primary-foreground text-[10px] font-semibold grid place-items-center border-2 border-background"
          >
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label={t("notif.title")}
          className="absolute right-0 mt-2 w-[88vw] max-w-[360px] rounded-2xl border border-border bg-card shadow-xl overflow-hidden z-50"
        >
          <div className="px-4 py-3 border-b border-border flex items-center justify-between">
            <div className="font-display text-sm text-ink">{t("notif.title")}</div>
            <span className="text-[11px] text-muted-foreground">
              {t("notif.count", { n: items.length })}
            </span>
          </div>

          {items.length === 0 ? (
            <div className="px-5 py-8 text-center text-sm text-muted-foreground">
              <Inbox className="size-6 mx-auto mb-2 opacity-60" />
              {t("notif.empty")}
            </div>
          ) : (
            <ul className="max-h-[60vh] overflow-auto divide-y divide-border">
              {items.map(({ offer, shop, last }) => {
                const isNew = last!.at > seenAt;
                return (
                  <li key={offer.id}>
                    <button
                      type="button"
                      onClick={() => openOffer(offer.id)}
                      className="w-full text-left px-4 py-3 hover:bg-secondary/60 transition-colors flex gap-3 items-start"
                    >
                      <img
                        src={shop!.photo}
                        alt={shop!.name}
                        className="size-10 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-2">
                          {isNew && <span className="size-2 rounded-full bg-primary shrink-0" />}
                          <div className="text-sm font-medium text-ink truncate">{shop!.name}</div>
                          <div className="ml-auto text-[10px] text-muted-foreground shrink-0">
                            {fmtTime(last!.at)}
                          </div>
                        </div>
                        <div className="text-[12px] text-muted-foreground truncate mt-0.5">
                          {offer.status === "countered"
                            ? t("notif.item.counter", {
                                buyer: offer.buyerCompany,
                                price: inr(offer.currentPrice),
                              })
                            : t("notif.item.new", {
                                buyer: offer.buyerCompany,
                                price: inr(offer.currentPrice),
                              })}
                        </div>
                        {last!.note && (
                          <div className="text-[11px] text-muted-foreground/80 truncate mt-0.5 italic">
                            "{last!.note}"
                          </div>
                        )}
                        <div className="text-[11px] text-primary mt-1">{t("notif.action")} →</div>
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}
