"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Download, Eye, Link2, MessageCircle, Pencil, Share2, Trash2 } from "lucide-react";
import { CardFrame } from "@/components/card/CardFrame";
import { cardFilename, renderCardBlob, triggerDownload } from "@/components/card/exportCard";
import { Logo } from "@/components/ui/Logo";
import { LangToggle } from "@/components/ui/LangToggle";
import { buildCardModel, RATIO_SIZE } from "@/lib/card/model";
import { clearDraft, emptyDraft, getMine, setMine, storeDraft, visitorId } from "@/lib/draft";
import { useI18n } from "@/lib/i18n";
import { canNativeShare, copyText, facebookUrl, nativeShare, whatsappUrl } from "@/lib/share";
import { RATIOS, type Profile, type Ratio } from "@/lib/schema";

export function ProfileView({ profile, slug, initialViews }: { profile: Profile; slug: string; initialViews: number }) {
  const { t, locale } = useI18n();
  const [views, setViews] = useState(initialViews);
  const router = useRouter();
  const [ratio, setRatio] = useState<Ratio>("4:5");
  const [mine, setMineState] = useState<{ slug: string; token: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const model = buildCardModel(profile, slug);
  const [url, setUrl] = useState(`/p/${slug}`);
  const text = `${model.title} ${model.titleEmoji} · ${model.name}`;

  // phones open on the story shape; larger screens keep the feed shape
  useEffect(() => { if (window.matchMedia("(max-width: 767px)").matches) setRatio("9:16"); }, []);

  useEffect(() => {
    setUrl(`${location.origin}/p/${slug}`);
    const m = getMine();
    if (m?.slug === slug) setMineState(m);
  }, [slug]);

  // count this visit; scripts run only in real browsers, so link-preview robots are mostly left out
  useEffect(() => {
    const visitor = visitorId();
    if (!visitor) return;
    const m = getMine();
    const headers: Record<string, string> = { "Content-Type": "application/json" };
    if (m?.slug === slug) headers["x-edit-token"] = m.token;
    fetch(`/api/profiles/${slug}/view`, { method: "POST", headers, body: JSON.stringify({ visitor }) })
      .then((r) => (r.ok ? r.json() : null))
      .then((j) => { if (j) setViews(j.views); })
      .catch(() => {});
  }, [slug]);

  async function download() {
    setBusy(true);
    try { triggerDownload(await renderCardBlob(model, ratio, "png"), cardFilename(profile.name, ratio, "png")); } catch {}
    setBusy(false);
  }
  async function share() {
    const blob = await renderCardBlob(model, ratio, "png").catch(() => null);
    const file = blob ? new File([blob], cardFilename(profile.name, ratio, "png"), { type: "image/png" }) : undefined;
    try { await nativeShare({ url, title: "FIRSTS", text, file }); } catch {}
  }
  async function edit() {
    if (!mine) return;
    const r = await fetch(`/api/profiles/${slug}`, { headers: { "x-edit-token": mine.token }, cache: "no-store" });
    if (!r.ok) return;
    const { profile: full } = (await r.json()) as { profile: Profile };
    storeDraft({ ...emptyDraft(), profile: full, autoTitle: false, step: 2, maxStep: 4, saved: mine, savedJson: JSON.stringify(full) });
    router.push("/create");
  }
  async function del() {
    if (!mine || !window.confirm(t("share.delete_confirm"))) return;
    const r = await fetch(`/api/profiles/${slug}`, { method: "DELETE", headers: { "x-edit-token": mine.token } });
    if (r.ok) { setMine(null); clearDraft(); router.push("/"); }
  }

  const { w, h } = RATIO_SIZE[ratio];
  const copyBtn = async () => { if (await copyText(url)) { setCopied(true); setTimeout(() => setCopied(false), 1800); } };

  return (
    <div className="min-h-dvh pb-32 lg:pb-0">
      <header className="mx-auto flex max-w-[1600px] items-center justify-between gap-3 px-4 py-3 sm:py-4">
        <Logo large />
        <div className="flex items-center gap-2"><LangToggle /><Link href="/create" className="btn btn-sm btn-primary hidden sm:inline-flex">{t("profile.make")}</Link></div>
      </header>

      <main className="mx-auto grid max-w-[1600px] gap-6 px-3 pt-1 sm:px-4 lg:grid-cols-[auto_minmax(300px,400px)] lg:items-start lg:justify-center lg:gap-12">
        {/* the card is a picture-like layout, so give search engines and screen readers a real heading */}
        <h1 className="sr-only">{model.lang === "bn" ? `${model.name}: ${model.title}` : `${model.name} is ${model.title}`}</h1>
        {/* the card takes the whole stage; the ratio switch is a small, quiet control in its corner */}
        <div className="mx-auto w-full max-w-[var(--mw)] lg:w-[min(48vw,var(--mwl))] lg:max-w-none" style={{ ["--mw" as string]: `calc((100dvh - 190px) * ${w / h})`, ["--mwl" as string]: `calc((100dvh - 118px) * ${w / h})`, minWidth: "min(100%, 280px)" }}>
          <div className="relative">
            <CardFrame model={model} ratio={ratio} className="rounded-2xl shadow-[0_18px_40px_-12px_rgba(23,18,13,0.55)] ring-[3px] ring-ink" />
            <div role="tablist" aria-label={t("share.feed")} className="absolute right-2 top-2 z-10 flex gap-px rounded-md bg-white/75 p-px text-[10px] font-normal leading-none text-ink/60 ring-1 ring-ink/20 backdrop-blur-sm">
              {RATIOS.map((r) => (
                <button key={r} role="tab" aria-selected={ratio === r} aria-label={r} onClick={() => setRatio(r)}
                  className={`rounded px-1.5 py-1 transition ${ratio === r ? "bg-ink/10 text-ink" : "hover:bg-ink/5"}`}>{r}</button>
              ))}
            </div>
          </div>
          {views > 0 && (
            <p className="mt-3 flex items-center justify-center gap-1.5 text-sm font-extrabold text-ink/70">
              <Eye size={16} /> {t(views === 1 ? "views.one" : "views.many").replace("{n}", views.toLocaleString(locale === "bn" ? "bn-BD" : "en-US"))}
            </p>
          )}
        </div>

        <div className="space-y-5 lg:sticky lg:top-6">
          <div className="card-box hidden space-y-3 p-4 lg:block">
            <button className="btn btn-sun w-full" onClick={download} disabled={busy}><Download size={18} /> {busy ? t("share.rendering") : t("share.download")}</button>
            <button className="btn btn-lime w-full" onClick={copyBtn}>{copied ? <Check size={18} /> : <Link2 size={18} />} {copied ? t("share.copied") : t("share.copy")}</button>
            <div className="grid grid-cols-2 gap-3">
              <a className="btn !bg-[#1877f2] !text-white" href={facebookUrl(url)} target="_blank" rel="noopener noreferrer"><span className="font-display text-lg leading-none">f</span> {t("share.facebook")}</a>
              <a className="btn !bg-[#25d366]" href={whatsappUrl(url, text)} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} /> {t("share.whatsapp")}</a>
            </div>
            {canNativeShare() && <button className="btn w-full" onClick={share}><Share2 size={18} /> {t("share.share")}</button>}
          </div>

          {mine && (
            <div className="card-box space-y-3 bg-sun/50 p-4">
              <p className="font-display text-lg font-extrabold">{t("profile.yours")}</p>
              <div className="flex flex-wrap gap-2">
                <button className="btn btn-sm" onClick={edit}><Pencil size={15} /> {t("profile.edit")}</button>
                <button className="btn btn-sm btn-ghost !text-tomato" onClick={del}><Trash2 size={15} /> {t("share.delete")}</button>
              </div>
            </div>
          )}

          <div className="rounded-3xl border-[3px] border-ink bg-tomato p-5 text-white shadow-[6px_6px_0_#17120d]">
            <p className="font-display text-3xl font-extrabold leading-[0.95]">{t("final.title")}</p>
            <p className="mt-2 font-medium text-white/85">{t("profile.make_sub")}</p>
            <Link href="/create" className="btn btn-sun mt-4">{t("profile.make")} <ArrowRight size={18} strokeWidth={3} /></Link>
          </div>
        </div>
      </main>

      {/* phones: the main actions stay within thumb reach */}
      <div className="fixed inset-x-0 bottom-0 z-30 border-t-[3px] border-ink bg-cream px-3 pt-2.5 lg:hidden" style={{ paddingBottom: "max(0.625rem, env(safe-area-inset-bottom))" }}>
        <div className="mx-auto flex max-w-md gap-2 [&_.btn]:min-w-0 [&_.btn]:whitespace-nowrap [&_.btn]:!px-3 [&_.btn]:!text-sm">
          <button className="btn btn-sun flex-[1.3]" onClick={download} disabled={busy}><Download size={17} /> {busy ? t("share.rendering") : t("share.download")}</button>
          {canNativeShare()
            ? <button className="btn flex-1 !bg-[#25d366]" onClick={share}><Share2 size={18} /> {t("share.share")}</button>
            : <a className="btn flex-1 !bg-[#25d366]" href={whatsappUrl(url, text)} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} /> {t("share.whatsapp")}</a>}
          <button className="btn btn-lime shrink-0 !px-3.5" onClick={copyBtn} aria-label={t("share.copy")}>{copied ? <Check size={18} /> : <Link2 size={18} />}</button>
        </div>
      </div>
    </div>
  );
}
