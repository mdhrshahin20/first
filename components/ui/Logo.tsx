import Link from "next/link";

export function Logo({ className = "", large = false }: { className?: string; large?: boolean }) {
  return (
    <Link href="/" aria-label="FIRSTS home" className={`group inline-flex items-center gap-2 ${className}`}>
      <span className={`grid ${large ? "h-11 w-11 text-lg" : "h-9 w-9 text-base"} -rotate-6 place-items-center rounded-xl border-[3px] border-ink bg-lime font-display font-extrabold leading-none shadow-[2px_2px_0_#17120d] transition group-hover:rotate-3`}>1st</span>
      <span className={`font-display ${large ? "text-3xl" : "text-2xl"} font-extrabold tracking-tight`}>FIRSTS<span className="text-tomato">.</span></span>
    </Link>
  );
}
