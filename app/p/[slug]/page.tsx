import { L } from "@/components/ui/L";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProfileView } from "@/components/create/ProfileView";
import { Logo } from "@/components/ui/Logo";
import { buildCardModel } from "@/lib/card/model";
import { store, toPublic } from "@/lib/store";

type Props = { params: Promise<{ slug: string }> };
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const row = await store.get(slug);
  if (!row || row.profile.visibility !== "public") return { title: "FIRSTS", robots: { index: false, follow: false } };
  const m = buildCardModel(toPublic(row.profile), slug);
  const title = m.lang === "bn" ? `${m.name}: ${m.title} ${m.titleEmoji}` : `${m.name} is ${m.title} ${m.titleEmoji}`;
  const description = m.entries.length
    ? m.entries.slice(0, 4).map((e) => `${e.label}: ${e.value}`).join(" · ")
    : m.lang === "bn" ? "তোমার জীবন। তোমার প্রথম। তোমার গল্প।" : "Your life. Your firsts. Your story.";
  // versioned by the last edit so scrapers and CDNs pick up a changed card
  const img = { url: `/p/${slug}/og?v=${Date.parse(row.updatedAt) || 0}`, width: 1200, height: 630, alt: m.lang === "bn" ? `${m.name}-এর FIRSTS কার্ড` : `${m.name}'s FIRSTS card` };
  return { title, description, openGraph: { title, description, type: "website", url: `/p/${slug}`, images: [img] }, twitter: { card: "summary_large_image", title, description, images: [img.url] } };
}

export default async function ProfilePage({ params }: Props) {
  const { slug } = await params;
  const row = await store.get(slug);
  if (!row) notFound();
  if (row.profile.visibility !== "public") {
    return (
      <div className="min-h-dvh"><header className="mx-auto max-w-3xl px-4 py-4"><Logo /></header>
        <main className="mx-auto max-w-xl px-4 pt-16 text-center">
          <p className="text-7xl">🔒</p>
          <h1 className="mt-4 font-display text-4xl font-extrabold"><L bn="এই প্রোফাইলটি প্রাইভেট" en="This profile is private" /></h1>
          <p className="mt-2 text-lg font-medium text-ink/70"><L bn="মালিক এই পেজটি লুকিয়ে রেখেছেন।" en="The owner has hidden this page." /></p>
          <Link href="/create" className="btn btn-primary mt-8"><L bn="তুমিও বানাও" en="Make yours" /></Link>
        </main>
      </div>
    );
  }
  // Only the public projection is ever passed to the client.
  return <ProfileView profile={toPublic(row.profile)} slug={slug} />;
}
