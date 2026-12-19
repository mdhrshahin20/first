"use client";
import { useEffect, useState } from "react";
import { ChevronDown, ChevronUp, Eye, EyeOff, Lock, Trash2 } from "lucide-react";
import { CUSTOM_EMOJIS, getCatalogItem } from "@/lib/catalog";
import { useI18n } from "@/lib/i18n";
import { Toggle } from "@/components/ui/Toggle";
import type { Entry } from "@/lib/schema";

export function StepFill({ entries, setEntries }: { entries: Entry[]; setEntries: (e: Entry[]) => void }) {
  const { t, locale } = useI18n();
  const [open, setOpen] = useState<string | null>(null);

  useEffect(() => {
    if (open === null || !entries.some((e) => e.id === open)) {
      const firstEmpty = entries.find((e) => !e.answer && !e.year) ?? entries[0];
      setOpen(firstEmpty?.id ?? null);
    }
  }, [entries, open]);

  const patch = (id: string, p: Partial<Entry>) => setEntries(entries.map((e) => (e.id === id ? { ...e, ...p } : e)));
  const move = (i: number, d: -1 | 1) => {
    const j = i + d;
    if (j < 0 || j >= entries.length) return;
    const next = [...entries];
    [next[i], next[j]] = [next[j], next[i]];
    setEntries(next);
  };

  if (!entries.length) return <p className="card-box p-6 text-lg font-bold">{t("fill.empty")}</p>;

  return (
    <div className="space-y-5">
      <div>
        <h1 className="font-display text-4xl font-extrabold leading-[0.95] tracking-tight sm:text-5xl">{t("fill.title")}</h1>
        <p className="mt-3 text-base font-medium text-ink/70">{t("fill.sub")}</p>
      </div>

      <ol className="space-y-3">
        {entries.map((e, i) => {
          const cat = getCatalogItem(e.key);
          const label = cat ? (locale === "bn" ? cat.bn : cat.en) : e.label;
          const emoji = cat?.emoji ?? e.emoji;
          const ph = locale === "bn" ? cat?.phBn : cat?.ph;
          const sensitive = !!cat?.sensitive;
          const isOpen = open === e.id;
          const filled = !!(e.answer || e.year);
          return (
            <li key={e.id} className={`rounded-3xl border-[3px] border-ink bg-white transition ${isOpen ? "shadow-[5px_5px_0_#17120d]" : ""} ${!e.show ? "opacity-70" : ""}`}>
              <div className="flex items-center gap-2 p-3">
                <button type="button" className="flex min-w-0 flex-1 items-center gap-3 text-left" onClick={() => setOpen(isOpen ? null : e.id)} aria-expanded={isOpen}>
                  <span className="grid h-11 w-11 flex-none place-items-center rounded-2xl border-[3px] border-ink bg-sun text-2xl">{emoji}</span>
                  <span className="min-w-0">
                    <span className="flex items-center gap-1.5 font-display text-base font-extrabold leading-tight">{label}{sensitive && <Lock size={12} className="text-ink/50" />}{!e.show && <EyeOff size={14} className="text-ink/50" />}</span>
                    <span className="block truncate text-sm font-medium text-ink/60">{filled ? [e.answer, e.year].filter(Boolean).join(" · ") : sensitive && !e.show ? t("fill.hidden") : "—"}</span>
                  </span>
                </button>
                <div className="flex flex-none items-center">
                  <button type="button" aria-label={t("fill.up")} onClick={() => move(i, -1)} disabled={i === 0} className="grid h-9 w-9 place-items-center rounded-full hover:bg-ink/10 disabled:opacity-25"><ChevronUp size={18} /></button>
                  <button type="button" aria-label={t("fill.down")} onClick={() => move(i, 1)} disabled={i === entries.length - 1} className="grid h-9 w-9 place-items-center rounded-full hover:bg-ink/10 disabled:opacity-25"><ChevronDown size={18} /></button>
                </div>
              </div>

              {isOpen && (
                <div className="space-y-3 border-t-[3px] border-dashed border-ink/25 p-4">
                  {!cat && (
                    <div className="flex gap-2">
                      <select aria-label="emoji" className="field !w-20 !px-2 text-center text-2xl" value={e.emoji} onChange={(ev) => patch(e.id, { emoji: ev.target.value })}>
                        {CUSTOM_EMOJIS.map((x) => <option key={x}>{x}</option>)}
                      </select>
                      <input className="field" value={e.label} maxLength={32} onChange={(ev) => patch(e.id, { label: ev.target.value })} />
                    </div>
                  )}
                  <div>
                    <label className="label" htmlFor={`a-${e.id}`}>{t("fill.answer")}</label>
                    <input id={`a-${e.id}`} className="field" value={e.answer} maxLength={60} placeholder={ph?.answer} onChange={(ev) => patch(e.id, { answer: ev.target.value })} />
                  </div>
                  <div>
                    <label className="label" htmlFor={`y-${e.id}`}>{t("fill.year")}</label>
                    <input id={`y-${e.id}`} className="field" value={e.year} maxLength={16} placeholder={ph?.year} onChange={(ev) => patch(e.id, { year: ev.target.value })} />
                  </div>
                  <div>
                    <label className="label flex justify-between" htmlFor={`s-${e.id}`}><span>{t("fill.story")}</span><span className="font-medium normal-case tracking-normal text-ink/45">{e.story.length}/110</span></label>
                    <input id={`s-${e.id}`} className="field" value={e.story} maxLength={110} placeholder={ph?.story} onChange={(ev) => patch(e.id, { story: ev.target.value })} />
                  </div>

                  <div className="flex items-center justify-between gap-3 rounded-2xl bg-paper p-3">
                    <div className="min-w-0">
                      <p className="flex items-center gap-1.5 font-display text-sm font-extrabold">{e.show ? <Eye size={15} /> : <EyeOff size={15} />} {t("fill.show")}</p>
                      {sensitive && !e.show && <p className="mt-0.5 text-xs font-medium text-ink/65">{t("fill.private_note")}</p>}
                      {sensitive && e.show && <p className="mt-0.5 text-xs font-bold text-tomato">{t("fill.public_warn")}</p>}
                      {e.show && !filled && <p className="mt-0.5 text-xs font-bold text-tomato">{t("fill.need")}</p>}
                    </div>
                    <Toggle checked={e.show} onChange={(v) => patch(e.id, { show: v })} label={t("fill.show")} />
                  </div>

                  <button type="button" className="btn btn-sm btn-ghost !text-tomato" onClick={() => setEntries(entries.filter((x) => x.id !== e.id))}><Trash2 size={15} /> {t("fill.remove")}</button>
                </div>
              )}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
