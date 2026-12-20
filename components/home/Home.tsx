"use client";
import Link from "next/link";
import { ArrowRight, Lock } from "lucide-react";
import { CardFrame } from "@/components/card/CardFrame";
import { Logo } from "@/components/ui/Logo";
import { LangToggle } from "@/components/ui/LangToggle";
import { buildCardModel } from "@/lib/card/model";
import { CATALOG } from "@/lib/catalog";
import { useI18n, type Locale } from "@/lib/i18n";
import { sampleFor } from "@/lib/samples";
import type { ThemeId } from "@/lib/schema";
import type { LegacyTheme } from "@/lib/card/themes";

const cardFor = (t: ThemeId, locale: Locale) => buildCardModel(sampleFor(t, locale), t === "idcard" ? "tahmid-4k2x" : null);

// the home page showcases the five signature themes; the rest live in the theme picker
const THEME_CAPTION: Record<LegacyTheme, { name: string; line: string; bn: string }> = {
  idcard: { name: "ID Card", line: "plain and easy to read", bn: "সাদামাটা, সহজে পড়া যায়" },
  midnight: { name: "Midnight", line: "dark, premium, loud", bn: "ডার্ক, প্রিমিয়াম, বোল্ড" },
  retro: { name: "Retro Memories", line: "a scrapbook from your childhood", bn: "ছোটবেলার স্ক্র্যাপবুক" },
  playful: { name: "Playful", line: "stickers, colour, chaos", bn: "স্টিকার, রং, হইহুল্লোড়" },
  minimal: { name: "Minimal", line: "quiet, editorial, typographic", bn: "শান্ত, এডিটোরিয়াল" },
};

