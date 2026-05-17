import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { CheckCircle2, Upload } from "lucide-react";
import { store } from "@/lib/store";
import { useI18n } from "@/lib/i18n";
import { VoicePanel } from "@/components/VoicePanel";
import { parseShopFromSpeech } from "@/lib/voiceParse";
import shop1 from "@/assets/shop-1.jpg";

export const Route = createFileRoute("/register")({
  component: Register,
});

const inputCls = "w-full bg-background border border-input rounded-lg px-3 py-3 text-[15px] focus:outline-none focus:ring-2 focus:ring-ring/40";

function Register() {
  const { t } = useI18n();
  const [form, setForm] = useState({
    name: "", ownerName: "", ownerEmail: "",
    category: "Apparel", city: "", area: "", address: "",
    bannerArea: "", askingPrice: 12000, proofDoc: "",
  });
  const [done, setDone] = useState(false);
  const [heard, setHeard] = useState<string | null>(null);
  const [status, setStatus] = useState<string | null>(null);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((f) => ({ ...f, [k]: k === "askingPrice" ? +e.target.value : e.target.value }));

  const handleVoice = (text: string) => {
    setHeard(text);
    const parsed = parseShopFromSpeech(text);
    let count = 0;
    setForm((f) => {
      const next = { ...f };
      (Object.keys(parsed) as (keyof typeof parsed)[]).forEach((k) => {
        const v = parsed[k];
        if (v === undefined || v === "") return;
        (next as any)[k] = v;
        count++;
      });
      return next;
    });
    setStatus(count > 0 ? t("voice.reg.filled", { n: count }) : null);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    store.addShop({ ...form, photo: shop1 });
    setDone(true);
  };

  if (done) {
    return (
      <div className="container-page py-12">
        <div className="card-paper p-6 text-center">
          <CheckCircle2 className="size-12 text-success mx-auto" />
          <h1 className="text-xl font-semibold text-ink mt-3">{t("reg.done.title")}</h1>
          <p className="text-sm text-muted-foreground mt-2">{t("reg.done.body")}</p>
          <div className="mt-5 flex flex-col gap-2">
            <Link to="/shop-owner" className="rounded-full bg-ink text-background py-3 text-sm">{t("reg.done.go")}</Link>
            <Link to="/" className="rounded-full border border-border py-3 text-sm">{t("common.home")}</Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container-page py-5">
      <h1 className="text-2xl font-semibold text-ink">{t("reg.title")}</h1>
      <p className="text-sm text-muted-foreground mt-1">{t("reg.subtitle")}</p>

      <VoicePanel
        className="mt-4"
        onResult={handleVoice}
        cta={t("voice.reg.cta")}
        example={t("voice.reg.example")}
        heardText={heard}
        statusText={status}
      />
      <p className="mt-2 text-[11px] text-muted-foreground">{t("voice.reg.hint")}</p>

      <form onSubmit={submit} className="mt-4 space-y-3">
        <Field label={t("reg.shopName")}><input className={inputCls} value={form.name} onChange={set("name")} placeholder="Aarya Fashion Studio" required /></Field>
        <Field label={t("reg.category")}>
          <select className={inputCls} value={form.category} onChange={set("category")}>
            {["Apparel", "Electronics", "Grocery", "Restaurant", "Pharmacy", "Salon", "Other"].map((c) => <option key={c}>{c}</option>)}
          </select>
        </Field>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t("reg.ownerName")}><input className={inputCls} value={form.ownerName} onChange={set("ownerName")} required /></Field>
          <Field label={t("reg.email")}><input required type="email" className={inputCls} value={form.ownerEmail} onChange={set("ownerEmail")} /></Field>
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label={t("reg.city")}><input className={inputCls} value={form.city} onChange={set("city")} placeholder="Mumbai" required /></Field>
          <Field label={t("reg.area")}><input className={inputCls} value={form.area} onChange={set("area")} placeholder="Bandra W" required /></Field>
        </div>
        <Field label={t("reg.address")}><input className={inputCls} value={form.address} onChange={set("address")} required /></Field>
        <Field label={t("reg.bannerArea")}><input className={inputCls} value={form.bannerArea} onChange={set("bannerArea")} placeholder={t("reg.bannerArea_ph")} required /></Field>
        <Field label={t("reg.price")}>
          <input required type="number" className={inputCls} value={form.askingPrice} onChange={set("askingPrice")} />
        </Field>
        <Field label={t("reg.proof")}>
          <div className="relative">
            <input required className={inputCls + " pr-10"} value={form.proofDoc} onChange={set("proofDoc")} placeholder="GST_AARYA_2024.pdf" />
            <Upload className="size-4 absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          </div>
        </Field>

        <div className="border border-dashed border-border rounded-xl p-3 text-xs text-muted-foreground bg-secondary/40">
          {t("reg.photoNote")}
        </div>

        <div className="pt-2 flex flex-col gap-2">
          <button className="rounded-full bg-primary text-primary-foreground py-3.5 text-sm font-medium">{t("reg.submit")}</button>
          <Link to="/" className="rounded-full border border-border py-3 text-center text-sm">{t("common.cancel")}</Link>
        </div>
      </form>
    </div>
  );
}

function Field({ label, children, className = "" }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <label className={`block ${className}`}>
      <div className="text-xs text-muted-foreground mb-1">{label}</div>
      {children}
    </label>
  );
}
