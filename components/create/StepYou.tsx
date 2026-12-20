"use client";
import { useRef, useState } from "react";
import { Camera, Trash2 } from "lucide-react";
import { AVATAR_EMOJIS } from "@/lib/catalog";
import { fileToAvatar } from "@/lib/image";
import { useI18n } from "@/lib/i18n";
import type { Profile } from "@/lib/schema";

export function StepYou({ profile, set, showError }: { profile: Profile; set: (p: Partial<Profile>) => void; showError: boolean }) {
  const { t } = useI18n();
  const file = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);

  async function onFile(f?: File) {
    if (!f) return;
    setBusy(true);
    try { set({ photo: await fileToAvatar(f) }); } catch { /* unreadable image: keep the old one */ }
    setBusy(false);
  }

  return (
    <div className="space-y-7">
      <h1 className="font-display text-4xl font-extrabold leading-[0.95] tracking-tight sm:text-5xl">{t("you.title")}</h1>

      <div>
        <label className="label" htmlFor="name">{t("you.name")}</label>
        <input id="name" className={`field text-xl ${showError && !profile.name.trim() ? "!border-tomato" : ""}`} value={profile.name} maxLength={40} autoComplete="name" autoFocus
          placeholder={t("you.name_ph")} onChange={(e) => set({ name: e.target.value })} />
        {showError && !profile.name.trim() && <p className="mt-2 text-sm font-bold text-tomato">{t("common.need_name")}</p>}
      </div>

      <div>
        <span className="label">{t("you.photo")}</span>
        <div className="flex items-center gap-4">
          <div className="grid h-24 w-24 flex-none place-items-center overflow-hidden rounded-full border-[3px] border-ink bg-white text-5xl shadow-[4px_4px_0_#17120d]">
            {profile.photo ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={profile.photo} alt={profile.name.trim() || (profile.lang === "bn" ? "প্রোফাইল ছবি" : "Profile photo")} className="h-full w-full object-cover" /> : profile.avatarEmoji}
          </div>
          <div className="flex flex-col gap-2">
            <input ref={file} type="file" accept="image/*" hidden onChange={(e) => onFile(e.target.files?.[0])} />
            <button type="button" className="btn btn-sm btn-sun" onClick={() => file.current?.click()} disabled={busy}><Camera size={16} /> {t("you.upload")}</button>
            {profile.photo && <button type="button" className="btn btn-sm btn-ghost" onClick={() => set({ photo: null })}><Trash2 size={16} /> {t("you.remove")}</button>}
          </div>
        </div>
        <p className="mt-2 text-sm font-medium text-ink/60">{t("you.photo_hint")}</p>
      </div>

      <div>
        <span className="label">{t("you.avatar")}</span>
        <div className="flex flex-wrap gap-2">
          {AVATAR_EMOJIS.map((e) => (
            <button key={e} type="button" aria-label={e} aria-pressed={!profile.photo && profile.avatarEmoji === e}
              onClick={() => set({ avatarEmoji: e, photo: null })}
              className={`grid h-12 w-12 place-items-center rounded-2xl border-[3px] border-ink text-2xl transition hover:-translate-y-0.5 ${!profile.photo && profile.avatarEmoji === e ? "bg-sun shadow-[3px_3px_0_#17120d]" : "bg-white"}`}>
              {e}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
