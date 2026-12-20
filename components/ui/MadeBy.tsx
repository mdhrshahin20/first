import { L } from "@/components/ui/L";

/** "Made by Softrly" credit, linking to the parent company. */
export function MadeBy({ className = "" }: { className?: string }) {
  return (
    <a href="https://softrly.com/" target="_blank" rel="noopener noreferrer" aria-label="Softrly"
      className={`group inline-flex items-center gap-2.5 text-sm font-extrabold text-ink/70 transition hover:text-ink ${className}`}>
      <span><L bn="তৈরি করেছে" en="Made by" /></span>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src="/brand/softrly-logo.svg" alt="Softrly" width={110} height={20} className="h-5 w-auto transition group-hover:scale-105" />
    </a>
  );
}
