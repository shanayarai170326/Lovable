import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { MapPin, Search, SlidersHorizontal, X } from "lucide-react";
import { useStore, inr, store, type Shop } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { VoicePanel } from "@/components/VoicePanel";
import { parseSearchFromSpeech } from "@/lib/voiceParse";

export const Route = createFileRoute("/browse")({
  component: Browse,
});

function Browse() {
  const { t } = useI18n();
  const shops = useStore((s) => s.shops.filter((x) => x.status === "approved"));
  const [q, setQ] = useState("");
  const [city, setCity] = useState<string>("all");
  const [cat, setCat] = useState<string>("all");
  const [max, setMax] = useState<number>(50000);
  const [filtersOpen, setFiltersOpen] = useState(false);
  const [selected, setSelected] = useState<Shop | null>(null);
  const [heard, setHeard] = useState<string | null>(null);
  const [voiceStatus, setVoiceStatus] = useState<string | null>(null);

  const cities = useMemo(() => Array.from(new Set(shops.map((s) => s.city))), [shops]);
  const cats = useMemo(() => Array.from(new Set(shops.map((s) => s.category))), [shops]);

  const handleVoice = (text: string) => {
    setHeard(text);
    const parsed = parseSearchFromSpeech(text, cities, cats);
    let count = 0;
    if (parsed.maxPrice !== undefined) {
      const n = Math.min(50000, Math.max(1000, parsed.maxPrice));
      setMax(n);
      count++;
    }
    if (parsed.city) { setCity(parsed.city); count++; }
    if (parsed.category) { setCat(parsed.category); count++; }
    setQ(parsed.query || "");
    if (parsed.query) count++;
    setVoiceStatus(count > 0 ? t("voice.search.applied", { n: count }) : null);
  };

  const filtered = shops.filter((s) => {
    if (q && !(`${s.name} ${s.area} ${s.city}`.toLowerCase().includes(q.toLowerCase()))) return false;
    if (city !== "all" && s.city !== city) return false;
    if (cat !== "all" && s.category !== cat) return false;
    if (s.askingPrice > max) return false;
    return true;
  });

  return (
    <div className="container-page py-5">
      <h1 className="text-2xl font-semibold text-ink">{t("browse.title")}</h1>
      <p className="text-sm text-muted-foreground mt-1">{t("browse.subtitle")}</p>

      <VoicePanel
        className="mt-4"
        onResult={handleVoice}
        cta={t("voice.search.cta")}
        example={t("voice.search.example")}
        heardText={heard}
        statusText={voiceStatus}
      />

      <div className="mt-3 flex items-center gap-2">
        <label className="relative flex-1">
          <Search className="size-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder={t("browse.search")}
            className="w-full bg-background border border-input rounded-full pl-9 pr-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring/40"
          />
        </label>
        <button
          onClick={() => setFiltersOpen(true)}
          className="size-11 grid place-items-center rounded-full bg-ink text-background shrink-0"
          aria-label={t("browse.filters")}
        >
          <SlidersHorizontal className="size-4" />
        </button>
      </div>

      <div className="mt-3 flex gap-2 overflow-x-auto -mx-4 px-4 pb-1">
        {city !== "all" && <Chip onClear={() => setCity("all")}>{city}</Chip>}
        {cat !== "all" && <Chip onClear={() => setCat("all")}>{cat}</Chip>}
        {max < 50000 && <Chip onClear={() => setMax(50000)}>≤ {inr(max)}</Chip>}
        <span className="pill ml-auto shrink-0">{t("browse.count", { n: filtered.length })}</span>
      </div>

      <div className="mt-4 space-y-3">
        {filtered.map((s) => (
          <button key={s.id} onClick={() => setSelected(s)} className="card-paper overflow-hidden text-left w-full flex active:scale-[0.99] transition-transform">
            <img src={s.photo} alt={s.name} loading="lazy" className="w-28 h-28 object-cover shrink-0" />
            <div className="p-3 flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <div className="font-medium text-ink truncate">{s.name}</div>
                <span className="pill shrink-0">{s.category}</span>
              </div>
              <div className="mt-1 text-xs text-muted-foreground flex items-center gap-1 truncate">
                <MapPin className="size-3.5 shrink-0" /> {s.area}, {s.city}
              </div>
              <div className="text-[11px] text-muted-foreground mt-1 truncate">{s.bannerArea}</div>
              <div className="mt-1.5 font-display text-lg text-primary">
                {inr(s.askingPrice)}<span className="text-[10px] text-muted-foreground">/mo</span>
              </div>
            </div>
          </button>
        ))}
        {filtered.length === 0 && (
          <div className="card-paper p-8 text-center text-sm text-muted-foreground">{t("browse.empty")}</div>
        )}
      </div>

      {filtersOpen && (
        <Sheet onClose={() => setFiltersOpen(false)} title={t("browse.filters")}>
          <div className="space-y-4">
            <FilterGroup label={t("browse.city")} value={city} options={["all", ...cities]} onChange={setCity} allLabel={t("browse.all")} />
            <FilterGroup label={t("browse.category")} value={cat} options={["all", ...cats]} onChange={setCat} allLabel={t("browse.all")} />
            <div>
              <div className="text-xs text-muted-foreground mb-2">{t("browse.maxPrice")} · {inr(max)}</div>
              <input
                type="range"
                min={5000}
                max={50000}
                step={500}
                value={max}
                onChange={(e) => setMax(+e.target.value)}
                className="w-full accent-[var(--primary)]"
              />
            </div>
            <button
              onClick={() => setFiltersOpen(false)}
              className="w-full rounded-full bg-primary text-primary-foreground py-3 text-sm font-medium"
            >
              {t("browse.show", { n: filtered.length })}
            </button>
          </div>
        </Sheet>
      )}

      {selected && <OfferDialog shop={selected} onClose={() => setSelected(null)} />}
    </div>
  );
}

