import { L } from "@/components/ui/L";
import Link from "next/link";
import { Logo } from "./Logo";

export function Prose({ title, kicker, children }: { title: React.ReactNode; kicker: React.ReactNode; children: React.ReactNode }) {
  return (
    <div className="min-h-dvh">
      <header className="mx-auto flex max-w-3xl items-center justify-between px-4 py-4"><Logo /><Link href="/create" className="btn btn-sm btn-primary"><L bn="আমার FIRSTS বানাই" en="Create My FIRSTS" /></Link></header>
      <main className="mx-auto max-w-3xl px-4 pb-20 pt-8">
        <p className="hand -rotate-1 text-2xl text-tomato">{kicker}</p>
        <h1 className="mt-1 font-display text-5xl font-extrabold leading-[0.95] tracking-tight sm:text-6xl">{title}</h1>
        <div className="mt-8 space-y-5 text-lg font-medium leading-relaxed text-ink/85 [&_h2]:mt-10 [&_h2]:font-display [&_h2]:text-2xl [&_h2]:font-extrabold [&_h2]:text-ink [&_li]:ml-5 [&_li]:list-disc [&_li]:pl-1">{children}</div>
      </main>
    </div>
  );
}
