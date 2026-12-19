"use client";

export function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button type="button" role="switch" aria-checked={checked} aria-label={label} onClick={() => onChange(!checked)}
      className={`relative h-8 w-14 flex-none rounded-full border-[3px] border-ink transition-colors ${checked ? "bg-lime" : "bg-white"}`}>
      <span className={`absolute top-1/2 h-4 w-4 -translate-y-1/2 rounded-full bg-ink transition-all ${checked ? "left-[26px]" : "left-1"}`} />
    </button>
  );
}
