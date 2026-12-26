import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProfileView } from "@/components/create/ProfileView";
import { buildCardModel } from "@/lib/card/model";
import { store, toPublic } from "@/lib/store";
import { viewCount } from "@/lib/stats";
import { SITE_URL } from "@/lib/site";
import { JsonLd } from "@/components/seo/JsonLd";

type Props = { params: Promise<{ slug: string }> };
export const dynamic = "force-dynamic";

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const row = await store.get(slug);
  if (!row || row.profile.visibility !== "public") return { title: "FIRSTS", robots: { index: false, follow: false }, alternates: { canonical: null } };
  const m = buildCardModel(toPublic(row.profile), slug);
  const title = m.lang === "bn" ? `${m.name}: ${m.title} ${m.titleEmoji}` : `${m.name} is ${m.title} ${m.titleEmoji}`;
  const description = m.entries.length
    ? m.entries.slice(0, 4).map((e) => `${e.label}: ${e.value}`).join(" · ")
    : m.lang === "bn" ? "তোমার জীবন। তোমার প্রথম। তোমার গল্প।" : "Your life. Your firsts. Your story.";
  // versioned by the last edit so scrapers and CDNs pick up a changed card
  const img = { url: `/p/${slug}/og?v=${Date.parse(row.updatedAt) || 0}`, width: 1200, height: 630, alt: m.lang === "bn" ? `${m.name}-এর FIRSTS কার্ড` : `${m.name}'s FIRSTS card` };
  // personal cards: shareable by link (previews still work), but not listed by search engines
  return { title, description, robots: { index: false }, alternates: { canonical: `/p/${slug}` }, openGraph: { siteName: "FIRSTS", title, description, type: "profile", url: `/p/${slug}`, locale: m.lang === "bn" ? "bn_BD" : "en_US", images: [img] }, twitter: { card: "summary_large_image", title, description, images: [{ url: img.url, alt: img.alt }] } };
}

export default async function ProfilePage({ params }: Props) {
  const { slug } = await params;
  const row = await store.get(slug);
  if (!row) notFound();
  // Private pages answer with a real 404 (not a 200 "private" page): search engines drop them and the link does not reveal that it exists.
  if (row.profile.visibility !== "public") notFound();
  // Only the public projection is ever passed to the client.
  const pub = toPublic(row.profile);
  const m = buildCardModel(pub, slug);
  const ld = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    url: `${SITE_URL}/p/${slug}`,
    inLanguage: m.lang,
    dateCreated: row.createdAt,
    dateModified: row.updatedAt,
    mainEntity: { "@type": "Person", name: m.name, url: `${SITE_URL}/p/${slug}` },
  };
  return (
    <>
      <JsonLd data={ld} />
      <ProfileView profile={pub} slug={slug} initialViews={viewCount(slug)} />
    </>
  );
}
