"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Check, Download, Link2, MessageCircle, Pencil, Share2, Trash2 } from "lucide-react";
import { FittedCard, RatioTabs } from "./PreviewPanel";
import { cardFilename, renderCardBlob, triggerDownload } from "@/components/card/exportCard";
import { Logo } from "@/components/ui/Logo";
import { LangToggle } from "@/components/ui/LangToggle";
import { buildCardModel } from "@/lib/card/model";
import { clearDraft, emptyDraft, getMine, setMine, storeDraft } from "@/lib/draft";
import { useI18n } from "@/lib/i18n";
import { canNativeShare, copyText, facebookUrl, nativeShare, whatsappUrl } from "@/lib/share";
import type { Profile, Ratio } from "@/lib/schema";

export function ProfileView({ profile, slug }: { profile: Profile; slug: string }) {
  const { t } = useI18n();
  const router = useRouter();
  const [ratio, setRatio] = useState<Ratio>("4:5");
  const [mine, setMineState] = useState<{ slug: string; token: string } | null>(null);
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState(false);
  const model = buildCardModel(profile, slug);
  const [url, setUrl] = useState(`/p/${slug}`);
  const text = `${model.title} ${model.titleEmoji} · ${model.name}`;

  useEffect(() => {
    setUrl(`${location.origin}/p/${slug}`);
    const m = getMine();
    if (m?.slug === slug) setMineState(m);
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

  return (
    <div className="min-h-dvh pb-16">
      <header className="mx-auto flex max-w-5xl items-center justify-between gap-3 px-4 py-4">
        <Logo />
        <div className="flex items-center gap-2"><LangToggle /><Link href="/create" className="btn btn-sm btn-primary hidden sm:inline-flex">{t("profile.make")}</Link></div>
      </header>

      <main className="mx-auto grid max-w-5xl gap-8 px-4 pt-4 lg:grid-cols-[minmax(0,1fr)_360px] lg:items-start lg:gap-14">
        <div className="space-y-4">
          <div className="flex justify-center lg:justify-start"><RatioTabs ratio={ratio} onChange={setRatio} /></div>
          <FittedCard model={model} ratio={ratio} maxH="100dvh - 170px" className="lg:mx-0" />
        </div>

        <div className="space-y-5 lg:sticky lg:top-8">
          <div className="card-box space-y-3 p-4">
            <div className="grid grid-cols-2 gap-3">
              <button className="btn btn-sun" onClick={download} disabled={busy}><Download size={18} /> {busy ? t("share.rendering") : t("share.download")}</button>
              <button className="btn btn-lime" onClick={async () => { if (await copyText(url)) { setCopied(true); setTimeout(() => setCopied(false), 1800); } }}>{copied ? <Check size={18} /> : <Link2 size={18} />} {copied ? t("share.copied") : t("share.copy")}</button>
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
    </div>
  );
}