export function Home() {
  const { t, locale } = useI18n();
  const CTA = (props: { size?: "lg" | "md"; className?: string }) => (
    <Link href="/create" className={`btn btn-primary ${props.size === "lg" ? "btn-lg" : ""} ${props.className ?? ""}`}>
      {t("nav.create")} <ArrowRight size={props.size === "lg" ? 24 : 18} strokeWidth={3} />
    </Link>
  );
  const model = (th: ThemeId) => cardFor(th, locale);
  const ticker = CATALOG.map((c) => `${locale === "bn" ? c.bn : c.en} ${c.emoji}`);

  return (
    <div className="overflow-x-clip">
      {/* nav */}
      <header className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-4">
        <Logo />
        <div className="flex items-center gap-2">
          <LangToggle />
          <Link href="/create" className="btn btn-sm btn-primary hidden sm:inline-flex">{t("nav.create_short")}</Link>
        </div>
      </header>

      {/* hero */}
      <section className="mx-auto grid max-w-6xl gap-10 px-4 pb-16 pt-6 lg:grid-cols-[1.05fr_0.95fr] lg:items-center lg:pt-10">
        <div>
          <p className="hand -rotate-2 text-2xl text-tomato sm:text-3xl">{t("home.kicker")}</p>
          <h1 className="mt-3 font-display text-[clamp(2.7rem,8.4vw,5.4rem)] font-extrabold leading-[0.92] tracking-tight">
            {t("hero.h1a")}{" "}
            <span className="relative inline-block -rotate-1 rounded-2xl border-[3px] border-ink bg-lime px-3 shadow-[5px_5px_0_#17120d]">{t("hero.h1b")}</span>
          </h1>
          <p className="mt-7 max-w-xl text-lg font-medium leading-relaxed text-ink/80 sm:text-xl">{t("hero.sub")}</p>
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <CTA size="lg" />
            <a href="#how" className="btn btn-ghost">{t("hero.see")}</a>
          </div>
          <p className="hand mt-4 text-2xl text-ink/70">{t("hero.note")}</p>
        </div>

        <div className="relative mx-auto w-full max-w-[460px] pb-6" aria-label="Example FIRSTS cards">
          <div className="absolute -right-2 top-10 w-[68%] rotate-[9deg] sm:-right-8"><CardFrame model={model("retro")} ratio="4:5" className="rounded-2xl ring-[3px] ring-ink shadow-[0_20px_40px_-14px_rgba(23,18,13,.5)]" /></div>
          <div className="absolute -left-2 top-24 w-[68%] -rotate-[8deg] sm:-left-4"><CardFrame model={model("playful")} ratio="4:5" className="rounded-2xl ring-[3px] ring-ink shadow-[0_20px_40px_-14px_rgba(23,18,13,.5)]" /></div>
          <div className="relative mx-auto w-[82%] animate-floaty" style={{ ["--r" as string]: "2deg" }}>
            <CardFrame model={model("idcard")} ratio="4:5" className="rounded-2xl ring-[3px] ring-ink shadow-[0_28px_50px_-14px_rgba(23,18,13,.65)]" />
          </div>
          <span className="absolute -bottom-7 -left-2 z-10 grid h-24 w-24 -rotate-12 place-items-center rounded-full border-[3px] border-ink bg-pink text-center font-display text-sm font-extrabold leading-tight shadow-[3px_3px_0_#17120d]"><span className="max-w-[5rem]">{t("home.badge")} ✌️</span></span>
        </div>
      </section>

      {/* ticker */}
      <div className="border-y-[3px] border-ink bg-ink py-3 text-white" aria-hidden>
        <div className="flex w-max animate-marquee gap-10 whitespace-nowrap font-display text-xl font-extrabold uppercase tracking-wide">
          {[...ticker, ...ticker].map((x, i) => <span key={i} className={i % 3 === 0 ? "text-lime" : ""}>{x} <span className="text-tomato">✦</span></span>)}
        </div>
      </div>

      {/* how */}
      <section id="how" className="mx-auto max-w-6xl px-4 py-20">
        <h2 className="max-w-2xl font-display text-4xl font-extrabold leading-[0.95] tracking-tight sm:text-6xl">{t("how.title")}</h2>
        <ol className="mt-12 grid gap-6 md:grid-cols-3">
          {([["1", "how.1.t", "how.1.d", "bg-sky", "-rotate-1", "✍️"], ["2", "how.2.t", "how.2.d", "bg-sun", "rotate-1", "🎨"], ["3", "how.3.t", "how.3.d", "bg-pink", "-rotate-[0.5deg]", "🚀"]] as const).map(([n, tt, dd, bg, rot, em]) => (
            <li key={n} className={`relative rounded-3xl border-[3px] border-ink ${bg} ${rot} p-6 pt-8 shadow-[7px_7px_0_#17120d]`}>
              <span className="absolute -top-6 left-5 grid h-12 w-12 place-items-center rounded-full border-[3px] border-ink bg-white font-display text-2xl font-extrabold">{n}</span>
              <span className="absolute right-5 top-4 text-4xl">{em}</span>
              <h3 className="font-display text-3xl font-extrabold">{t(tt)}</h3>
              <p className="mt-2 text-base font-medium leading-relaxed text-ink/80">{t(dd)}</p>
            </li>
          ))}
        </ol>
      </section>

      {/* categories */}
      <section className="border-y-[3px] border-ink bg-cream py-20">
        <div className="mx-auto max-w-6xl px-4">
          <h2 className="max-w-3xl font-display text-4xl font-extrabold leading-[0.95] tracking-tight sm:text-6xl">{t("cats.title")}</h2>
          <p className="mt-4 flex max-w-2xl items-start gap-2 text-lg font-medium text-ink/75"><Lock size={20} className="mt-1 flex-none" /> {t("cats.sub")}</p>
          <div className="mt-10 flex flex-wrap gap-3">
            {CATALOG.map((c, i) => (
              <span key={c.key} className={`inline-flex items-center gap-2 rounded-full border-[3px] border-ink px-4 py-2.5 font-display text-base font-extrabold shadow-[3px_3px_0_#17120d] transition hover:-translate-y-1 hover:rotate-0 ${["bg-white", "bg-sun", "bg-pink", "bg-mint", "bg-sky", "bg-lilac"][i % 6]}`} style={{ rotate: `${((i * 7) % 5) - 2}deg` }}>
                <span className="text-xl">{c.emoji}</span>{locale === "bn" ? c.bn : c.en}{c.sensitive && <Lock size={13} className="opacity-60" />}
              </span>
            ))}
            <span className="inline-flex items-center rounded-full border-[3px] border-dashed border-ink px-4 py-2.5 font-display text-base font-extrabold">+ {t("pick.custom")}</span>
          </div>
        </div>
      </section>

      {/* themes */}
      <section className="mx-auto max-w-6xl px-4 py-20">
        <h2 className="font-display text-4xl font-extrabold leading-[0.95] tracking-tight sm:text-6xl">{t("themes.title")}</h2>
        <p className="mt-4 max-w-xl text-lg font-medium text-ink/75">{t("themes.sub")}</p>
        <div className="-mx-4 mt-12 flex snap-x gap-6 overflow-x-auto px-4 pb-6 md:mx-0 md:grid md:grid-cols-5 md:overflow-visible md:px-0">
          {(Object.keys(THEME_CAPTION) as LegacyTheme[]).map((th, i) => (
            <figure key={th} className="w-[68%] flex-none snap-center transition hover:-translate-y-2 sm:w-[44%] md:w-auto" style={{ rotate: `${[0, 1, -0.8, 1.4, -1][i]}deg` }}>
              <CardFrame model={model(th)} ratio="4:5" className="rounded-2xl ring-[3px] ring-ink shadow-[7px_7px_0_#17120d]" />
              <figcaption className="mt-4"><span className="font-display text-xl font-extrabold">{locale === "bn" && th === "idcard" ? "আইডি কার্ড" : THEME_CAPTION[th].name}</span><br /><span className="hand text-xl text-ink/70">{locale === "bn" ? THEME_CAPTION[th].bn : THEME_CAPTION[th].line}</span></figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* final CTA */}
      <section className="border-y-[3px] border-ink bg-tomato px-4 py-20 text-center text-white">
        <h2 className="mx-auto max-w-3xl font-display text-5xl font-extrabold leading-[0.92] tracking-tight sm:text-7xl">{t("final.title")}</h2>
        <div className="mt-9 flex justify-center"><Link href="/create" className="btn btn-lg btn-sun">{t("nav.create")} <ArrowRight size={24} strokeWidth={3} /></Link></div>
        <p className="hand mt-4 text-2xl text-white/85">{t("hero.note")}</p>
      </section>

      <footer className="mx-auto flex max-w-6xl flex-col items-start justify-between gap-6 px-4 py-10 sm:flex-row sm:items-center">
        <div><Logo /><p className="mt-2 max-w-xs text-sm font-medium text-ink/65">{t("footer.made")}</p></div>
        <nav className="flex gap-6 text-sm font-extrabold"><Link href="/privacy" className="underline decoration-2 underline-offset-4">{t("footer.privacy")}</Link><Link href="/about" className="underline decoration-2 underline-offset-4">{t("footer.about")}</Link></nav>
      </footer>
    </div>
  );
}
