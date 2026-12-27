"use client";
import { useRef, useState } from "react";
import Link from "next/link";
import { Check, Download, ExternalLink, Link2, MessageCircle, Share2, Trash2 } from "lucide-react";
import { FittedCard, RatioTabs } from "./PreviewPanel";
import { cardFilename, renderCardBlob, triggerDownload } from "@/components/card/exportCard";
import type { CardModel } from "@/lib/card/model";
import { useI18n } from "@/lib/i18n";
import { burst } from "@/lib/confetti";
import { canNativeShare, copyText, facebookUrl, nativeShare, whatsappUrl } from "@/lib/share";
import type { Profile, Ratio } from "@/lib/schema";

type Props = {
  model: CardModel; profile: Profile; ratio: Ratio; setRatio: (r: Ratio) => void;
  slug: string | null; dirty: boolean; unfilled: number;
  onSave: () => Promise<boolean>; onDelete: () => Promise<boolean>; setVisibility: (v: "public" | "private") => void;
};

export function StepShare({ model, profile, ratio, setRatio, slug, dirty, unfilled, onSave, onDelete, setVisibility }: Props) {
  const { t } = useI18n();
  const [saving, setSaving] = useState(false);
  const [err, setErr] = useState("");
  const [delErr, setDelErr] = useState("");
  const [copied, setCopied] = useState(false);
  const [busy, setBusy] = useState<"" | "png" | "jpeg" | "share">("");
  const genBtn = useRef<HTMLButtonElement>(null);
  const url = slug && typeof location !== "undefined" ? `${location.origin}/p/${slug}` : "";
  const text = `${model.title} ${model.titleEmoji} · ${model.name}`;

  async function save() {
    setSaving(true); setErr("");
    const first = !slug;
    const ok = await onSave().catch(() => false);
    setSaving(false);
    if (!ok) setErr(t("share.err_save"));
    else if (first) burst(genBtn.current);
  }
  async function download(fmt: "png" | "jpeg") {
    setBusy(fmt); setErr("");
    try {
      const blob = await renderCardBlob(model, ratio, fmt);
      triggerDownload(blob, cardFilename(profile.name, ratio, fmt === "png" ? "png" : "jpg"));
    } catch { setErr(t("share.err_render")); }
    setBusy("");
  }
  async function share() {
    setBusy("share"); setErr("");
    try {
      const blob = await renderCardBlob(model, ratio, "png").catch(() => null);
      const file = blob ? new File([blob], cardFilename(profile.name, ratio, "png"), { type: "image/png" }) : undefined;
      await nativeShare({ url, title: "FIRSTS", text, file });
    } catch { /* share sheet failed: the other buttons still work */ }
    setBusy("");
  }
  async function copy() { if (await copyText(url)) { setCopied(true); setTimeout(() => setCopied(false), 1800); } }
  async function del() {
    if (!window.confirm(t("share.delete_confirm"))) return;
    setDelErr("");
    if (!(await onDelete().catch(() => false))) setDelErr(t("share.err_delete"));
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-4xl font-extrabold leading-[0.95] tracking-tight sm:text-5xl">{t("share.title")}</h1>
        <p className="mt-3 text-base font-medium text-ink/70">{t("share.sub")}</p>
      </div>

      <div className="space-y-3 lg:hidden">
        <div className="flex justify-center"><RatioTabs ratio={ratio} onChange={setRatio} /></div>
        <FittedCard model={model} ratio={ratio} maxH="100dvh - 260px" />
      </div>
      <div className="hidden lg:block"><span className="label">{t("share.format")}</span><RatioTabs ratio={ratio} onChange={setRatio} /></div>

      {unfilled > 0 && <p className="rounded-2xl border-[3px] border-ink bg-sun/60 p-3 text-sm font-bold">⚠️ {unfilled} {t("fill.need")}</p>}

      {/* generate link */}
      <div className="card-box space-y-4 p-4 sm:p-5">
        {!slug ? (
          <button ref={genBtn} className="btn btn-primary btn-lg w-full" onClick={save} disabled={saving}>{saving ? t("share.saving") : t("share.generate")}</button>
        ) : (
          <>
            <p className="flex items-center gap-2 font-display text-lg font-extrabold"><span className="grid h-6 w-6 place-items-center rounded-full border-2 border-ink bg-lime"><Check size={14} strokeWidth={3} /></span>{t("share.live")}</p>
            <div className="flex items-center gap-2 rounded-2xl border-[3px] border-ink bg-white p-1.5 pl-4">
              <span className="min-w-0 flex-1 truncate text-sm font-bold">{url.replace(/^https?:\/\//, "")}</span>
              <button className="btn btn-sm btn-lime flex-none" onClick={copy}>{copied ? <Check size={16} /> : <Link2 size={16} />} {copied ? t("share.copied") : t("share.copy")}</button>
            </div>
            {dirty && <button ref={genBtn} className="btn btn-primary w-full" onClick={save} disabled={saving}>{saving ? t("share.saving") : t("share.update")}</button>}
          </>
        )}
        {err && <p role="alert" className="text-sm font-bold text-tomato">{err}</p>}

        <div className="grid grid-cols-2 gap-3">
          <button className="btn btn-sun" onClick={() => download("png")} disabled={!!busy}><Download size={18} /> {busy === "png" ? t("share.rendering") : t("share.download")}</button>
          <button className="btn" onClick={() => download("jpeg")} disabled={!!busy}><Download size={18} /> {busy === "jpeg" ? t("share.rendering") : t("share.download_jpg")}</button>
        </div>
        {!slug && <p className="text-xs font-medium text-ink/55">{t("share.tip")}</p>}

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
          <a className={`btn !bg-[#1877f2] !text-white ${!slug || dirty ? "pointer-events-none opacity-40" : ""}`} href={slug ? facebookUrl(url) : undefined} target="_blank" rel="noopener noreferrer"><span className="font-display text-lg leading-none">f</span> {t("share.facebook")}</a>
          <a className={`btn !bg-[#25d366] ${!slug || dirty ? "pointer-events-none opacity-40" : ""}`} href={slug ? whatsappUrl(url, text) : undefined} target="_blank" rel="noopener noreferrer"><MessageCircle size={18} /> {t("share.whatsapp")}</a>
          {canNativeShare() && <button className="btn col-span-2 sm:col-span-1" onClick={share} disabled={!slug || dirty || !!busy}><Share2 size={18} /> {t("share.share")}</button>}
        </div>
        {slug && <Link href={`/p/${slug}`} target="_blank" className="inline-flex items-center gap-1.5 text-sm font-extrabold underline decoration-2 underline-offset-4"><ExternalLink size={14} /> {t("share.view")}</Link>}
      </div>

      {/* privacy */}
      <div className="card-box space-y-3 p-4 sm:p-5">
        <span className="label !mb-0">{t("share.visibility")}</span>
        <div className="grid grid-cols-2 gap-2 text-sm font-extrabold">
          {(["public", "private"] as const).map((v) => (
            <button key={v} type="button" aria-pressed={profile.visibility === v} onClick={() => setVisibility(v)}
              className={`rounded-2xl border-[3px] border-ink p-3 transition ${profile.visibility === v ? "bg-lime shadow-[3px_3px_0_#17120d]" : "bg-white"}`}>{v === "public" ? t("share.public") : t("share.private")}</button>
          ))}
        </div>
        <p className="text-xs font-medium text-ink/60">{t("share.hidden_note")}</p>
        {slug && <button type="button" className="btn btn-sm btn-ghost !text-tomato" onClick={del}><Trash2 size={15} /> {t("share.delete")}</button>}
        {slug && delErr && <p role="alert" className="text-sm font-bold text-tomato">{delErr}</p>}
      </div>
    </div>
  );
}
