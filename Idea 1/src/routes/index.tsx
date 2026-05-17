import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, MapPin, ShieldCheck, Sparkles, Handshake, Camera, BadgeIndianRupee } from "lucide-react";
import hero from "@/assets/hero-shopfront.jpg";
import { useStore, inr } from "@/lib/store";
import { useI18n } from "@/lib/i18n";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  const { t } = useI18n();
  const shops = useStore((s) => s.shops.filter((x) => x.status === "approved").slice(0, 6));

  return (
    <div className="container-page pt-4 pb-6 space-y-8">
      {/* Hero */}
      <section>
        <div className="card-paper overflow-hidden relative">
          <img
            src={hero}
            alt="Indian shopfront with banners and posters"
            className="w-full h-44 object-cover"
          />
          <div className="absolute top-3 left-3">
            <span className="pill bg-background/90 backdrop-blur">
              <Sparkles className="size-3.5 text-primary" /> {t("hero.badge")}
            </span>
          </div>
        </div>

        <h1 className="mt-5 text-3xl font-semibold text-ink leading-[1.1]">
          {t("hero.title")}
        </h1>
        <p className="mt-3 text-[15px] text-muted-foreground">
          {t("hero.subtitle")}
        </p>

        <div className="mt-5 flex flex-col gap-2.5">
          <Link
            to="/register"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-primary text-primary-foreground px-5 py-3.5 text-sm font-medium shadow-sm active:scale-[0.99]"
          >
            {t("hero.cta.list")} <ArrowRight className="size-4" />
          </Link>
          <Link
            to="/browse"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-secondary text-foreground px-5 py-3.5 text-sm font-medium active:scale-[0.99]"
          >
            {t("hero.cta.browse")}
          </Link>
        </div>

        <div className="mt-5 card-paper p-4 flex items-center gap-3">
          <span className="grid place-items-center size-10 rounded-xl bg-accent/15 text-accent shrink-0">
            <BadgeIndianRupee className="size-5" />
          </span>
          <div className="text-sm">
            <div className="font-medium text-ink">{t("hero.stat.amount")}</div>
            <div className="text-muted-foreground text-xs">{t("hero.stat.label")}</div>
          </div>
        </div>

        <ul className="mt-4 grid grid-cols-3 gap-2 text-[11px] text-muted-foreground">
          <li className="card-paper px-2.5 py-3 flex flex-col items-center text-center gap-1.5">
            <ShieldCheck className="size-4 text-accent" /> {t("hero.trust.verified")}
          </li>
          <li className="card-paper px-2.5 py-3 flex flex-col items-center text-center gap-1.5">
            <Handshake className="size-4 text-accent" /> {t("hero.trust.counter")}
          </li>
          <li className="card-paper px-2.5 py-3 flex flex-col items-center text-center gap-1.5">
            <Camera className="size-4 text-accent" /> {t("hero.trust.proof")}
          </li>
        </ul>
      </section>

      {/* How it works */}
      <section>
        <h2 className="text-xl font-semibold text-ink">{t("how.title")}</h2>
        <div className="mt-3 space-y-2.5">
          {[
            { t: t("how.s1.t"), d: t("how.s1.d") },
            { t: t("how.s2.t"), d: t("how.s2.d") },
            { t: t("how.s3.t"), d: t("how.s3.d") },
          ].map((s, i) => (
            <div key={i} className="card-paper p-3.5 flex gap-3">
              <div className="text-primary font-display text-xl leading-none w-7 shrink-0">0{i + 1}</div>
              <div>
                <div className="font-medium text-ink text-[15px]">{s.t}</div>
                <p className="mt-0.5 text-[13px] text-muted-foreground leading-relaxed">{s.d}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Featured */}
      <section>
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-xl font-semibold text-ink">{t("live.title")}</h2>
          <Link to="/browse" className="text-sm font-medium text-primary inline-flex items-center gap-1">
            {t("live.seeAll")} <ArrowRight className="size-4" />
          </Link>
        </div>
        <div className="-mx-4 px-4 flex gap-3 overflow-x-auto snap-x snap-mandatory pb-2">
          {shops.map((s) => (
            <Link
              key={s.id}
              to="/browse"
              className="card-paper overflow-hidden shrink-0 w-[78%] snap-start"
            >
              <div className="aspect-[4/3] overflow-hidden">
                <img src={s.photo} alt={s.name} loading="lazy" className="w-full h-full object-cover" />
              </div>
              <div className="p-3">
                <div className="flex items-center justify-between gap-2">
                  <div className="font-medium text-ink truncate">{s.name}</div>
                  <span className="pill shrink-0">{s.category}</span>
                </div>
                <div className="mt-1 text-xs text-muted-foreground flex items-center gap-1">
                  <MapPin className="size-3.5" /> {s.area}, {s.city}
                </div>
                <div className="mt-2 flex items-end justify-between">
                  <div className="text-[11px] text-muted-foreground truncate">{s.bannerArea}</div>
                  <div className="font-display text-base text-primary">{inr(s.askingPrice)}<span className="text-[10px] text-muted-foreground">/mo</span></div>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section>
        <div className="card-paper p-5 bg-ink text-background border-ink">
          <h3 className="text-xl font-semibold leading-snug">{t("cta.title")}</h3>
          <p className="opacity-80 mt-2 text-sm">{t("cta.subtitle")}</p>
          <Link
            to="/register"
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary text-primary-foreground px-5 py-3 text-sm font-medium"
          >
            {t("hero.cta.list")} <ArrowRight className="size-4" />
          </Link>
        </div>
      </section>

      <footer className="pt-4 text-center text-xs text-muted-foreground">
        {t("footer.tagline")} · © {new Date().getFullYear()} {t("footer.copy")}
      </footer>
    </div>
  );
}
