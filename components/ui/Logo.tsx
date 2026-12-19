import Link from "next/link";

export function Logo({ className = "" }: { className?: string }) {
  return (
    <Link href="/" aria-label="FIRSTS home" className={`group inline-flex items-center gap-2 ${className}`}>
      <span className="grid h-9 w-9 -rotate-6 place-items-center rounded-xl border-[3px] border-ink bg-lime font-display text-base font-extrabold leading-none shadow-[2px_2px_0_#17120d] transition group-hover:rotate-3">1st</span>
      <span className="font-display text-2xl font-extrabold tracking-tight">FIRSTS<span className="text-tomato">.</span></span>
    </Link>
  );
}
