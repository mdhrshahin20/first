"use client";
import { useI18n } from "@/lib/i18n";

export function LangToggle() {
  const { locale, setLocale } = useI18n();
  return (
    <div className="inline-flex overflow-hidden rounded-full border-[3px] border-ink bg-white text-sm font-extrabold" role="group" aria-label="Language">
      {(["bn", "en"] as const).map((l) => (
        <button key={l} onClick={() => setLocale(l)} aria-pressed={locale === l} className={`px-3 py-1.5 transition ${locale === l ? "bg-ink text-white" : "hover:bg-ink/10"}`}>
          {l === "en" ? "EN" : "বাং"}
        </button>
      ))}
    </div>
  );
}
