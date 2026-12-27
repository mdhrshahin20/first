"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { renderSharePreview } from "@/components/card/exportCard";
import { ArrowLeft, ArrowRight, Eye, X } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { LangToggle } from "@/components/ui/LangToggle";
import { CardFrame } from "@/components/card/CardFrame";
import { buildCardModel } from "@/lib/card/model";
import { clearDraft, effectiveProfile, emptyDraft, loadDraft, setMine, storeDraft, type Draft } from "@/lib/draft";
import { useI18n, type TKey } from "@/lib/i18n";
import type { Profile, Ratio } from "@/lib/schema";
import { FittedCard, PreviewPanel, RatioTabs } from "./PreviewPanel";
import { StepFill } from "./StepFill";
import { StepPick } from "./StepPick";
import { StepShare } from "./StepShare";
import { StepStyle } from "./StepStyle";
import { StepYou } from "./StepYou";

const STEPS: TKey[] = ["step.you", "step.pick", "step.fill", "step.style", "step.share"];

export function CreateWizard() {
  const { t } = useI18n();
  const [d, setD] = useState<Draft>(() => emptyDraft());
  const [ready, setReady] = useState(false);
  const [ratio, setRatio] = useState<Ratio>("4:5");
  const [sheet, setSheet] = useState(false);
  const [showErr, setShowErr] = useState(false);
  const top = useRef<HTMLDivElement>(null);

  // hydrate from localStorage (draft survives refreshes / accidental tab closes)
  useEffect(() => {
    const saved = loadDraft();
    if (saved) setD(saved);
    setReady(true);
  }, []);
  useEffect(() => {
    if (!ready) return;
    const id = setTimeout(() => storeDraft(d), 250);
    return () => clearTimeout(id);
  }, [d, ready]);

  const eff = useMemo(() => effectiveProfile(d), [d]);
  const previewModel = useMemo(() => buildCardModel(eff, d.saved?.slug, true), [eff, d.saved]);
  const finalModel = useMemo(() => buildCardModel(eff, d.saved?.slug, false), [eff, d.saved]);

  const set = useCallback((p: Partial<Profile>) => setD((x) => ({ ...x, profile: { ...x.profile, ...p } })), []);
  const setEntries = useCallback((entries: Profile["entries"]) => set({ entries }), [set]);

  const filledShown = eff.entries.filter((e) => e.show && (e.answer || e.year)).length;
  const unfilled = eff.entries.filter((e) => e.show && !e.answer && !e.year).length;
  const canNext = [!!d.profile.name.trim(), d.profile.entries.length > 0, filledShown > 0, true, true][d.step];
  const msg = d.step === 0 ? t("common.need_name") : d.step === 2 ? t("common.need_one") : t("fill.empty");

  const go = (step: number) => {
    setShowErr(false);
    setD((x) => ({ ...x, step, maxStep: Math.max(x.maxStep, step) }));
    requestAnimationFrame(() => top.current?.scrollIntoView({ block: "start", behavior: "smooth" }));
  };
  const next = () => (canNext ? go(Math.min(d.step + 1, STEPS.length - 1)) : setShowErr(true));

  const dirty = !!d.saved && d.savedJson !== JSON.stringify(eff);

  async function save(): Promise<boolean> {
    const body = JSON.stringify(eff);
    if (!d.saved) {
      const r = await fetch("/api/profiles", { method: "POST", headers: { "Content-Type": "application/json" }, body });
      if (!r.ok) return false;
      const { slug, token } = await r.json();
      setMine({ slug, token });
      setD((x) => ({ ...x, saved: { slug, token }, savedJson: body }));
      await uploadPreview(slug, token);
      return true;
    }
    const r = await fetch(`/api/profiles/${d.saved.slug}`, { method: "PUT", headers: { "Content-Type": "application/json", "x-edit-token": d.saved.token }, body });
    if (!r.ok) return false;
    setD((x) => ({ ...x, savedJson: body }));
    await uploadPreview(d.saved.slug, d.saved.token);
    return true;
  }
  // Best effort: the link-preview image is rendered here (real card, Bangla-correct) and stored by the server.
  // A failure never blocks saving; the server falls back to a generated preview.
  async function uploadPreview(slug: string, token: string) {
    if (eff.visibility !== "public") return;
    try {
      const blob = await renderSharePreview(buildCardModel(eff, slug, false));
      await fetch(`/api/profiles/${slug}/preview`, { method: "PUT", headers: { "Content-Type": "image/jpeg", "x-edit-token": token }, body: blob });
    } catch { /* keep going */ }
  }
  // keep the token unless the server confirms: without it the owner could never delete the profile
  async function del(): Promise<boolean> {
    if (!d.saved) return false;
    const r = await fetch(`/api/profiles/${d.saved.slug}`, { method: "DELETE", headers: { "x-edit-token": d.saved.token } });
    if (!r.ok) return false;
    setMine(null);
    clearDraft();
    setD({ ...emptyDraft(), profile: { ...d.profile }, step: 3, maxStep: 3 });
    return true;
  }

  if (!ready) return <div className="grid min-h-dvh place-items-center font-display text-2xl font-extrabold">FIRSTS<span className="text-tomato">.</span></div>;

  return (
    <div className="min-h-dvh pb-28 lg:pb-10">
      <header className="sticky top-0 z-30 border-b-[3px] border-ink bg-paper/95 backdrop-blur-sm">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-3 px-4 py-3">
          <Logo />
          <LangToggle />
        </div>
        <nav className="mx-auto flex max-w-6xl gap-1.5 px-4 pb-3" aria-label="Steps">
          {STEPS.map((k, i) => {
            const reachable = i <= d.maxStep;
            return (
              <button key={k} disabled={!reachable} onClick={() => go(i)} aria-current={d.step === i ? "step" : undefined}
                className={`flex flex-1 flex-col gap-1 text-left transition ${reachable ? "" : "opacity-40"}`}>
                <span className={`h-2 rounded-full border-2 border-ink ${i < d.step ? "bg-ink" : d.step === i ? "bg-tomato" : "bg-white"}`} />
                <span className={`hidden text-[11px] font-extrabold uppercase tracking-wider sm:block ${d.step === i ? "text-ink" : "text-ink/55"}`}>{i + 1}. {t(k)}</span>
              </button>
            );
          })}
        </nav>
      </header>

      <div ref={top} className="mx-auto grid max-w-6xl gap-10 px-4 pt-7 lg:grid-cols-[minmax(0,1fr)_400px]">
        <main className="min-w-0 max-w-xl scroll-mt-32">
          {d.step === 0 && <StepYou profile={d.profile} set={set} showError={showErr} />}
          {d.step === 1 && <StepPick entries={d.profile.entries} setEntries={setEntries} />}
          {d.step === 2 && <StepFill entries={d.profile.entries} setEntries={setEntries} />}
          {d.step === 3 && <StepStyle profile={d.profile} effective={eff} autoTitle={d.autoTitle} set={set} setAutoTitle={(v) => setD((x) => ({ ...x, autoTitle: v }))} />}
          {d.step === 4 && (
            <StepShare model={finalModel} profile={eff} ratio={ratio} setRatio={setRatio} slug={d.saved?.slug ?? null} dirty={dirty} unfilled={unfilled}
              onSave={save} onDelete={del} setVisibility={(v) => set({ visibility: v })} />
          )}
          {showErr && !canNext && <p role="alert" className="mt-4 rounded-2xl border-[3px] border-ink bg-tomato/15 p-3 text-sm font-bold text-tomato">{msg}</p>}

          <div className="mt-8 hidden items-center justify-between lg:flex">
            {d.step > 0 ? <button className="btn" onClick={() => go(d.step - 1)}><ArrowLeft size={18} /> {t("common.back")}</button> : <span />}
            {d.step < STEPS.length - 1 && <button className="btn btn-primary" onClick={next}>{t("common.next")} <ArrowRight size={18} /></button>}
          </div>
        </main>

        <aside className="hidden lg:block">
          {d.step !== 4 && <div className="sticky top-32"><PreviewPanel model={previewModel} ratio={ratio} setRatio={setRatio} /></div>}
          {d.step === 4 && <div className="sticky top-32"><PreviewPanel model={finalModel} ratio={ratio} setRatio={setRatio} /></div>}
        </aside>
      </div>

      {/* mobile bottom bar */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t-[3px] border-ink bg-paper px-4 py-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] lg:hidden">
        <div className="mx-auto flex max-w-xl items-center gap-3">
          <button className="btn btn-ghost !px-3" onClick={() => go(d.step - 1)} disabled={d.step === 0} aria-label={t("common.back")}><ArrowLeft size={22} /></button>
          <button className="btn flex-none !gap-2 !px-4" onClick={() => setSheet(true)}>
            <span className="w-7 flex-none overflow-hidden rounded-[4px] ring-2 ring-ink"><CardFrame model={previewModel} ratio="4:5" /></span>
            <Eye size={18} /> {t("common.preview")}
          </button>
          {d.step < STEPS.length - 1 ? <button className="btn btn-primary ml-auto flex-1" onClick={next}>{t("common.next")} <ArrowRight size={18} /></button> : <span className="flex-1" />}
        </div>
      </div>

      {sheet && (
        <div className="fixed inset-0 z-50 flex flex-col items-center bg-ink/70 p-4 backdrop-blur-sm lg:hidden" role="dialog" aria-modal="true" onClick={() => setSheet(false)}>
          <div className="mb-3 flex w-full max-w-md items-center justify-between" onClick={(e) => e.stopPropagation()}>
            <RatioTabs ratio={ratio} onChange={setRatio} />
            <button className="btn btn-sm" onClick={() => setSheet(false)}><X size={16} /> {t("common.close")}</button>
          </div>
          <div className="flex w-full flex-1 items-center justify-center" onClick={(e) => e.stopPropagation()}>
            <FittedCard model={d.step === 4 ? finalModel : previewModel} ratio={ratio} maxH="100dvh - 120px" className="w-full max-w-md" />
          </div>
        </div>
      )}
    </div>
  );
}
