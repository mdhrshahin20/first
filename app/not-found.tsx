import type { Metadata } from "next";
import Link from "next/link";
import { L } from "@/components/ui/L";
import { Logo } from "@/components/ui/Logo";

// no canonical or preview address: a missing page must not claim to be a page
export const metadata: Metadata = { title: "পেজটি পাওয়া যায়নি (Page not found)", alternates: { canonical: null }, openGraph: null };

export default function NotFound() {
  return (
    <div className="min-h-dvh"><header className="mx-auto max-w-3xl px-4 py-4"><Logo /></header>
      <main className="mx-auto max-w-xl px-4 pt-16 text-center">
        <p className="text-7xl">🫥</p>
        <h1 className="mt-4 font-display text-4xl font-extrabold"><L bn="পেজটি পাওয়া যায়নি" en="Page not found" /></h1>
        <p className="mt-2 text-lg font-medium text-ink/70"><L bn="লিংকে হয়তো ভুল আছে, অথবা পেজটি সরানো হয়েছে।" en="The link may have a typo, or the page has moved." /></p>
        <Link href="/" className="btn btn-primary mt-8"><L bn="হোমে যাই" en="Go to the home page" /></Link>
      </main>
    </div>
  );
}
