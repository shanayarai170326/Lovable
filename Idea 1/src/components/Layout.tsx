import { Link, Outlet, useLocation } from "@tanstack/react-router";
import { Store, Home, Search, PlusSquare, MessageSquare, ShieldCheck } from "lucide-react";
import { useI18n, type Lang } from "@/lib/i18n";
import { NotificationsBell } from "@/components/NotificationsBell";

export function Layout() {
  const location = useLocation();
  const { t, lang, setLang } = useI18n();

  const tabs = [
    { to: "/", label: t("nav.home"), Icon: Home },
    { to: "/browse", label: t("nav.browse"), Icon: Search },
    { to: "/register", label: t("nav.register"), Icon: PlusSquare },
    { to: "/shop-owner", label: t("nav.shopOwner"), Icon: MessageSquare },
    { to: "/admin", label: t("nav.admin"), Icon: ShieldCheck },
  ] as const;

  return (
    <div className="min-h-screen flex flex-col">
      <header className="sticky top-0 z-30 backdrop-blur-md bg-background/80 border-b border-border">
        <div className="container-page flex items-center justify-between py-3">
          <Link to="/" className="flex items-center gap-2">
            <span className="grid place-items-center size-8 rounded-xl bg-primary text-primary-foreground shadow-sm">
              <Store className="size-4" />
            </span>
            <span className="font-display text-lg font-semibold tracking-tight text-ink">
              ShopSpot<span className="text-primary">.</span>
            </span>
          </Link>
          <div className="flex items-center gap-2">
            <NotificationsBell />
            <div
              role="group"
              aria-label={t("lang.label")}
              className="inline-flex items-center rounded-full border border-border bg-background p-0.5 text-xs font-medium"
            >
              {(["en", "hi"] as Lang[]).map((l) => (
                <button
                  key={l}
                  type="button"
                  onClick={() => setLang(l)}
                  aria-pressed={lang === l}
                  className={
                    "px-3 py-1 rounded-full transition-colors " +
                    (lang === l ? "bg-ink text-background" : "text-foreground/70")
                  }
                >
                  {l === "en" ? "EN" : "हिं"}
                </button>
              ))}
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 pb-tabs">
        <Outlet />
      </main>

      <nav
        aria-label="Primary"
        className="fixed bottom-0 inset-x-0 z-40 bg-background/95 backdrop-blur-md border-t border-border safe-bottom"
      >
        <ul className="grid grid-cols-5 max-w-[560px] mx-auto">
          {tabs.map(({ to, label, Icon }) => {
            const active = to === "/" ? location.pathname === "/" : location.pathname.startsWith(to);
            return (
              <li key={to}>
                <Link
                  to={to}
                  className={
                    "flex flex-col items-center justify-center gap-0.5 py-2.5 text-[10px] leading-tight transition-colors " +
                    (active ? "text-primary" : "text-muted-foreground hover:text-foreground")
                  }
                >
                  <span
                    className={
                      "grid place-items-center size-9 rounded-2xl transition-colors " +
                      (active ? "bg-primary/12" : "")
                    }
                  >
                    <Icon className="size-5" />
                  </span>
                  <span className="truncate max-w-[68px] text-center">{label}</span>
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </div>
  );
}
