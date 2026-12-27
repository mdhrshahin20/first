import type { Metadata } from "next";
import Link from "next/link";
import { L } from "@/components/ui/L";
import { Prose } from "@/components/ui/Prose";

export const metadata: Metadata = {
  title: "প্রাইভেসি (Privacy)",
  description: "সহজ ভাষায় প্রাইভেসি: কী সেভ হয়, কী পাবলিক হয়, আর কীভাবে মুছবে। Privacy in plain words: what is stored, what is public and how to delete it.",
};

const LINK = "font-bold underline decoration-2 underline-offset-4";
const Out = ({ href, children }: { href: string; children: React.ReactNode }) => (
  <a href={href} target="_blank" rel="noopener noreferrer" className={LINK}>{children}</a>
);

export default function Privacy() {
  return (
    <Prose title={<L bn="সহজ ভাষায় প্রাইভেসি" en="Privacy, in plain words" />} kicker={<L bn="ছোট আর সৎ" en="short and honest" />}>
      <L
        bn={<>
          <p>FIRSTS এমনভাবে বানানো যে জীবনের মজার অংশগুলো শেয়ার করবে, বাকিটা নিজের কাছে রাখবে। কোনো অ্যাকাউন্ট নেই, বিজ্ঞাপনের ট্র্যাকার নেই, কিছু বিক্রিও করা হয় না। FIRSTS বানিয়েছে আর চালায় <Out href="https://softrly.com">Softrly</Out>।</p>

          <h2>আমরা যা রাখি</h2>
          <ul>
            <li>“লিংক তৈরি করো” চাপলে: তোমার লেখা নাম, ঐচ্ছিক ছবি (ছোট করে), উত্তর, টাইটেল, থিম আর লিংকের প্রিভিউ ছবি। তার আগ পর্যন্ত সবকিছু তোমার ব্রাউজারেই ড্রাফট হয়ে থাকে।</li>
            <li>লুকানো উত্তরগুলোও সার্ভারে সেভ থাকে, যাতে তুমি পরে এডিট করতে পারো। অন্য কাউকে সেগুলো দেখানো হয় না।</li>
            <li>আমরা ঠিকানা, ফোন নম্বর, ইমেইল বা সঠিক লোকেশন চাই না। উত্তরে এগুলো লিখো না।</li>
          </ul>

          <h2>কী পাবলিক হয়</h2>
          <ul>
            <li>পাবলিক কার্ড, লিংক যার কাছে আছে সে দেখতে পারে: নাম, ছবি আর যে উত্তরগুলো তুমি দেখাতে রেখেছ।</li>
            <li>সংবেদনশীল বিষয় (প্রথম প্রেম, ক্রাশ, চুমু, ব্রেকআপ) তুমি একটা একটা করে চালু না করা পর্যন্ত লুকানো থাকে।</li>
            <li>পুরো পেজ প্রাইভেট করলে শুধু তুমিই খুলতে পারবে।</li>
            <li>কতজন কার্ডটা দেখেছে, সেই সংখ্যা কার্ডের পেজে সবাই দেখতে পায়।</li>
            <li>আমাদের অ্যানালিটিক্স পেজ সবার জন্য খোলা। সেখানে শুধু মোট সংখ্যা থাকে, কারো নাম বা কার্ডের লিংক নয়।</li>
          </ul>

          <h2>দেখার সংখ্যা আর টেকনিক্যাল তথ্য</h2>
          <ul>
            <li>একজনকে একবার গোনার জন্য ব্রাউজারে একটা এলোমেলো আইডি রাখা হয়। আমরা শুধু তার স্ক্র্যাম্বল করা রূপ রাখি, কোনো নাম বা IP অ্যাড্রেস ছাড়া। মোট হিসাবের জন্য সেটা কার্ড মুছলেও থেকে যায়।</li>
            <li>অপব্যবহার ঠেকাতে IP অ্যাড্রেস কিছুক্ষণের জন্য সার্ভারের মেমরিতে রাখা হয়। আমাদের হোস্টিং কোম্পানি নিজস্ব সার্ভার লগ রাখতে পারে।</li>
            <li>তোমার ব্রাউজারে থাকে ড্রাফট, গোপন এডিট কী (পাসওয়ার্ড নয়), ভাষার পছন্দ আর ওই এলোমেলো আইডি। ব্রাউজারের ডেটা মুছলে এডিট কী-ও হারিয়ে যাবে।</li>
          </ul>

          <h2>তোমার নিয়ন্ত্রণ</h2>
          <ul>
            <li>একই ব্রাউজার থেকে যেকোনো সময় প্রোফাইল এডিট বা ডিলিট করতে পারো। ডিলিট করলে লিংকসহ আমাদের স্টোরেজ থেকে মুছে যায়। তবে পুরোনো ব্যাকআপ সরানো না হওয়া পর্যন্ত সেখানে কিছুদিন একটা কপি থেকে যেতে পারে।</li>
            <li>এডিট কী হারিয়ে ফেললে বা অন্য কারো কার্ড সরাতে বলতে চাইলে, কার্ডের লিংকসহ আমাদের ইমেইল করো। ঠিকানা পাবে <Link href="/about#contact" className={LINK}>আমাদের কথা</Link> পেজে।</li>
            <li>যে ছবি নামিয়েছ বা অন্য কোথাও পোস্ট করেছ, সেগুলো তোমার; অন্য জায়গা থেকে আমরা ফিরিয়ে আনতে পারি না।</li>
          </ul>
        </>}
        en={<>
          <p>FIRSTS is built so you can share the fun parts of your life and keep the rest to yourself. There are no accounts, no ad trackers, and nothing is sold. FIRSTS was made and is managed by <Out href="https://softrly.com">Softrly</Out>.</p>

          <h2>What we store</h2>
          <ul>
            <li>When you press “Generate my link”: the name you type, your optional photo (shrunk to a small square), your answers, title, theme and the link preview image. Until then everything stays in your own browser as a draft.</li>
            <li>Hidden answers are saved on the server too, so you can edit them later. They are not shown to anyone else.</li>
            <li>We never ask for an address, phone number, email or precise location. Please don&apos;t put one in an answer.</li>
          </ul>

          <h2>What is public</h2>
          <ul>
            <li>A public card can be seen by anyone who has the link: your name, photo and the answers you chose to show.</li>
            <li>Sensitive categories (First Love, Crush, Kiss, Breakup) are hidden until you switch them on, one by one.</li>
            <li>If you make the whole page private, only you can open it.</li>
            <li>The number of people who viewed a card is shown to everyone on that card&apos;s page.</li>
            <li>Our analytics page is open to everyone. It shows totals only, never names or links to cards.</li>
          </ul>

          <h2>View counts and technical data</h2>
          <ul>
            <li>To count each viewer once, your browser keeps a random ID. We store only a scrambled form of it, with no name or IP address. It stays in our totals even if a card is deleted.</li>
            <li>To stop abuse, IP addresses are held in the server&apos;s memory for a short time. Our hosting company may keep its own server logs.</li>
            <li>Your browser keeps your draft, a private edit key (not a password), your language choice and that random ID. If you clear your browser data, you lose the edit key.</li>
          </ul>

          <h2>Your control</h2>
          <ul>
            <li>Edit or delete your profile any time from the same browser. Deleting removes it and its link from our storage, though a copy may remain in our backups for a while, until old backups are removed.</li>
            <li>If you lost your edit key, or want to ask us to remove someone&apos;s card, email us with the card&apos;s link. You&apos;ll find our addresses on the <Link href="/about#contact" className={LINK}>About page</Link>.</li>
            <li>Images you downloaded or posted elsewhere are yours; we can&apos;t take them back from other places.</li>
          </ul>
        </>}
      />
    </Prose>
  );
}
