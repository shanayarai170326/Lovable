import { createFileRoute } from "@tanstack/react-router";
import { Check, FileText, MapPin, RotateCcw, X } from "lucide-react";
import { useStore, store, inr, type Shop } from "@/lib/store";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/admin")({
  component: Admin,
});

function Admin() {
  const { t } = useI18n();
  const shops = useStore((s) => s.shops);
  const pending = shops.filter((s) => s.status === "pending");
  const approved = shops.filter((s) => s.status === "approved");
  const rejected = shops.filter((s) => s.status === "rejected");

  return (
    <div className="container-page py-5">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-ink">{t("admin.title")}</h1>
          <p className="text-sm text-muted-foreground mt-1">{t("admin.subtitle")}</p>
        </div>
        <button onClick={() => store.reset()} className="rounded-full border border-border px-3 py-1.5 text-[11px] inline-flex items-center gap-1.5 shrink-0">
          <RotateCcw className="size-3" /> {t("admin.reset")}
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2 mt-4">
        <Stat label={t("admin.pending")} n={pending.length} accent="warning" />
        <Stat label={t("admin.live")} n={approved.length} accent="success" />
        <Stat label={t("admin.rejected")} n={rejected.length} accent="destructive" />
      </div>

      <Section title={t("admin.section.pending")} items={pending} actions />
      <Section title={t("admin.section.approved")} items={approved} />
      {rejected.length > 0 && <Section title={t("admin.section.rejected")} items={rejected} />}
    </div>
  );
}

function Stat({ label, n, accent }: { label: string; n: number; accent: "warning" | "success" | "destructive" }) {
  const cls =
    accent === "warning" ? "text-warning-foreground bg-warning/30"
    : accent === "success" ? "text-success bg-success/15"
    : "text-destructive bg-destructive/15";
  return (
    <div className="card-paper p-3 text-center">
      <div className={"inline-flex pill mb-1 " + cls}>{label}</div>
      <div className="font-display text-2xl text-ink">{n}</div>
    </div>
  );
}

function Section({ title, items, actions = false }: { title: string; items: Shop[]; actions?: boolean }) {
  const { t } = useI18n();
  if (items.length === 0) return null;
  return (
    <div className="mt-6">
      <h2 className="text-lg font-semibold text-ink mb-3">{title}</h2>
      <div className="space-y-3">
        {items.map((s) => (
          <div key={s.id} className="card-paper p-3">
            <div className="flex gap-3">
              <img src={s.photo} alt={s.name} className="size-16 rounded-lg object-cover shrink-0" />
              <div className="flex-1 min-w-0">
                <div className="font-medium text-ink truncate">{s.name}</div>
                <div className="text-[11px] text-muted-foreground flex items-center gap-1 truncate">
                  <MapPin className="size-3 shrink-0" /> {s.area}, {s.city} · {s.category}
                </div>
                <div className="text-[11px] text-muted-foreground flex items-center gap-1 mt-0.5 truncate">
                  <FileText className="size-3 shrink-0" /> {s.proofDoc}
                </div>
                <div className="font-display text-base text-primary mt-1">{inr(s.askingPrice)}<span className="text-[10px] text-muted-foreground">/mo</span></div>
              </div>
            </div>
            {actions && (
              <div className="grid grid-cols-2 gap-2 mt-3">
                <button onClick={() => store.setShopStatus(s.id, "rejected")} className="rounded-full border border-destructive/40 text-destructive py-2 text-xs inline-flex items-center justify-center gap-1">
                  <X className="size-3" /> {t("admin.reject")}
                </button>
                <button onClick={() => store.setShopStatus(s.id, "approved")} className="rounded-full bg-primary text-primary-foreground py-2 text-xs inline-flex items-center justify-center gap-1">
                  <Check className="size-3" /> {t("admin.approve")}
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