function Chip({ children, onClear }: { children: React.ReactNode; onClear: () => void }) {
  return (
    <button onClick={onClear} className="pill bg-primary/10 text-primary border-primary/30 shrink-0">
      {children} <X className="size-3" />
    </button>
  );
}

function FilterGroup({ label, value, options, onChange, allLabel }: { label: string; value: string; options: string[]; onChange: (v: string) => void; allLabel: string }) {
  return (
    <div>
      <div className="text-xs text-muted-foreground mb-2">{label}</div>
      <div className="flex flex-wrap gap-2">
        {options.map((o) => (
          <button
            key={o}
            onClick={() => onChange(o)}
            className={
              "px-3 py-1.5 rounded-full text-xs border transition-colors " +
              (value === o ? "bg-ink text-background border-ink" : "bg-background border-border text-foreground/70")
            }
          >
            {o === "all" ? allLabel : o}
          </button>
        ))}
      </div>
    </div>
  );
}

function Sheet({ title, children, onClose }: { title: string; children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 bg-ink/40 backdrop-blur-sm flex items-end justify-center" onClick={onClose}>
      <div className="bg-card w-full max-w-[560px] rounded-t-3xl border-t border-x border-border max-h-[85vh] overflow-auto safe-bottom" onClick={(e) => e.stopPropagation()}>
        <div className="flex justify-center pt-2"><div className="w-10 h-1.5 rounded-full bg-border" /></div>
        <div className="px-5 pt-3 pb-2 flex items-center justify-between">
          <div className="font-display text-lg text-ink">{title}</div>
          <button onClick={onClose} className="size-9 grid place-items-center rounded-full hover:bg-secondary"><X className="size-4" /></button>
        </div>
        <div className="px-5 pb-5">{children}</div>
      </div>
    </div>
  );
}

function OfferDialog({ shop, onClose }: { shop: Shop; onClose: () => void }) {
  const { t } = useI18n();
  const [buyerName, setBuyerName] = useState("");
  const [buyerCompany, setBuyerCompany] = useState("");
  const [price, setPrice] = useState(shop.askingPrice);
  const [months, setMonths] = useState(3);
  const [note, setNote] = useState("");
  const [done, setDone] = useState(false);

  const submit = () => {
    if (!buyerName || !buyerCompany) return;
    store.addOffer({ shopId: shop.id, buyerName, buyerCompany, initialPrice: price, durationMonths: months, note });
    setDone(true);
  };

  return (
    <Sheet onClose={onClose} title={shop.name}>
      <div className="rounded-xl overflow-hidden mb-4">
        <img src={shop.photo} alt={shop.name} className="w-full h-40 object-cover" />
      </div>
      <div className="flex items-start justify-between gap-3 mb-4">
        <div className="text-xs text-muted-foreground flex items-center gap-1 min-w-0">
          <MapPin className="size-3.5 shrink-0" />
          <span className="truncate">{shop.address}, {shop.area}, {shop.city}</span>
        </div>
        <div className="text-right shrink-0">
          <div className="text-[10px] text-muted-foreground">{t("offer.asking")}</div>
          <div className="font-display text-xl text-primary">{inr(shop.askingPrice)}</div>
        </div>
      </div>

      {done ? (
        <div className="rounded-xl bg-success/10 text-success p-4 text-sm">
          {t("offer.sent")}
          <button onClick={onClose} className="mt-3 w-full rounded-full bg-ink text-background py-2.5 text-sm">{t("common.close")}</button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-3">
          <Field label={t("offer.your_name")}><input value={buyerName} onChange={(e) => setBuyerName(e.target.value)} className={inputCls} placeholder="Priya Nair" /></Field>
          <Field label={t("offer.company")}><input value={buyerCompany} onChange={(e) => setBuyerCompany(e.target.value)} className={inputCls} placeholder="Bloom Beauty" /></Field>
          <Field label={t("offer.price")}><input type="number" value={price} onChange={(e) => setPrice(+e.target.value)} className={inputCls} /></Field>
          <Field label={t("offer.months")}><input type="number" min={1} value={months} onChange={(e) => setMonths(+e.target.value)} className={inputCls} /></Field>
          <Field label={t("offer.note")} className="col-span-2"><textarea value={note} onChange={(e) => setNote(e.target.value)} rows={2} className={inputCls} placeholder={t("offer.note_ph")} /></Field>
          <button onClick={submit} className="col-span-2 rounded-full bg-primary text-primary-foreground py-3 text-sm font-medium">{t("offer.send")}</button>
        </div>
      )}
    </Sheet>
  );
}

const inputCls = "w-full bg-background border border-input rounded-lg px-3 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-ring/40";

function Field({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <div className="text-xs text-muted-foreground mb-1">{label}</div>
      {children}
    </label>
  );
}
