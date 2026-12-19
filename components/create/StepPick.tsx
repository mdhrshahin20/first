"use client";
import { useState } from "react";
import { Check, Lock, Plus, X } from "lucide-react";
import { CATALOG, CUSTOM_EMOJIS } from "@/lib/catalog";
import { newEntry } from "@/lib/draft";
import { useI18n } from "@/lib/i18n";
import { MAX_ENTRIES } from "@/lib/site";
import type { Entry } from "@/lib/schema";

export function StepPick({ entries, setEntries }: { entries: Entry[]; setEntries: (e: Entry[]) => void }) {
  const { t, locale } = useI18n();
  const [label, setLabel] = useState("");
  const [emoji, setEmoji] = useState(CUSTOM_EMOJIS[0]);
  const full = entries.length >= MAX_ENTRIES;

  const toggle = (key: string) => {
    const has = entries.find((e) => e.key === key);
    if (has) setEntries(entries.filter((e) => e.key !== key));
    else if (!full) setEntries([...entries, newEntry(key)]);
  };
  const addCustom = () => {
    const l = label.trim();
    if (!l || full) return;
    setEntries([...entries, newEntry("custom", { label: l.slice(0, 32), emoji })]);
    setLabel("");
  };
  const customs = entries.filter((e) => e.key === "custom");

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-4xl font-extrabold leading-[0.95] tracking-tight sm:text-5xl">{t("pick.title")}</h1>
        <p className="mt-3 text-base font-medium text-ink/70">{t("pick.sub")}</p>
        <p className={`mt-2 inline-block rounded-full border-[3px] border-ink px-3 py-1 text-sm font-extrabold ${full ? "bg-tomato text-white" : "bg-lime"}`}>
          {entries.length}/{MAX_ENTRIES} {t("pick.count")}
        </p>
        {full && <p className="mt-2 text-sm font-bold text-tomato">{t("pick.max")}</p>}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {CATALOG.map((c, i) => {
          const on = entries.some((e) => e.key === c.key);
          return (
            <button key={c.key} type="button" onClick={() => toggle(c.key)} aria-pressed={on} disabled={!on && full}
              className={`relative flex min-h-[84px] flex-col items-start justify-between gap-1 rounded-2xl border-[3px] border-ink p-3 text-left transition active:scale-95 disabled:opacity-40 ${on ? "animate-pop bg-sun shadow-[4px_4px_0_#17120d]" : "bg-white hover:-translate-y-0.5"}`}
              style={{ rotate: on ? "0deg" : i % 2 ? "0.6deg" : "-0.6deg" }}>
              <span className="text-3xl leading-none">{c.emoji}</span>
              <span className="font-display text-[15px] font-extrabold leading-tight">{locale === "bn" ? c.bn : c.en}</span>
              {c.sensitive && <span className="flex items-center gap-1 text-[11px] font-bold uppercase tracking-wide text-ink/55"><Lock size={11} /> {t("pick.private")}</span>}
              {on && <span className="absolute right-2 top-2 grid h-6 w-6 place-items-center rounded-full border-2 border-ink bg-lime"><Check size={14} strokeWidth={3} /></span>}
            </button>
          );
        })}
      </div>

      <div className="card-box p-4">
        <p className="label !mb-3">{t("pick.custom")}</p>
        <div className="flex gap-2">
          <select aria-label="emoji" className="field !w-20 !px-2 text-center text-2xl" value={emoji} onChange={(e) => setEmoji(e.target.value)}>
            {CUSTOM_EMOJIS.map((e) => <option key={e}>{e}</option>)}
          </select>
          <input className="field" placeholder={t("pick.custom_ph")} value={label} maxLength={32} onChange={(e) => setLabel(e.target.value)} onKeyDown={(e) => e.key === "Enter" && addCustom()} />
          <button type="button" className="btn btn-sm btn-lime" onClick={addCustom} disabled={!label.trim() || full} aria-label={t("pick.custom")}><Plus size={18} /></button>
        </div>
        {customs.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-2">
            {customs.map((c) => (
              <span key={c.id} className="inline-flex items-center gap-1.5 rounded-full border-[3px] border-ink bg-sun py-1 pl-3 pr-1.5 text-sm font-extrabold">
                {c.emoji} {c.label}
                <button type="button" aria-label="remove" onClick={() => setEntries(entries.filter((e) => e.id !== c.id))} className="grid h-6 w-6 place-items-center rounded-full bg-ink text-white"><X size={12} /></button>
              </span>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
