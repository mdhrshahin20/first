"use client";
import { CardFrame } from "@/components/card/CardFrame";
import { RATIO_SIZE, type CardModel } from "@/lib/card/model";
import { RATIOS, type Ratio } from "@/lib/schema";
import { useI18n, type TKey } from "@/lib/i18n";

const LABEL: Record<Ratio, TKey> = { "4:5": "share.feed", "9:16": "share.story", "1:1": "share.square" };

export function RatioTabs({ ratio, onChange }: { ratio: Ratio; onChange: (r: Ratio) => void }) {
  const { t } = useI18n();
  return (
    <div className="inline-flex rounded-full border-[3px] border-ink bg-white p-0.5 text-xs font-extrabold" role="tablist">
      {RATIOS.map((r) => (
        <button key={r} role="tab" aria-selected={ratio === r} onClick={() => onChange(r)}
          className={`rounded-full px-3 py-1.5 transition ${ratio === r ? "bg-ink text-white" : "hover:bg-ink/10"}`}>
          {t(LABEL[r])}
        </button>
      ))}
    </div>
  );
}

/** Card scaled to fit both the available width and a max height. */
export function FittedCard({ model, ratio, maxH, className = "" }: { model: CardModel; ratio: Ratio; maxH: string; className?: string }) {
  const { w, h } = RATIO_SIZE[ratio];
  return (
    <div className={`mx-auto ${className}`} style={{ width: `min(100%, calc((${maxH}) * ${w / h}))` }}>
      <CardFrame model={model} ratio={ratio} className="rounded-2xl shadow-[0_18px_40px_-12px_rgba(23,18,13,0.55)] ring-[3px] ring-ink" />
    </div>
  );
}

export function PreviewPanel({ model, ratio, setRatio }: { model: CardModel; ratio: Ratio; setRatio: (r: Ratio) => void }) {
  const { t } = useI18n();
  return (
    <div className="flex flex-col items-center gap-3">
      <div className="flex w-full items-center justify-between">
        <span className="hand text-2xl leading-none">{t("common.live")} ✨</span>
        <RatioTabs ratio={ratio} onChange={setRatio} />
      </div>
      <FittedCard model={model} ratio={ratio} maxH="100dvh - 200px" className="w-full" />
    </div>
  );
}
