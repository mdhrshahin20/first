"use client";
import { useMemo, useState } from "react";
import { Check, Shuffle, Sparkles } from "lucide-react";
import { CardFrame } from "@/components/card/CardFrame";
import { buildCardModel } from "@/lib/card/model";
import { useI18n } from "@/lib/i18n";
import { THEMES, type Profile, type ThemeId } from "@/lib/schema";
import { TAGLINES } from "@/lib/taglines";
import { TITLES, getTitle, suggestTitles } from "@/lib/titles";
import { THEME_GROUPS, THEME_META, type ThemeGroup } from "@/lib/card/themes";


type Props = {
  profile: Profile; effective: Profile; autoTitle: boolean;
  set: (p: Partial<Profile>) => void; setAutoTitle: (v: boolean) => void;
};

export function StepStyle({ profile, effective, autoTitle, set, setAutoTitle }: Props) {
  const { t, locale } = useI18n();
  const [showAll, setShowAll] = useState(false);
  // 30+ themes are split into groups so only one group's previews are rendered at a time
  const [group, setGroup] = useState<ThemeGroup>(THEME_META[profile.theme].group);
  const groupThemes = THEMES.filter((th) => THEME_META[th].group === group);

  const shown = profile.entries.filter((e) => e.show && (e.answer || e.year));
  const suggestions = useMemo(() => suggestTitles(shown).slice(0, 3), [shown]);
  const lang = profile.lang;

  const shuffle = () => {
    const list = TAGLINES[lang];
    const i = list.indexOf(profile.tagline);
    set({ tagline: list[(i + 1) % list.length] });
  };
  const setLang = (l: "en" | "bn") => {
    const idx = TAGLINES[lang].indexOf(profile.tagline);
    set({ lang: l, tagline: idx >= 0 ? TAGLINES[l][idx % TAGLINES[l].length] : profile.tagline });
  };

  const chooseTitle = (id: string) => { setAutoTitle(false); set({ titleId: id }); };

  return (
    <div className="space-y-8">
      <h1 className="font-display text-4xl font-extrabold leading-[0.95] tracking-tight sm:text-5xl">{t("style.title")}</h1>

      <section>
        <span className="label">{t("style.theme")}</span>
        <div className="mb-3 flex flex-wrap gap-2" role="group" aria-label={t("style.theme")}>
          {THEME_GROUPS.map((g) => (
            <button key={g.id} type="button" aria-pressed={group === g.id} onClick={() => setGroup(g.id)}
              className={`rounded-full border-[3px] border-ink px-3.5 py-1.5 text-sm font-extrabold transition active:scale-95 ${group === g.id ? "bg-ink text-white" : "bg-white hover:bg-sun"}`}>
              {g[locale]}
              {THEME_META[profile.theme].group === g.id && <span className="ml-1.5 inline-block h-2 w-2 rounded-full bg-lime align-middle" aria-hidden />}
            </button>
          ))}
        </div>
        <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-3 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0">
          {groupThemes.map((th) => {
            const on = profile.theme === th;
            return (
              <button key={th} type="button" onClick={() => set({ theme: th })} aria-pressed={on}
                className={`group w-[42%] flex-none snap-start rounded-2xl border-[3px] border-ink p-1.5 text-left transition active:scale-95 sm:w-auto ${on ? "bg-sun shadow-[4px_4px_0_#17120d]" : "bg-white hover:-translate-y-0.5"}`}>
                <CardFrame model={buildCardModel({ ...effective, theme: th }, null, true)} ratio="4:5" className="rounded-xl ring-2 ring-ink" />
                <span className="mt-1.5 flex items-center justify-between px-1 font-display text-sm font-extrabold">{THEME_META[th][locale]}{on && <Check size={16} strokeWidth={3} />}</span>
              </button>
            );
          })}
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between">
          <span className="label !mb-0">{t("style.title_label")}</span>
          {!autoTitle && <button type="button" className="btn btn-sm btn-ghost" onClick={() => setAutoTitle(true)}><Sparkles size={14} /> {locale === "bn" ? "অটো" : "Auto"}</button>}
        </div>
        <p className="mb-2 mt-3 text-sm font-bold text-ink/60">{t("style.suggested")}</p>
        <div className="space-y-2">
          {suggestions.map((s) => {
            const def = getTitle(s.id)!;
            const on = effective.titleId === s.id;
            return (
              <button key={s.id} type="button" onClick={() => chooseTitle(s.id)} aria-pressed={on}
                className={`flex w-full items-center gap-3 rounded-2xl border-[3px] border-ink p-3 text-left transition active:scale-[0.98] ${on ? "bg-lime shadow-[4px_4px_0_#17120d]" : "bg-white hover:-translate-y-0.5"}`}>
                <span className="text-3xl">{def.emoji}</span>
                <span className="min-w-0 flex-1"><span className="block font-display text-lg font-extrabold leading-tight">{locale === "bn" ? def.bn : def.en}</span><span className="block text-sm font-medium text-ink/60">{locale === "bn" ? s.reasonBn : s.reason}</span></span>
                {on && <Check size={20} strokeWidth={3} />}
              </button>
            );
          })}
        </div>

        <button type="button" className="mt-3 text-sm font-extrabold underline decoration-2 underline-offset-4" onClick={() => setShowAll((v) => !v)}>{t("style.all")} ({TITLES.length}) {showAll ? "−" : "+"}</button>
        {showAll && (
          <div className="mt-3 flex flex-wrap gap-2">
            {TITLES.map((def) => (
              <button key={def.id} type="button" onClick={() => chooseTitle(def.id)} aria-pressed={effective.titleId === def.id}
                className={`rounded-full border-[3px] border-ink px-3 py-1.5 text-sm font-extrabold transition ${effective.titleId === def.id ? "bg-lime" : "bg-white hover:bg-sun"}`}>
                {def.emoji} {locale === "bn" ? def.bn : def.en}
              </button>
            ))}
          </div>
        )}

        <div className="mt-4">
          <label className="label" htmlFor="custom-title">{t("style.custom")}</label>
          <input id="custom-title" className="field" maxLength={34} placeholder={t("style.custom_ph")} value={profile.customTitle}
            onChange={(e) => { const v = e.target.value; setAutoTitle(false); set({ customTitle: v, titleId: v.trim() ? "custom" : suggestions[0]?.id ?? "main-character" }); }} />
        </div>
      </section>

      <section>
        <div className="flex items-center justify-between">
          <label className="label !mb-0" htmlFor="tagline">{t("style.tagline")}</label>
          <button type="button" className="btn btn-sm" onClick={shuffle}><Shuffle size={14} /> {t("style.shuffle")}</button>
        </div>
        <textarea id="tagline" rows={3} className="field mt-2 resize-none" maxLength={100} value={profile.tagline} onChange={(e) => set({ tagline: e.target.value })} />
        <p className="mt-1 text-right text-xs font-medium text-ink/45">{profile.tagline.length}/100</p>
      </section>

      <section>
        <span className="label">{t("style.lang")}</span>
        <div className="inline-flex rounded-full border-[3px] border-ink bg-white p-0.5 text-sm font-extrabold">
          {(["bn", "en"] as const).map((l) => (
            <button key={l} type="button" aria-pressed={lang === l} onClick={() => setLang(l)} className={`rounded-full px-4 py-1.5 ${lang === l ? "bg-ink text-white" : ""}`}>{l === "en" ? "English" : "বাংলা"}</button>
          ))}
        </div>
      </section>
    </div>
  );
}
