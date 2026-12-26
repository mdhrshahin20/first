import type { Metadata } from "next";
import { L } from "@/components/ui/L";
import Link from "next/link";
import { Logo } from "@/components/ui/Logo";

// a missing card must not claim to be a page
export const metadata: Metadata = { title: "কার্ড পাওয়া যায়নি (Card not found)", alternates: { canonical: null }, openGraph: null };

export default function NotFound() {
  return (
    <div className="min-h-dvh"><header className="mx-auto max-w-3xl px-4 py-4"><Logo /></header>
      <main className="mx-auto max-w-xl px-4 pt-16 text-center">
        <p className="text-7xl">🫥</p>
        <h1 className="mt-4 font-display text-4xl font-extrabold"><L bn="কার্ডটি খুঁজে পাওয়া যায়নি" en="We couldn’t find that card" /></h1>
        <p className="mt-2 text-lg font-medium text-ink/70"><L bn="হয়তো মুছে ফেলা হয়েছে, প্রাইভেট করা হয়েছে, অথবা লিংকে ভুল আছে।" en="It may have been deleted or made private, or the link has a typo." /></p>
        <Link href="/create" className="btn btn-primary mt-8"><L bn="আমার FIRSTS বানাই" en="Create My FIRSTS" /></Link>
      </main>
    </div>
  );
}
