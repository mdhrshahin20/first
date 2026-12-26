import type { Metadata } from "next";
import { L } from "@/components/ui/L";
import { Prose } from "@/components/ui/Prose";

export const metadata: Metadata = {
  title: "প্রাইভেসি",
  description: "সহজ ভাষায় প্রাইভেসি: কী সেভ হয়, কী হয় না, আর লুকানো উত্তর কখনও পাবলিক হয় না। Privacy in plain words: what is stored and what never leaves the server.",
};

export default function Privacy() {
  return (
    <Prose title={<L bn="সহজ ভাষায় প্রাইভেসি" en="Privacy, in plain words" />} kicker={<L bn="ছোট আর সৎ" en="short and honest" />}>
      <L
        bn={<>
          <p>FIRSTS এমনভাবে বানানো যে জীবনের মজার অংশগুলো শেয়ার করবে, বাকিটা নিজের কাছে রাখবে। কোনো অ্যাকাউন্ট নেই, বিজ্ঞাপনের ট্র্যাকার নেই, কিছু বিক্রিও করা হয় না।</p>
          <h2>আমরা যা রাখি</h2>
          <ul>
            <li>তোমার লেখা নাম, ঐচ্ছিক ছবি (ছোট করে), বাছাই করা উত্তর, টাইটেল আর থিম।</li>
            <li>শুধু “লিংক তৈরি করো” চাপলেই। তার আগ পর্যন্ত সবকিছু তোমার ব্রাউজারেই ড্রাফট হয়ে থাকে।</li>
            <li>আমরা ঠিকানা, ফোন নম্বর, ইমেইল বা সঠিক লোকেশন চাই না। উত্তরে এগুলো লিখো না।</li>
            <li>কতজন একটা পাবলিক কার্ড দেখল তা গুনতে তোমার ব্রাউজারে একটা এলোমেলো আইডি রাখা হয়। আমরা শুধু তার স্ক্র্যাম্বল করা রূপ রাখি, কোনো নাম বা IP অ্যাড্রেস ছাড়া। দেখার সংখ্যাটা কার্ডের পেজে সবাই দেখতে পায়।</li>
          </ul>
          <h2>ডিফল্টে প্রাইভেট</h2>
          <ul>
            <li>সংবেদনশীল বিষয় (প্রথম প্রেম, ক্রাশ, চুমু, ব্রেকআপ) তুমি একটা একটা করে চালু না করা পর্যন্ত লুকানো থাকে।</li>
            <li>যা লুকাবে বা কার্ডে রাখবে না, তা পাবলিক পেজ, পাবলিক API বা প্রিভিউ ছবিতে কখনও যায় না।</li>
            <li>যেকোনো সময় পুরো পেজ প্রাইভেট করতে পারো। তখন শুধু তুমিই খুলতে পারবে।</li>
          </ul>
          <h2>তোমার নিয়ন্ত্রণ</h2>
          <ul>
            <li>একই ব্রাউজার থেকে যেকোনো সময় প্রোফাইল এডিট বা ডিলিট করতে পারো। ডিলিট করলে লিংকসহ আমাদের স্টোরেজ থেকে মুছে যায়। তবে পুরোনো ব্যাকআপ সরানো না হওয়া পর্যন্ত সেখানে কিছুদিন একটা কপি থেকে যেতে পারে।</li>
            <li>শুধু তুমি যাতে কার্ড বদলাতে বা মুছতে পারো, সে জন্য ব্রাউজারে একটা গোপন এডিট কী (পাসওয়ার্ড নয়) থাকে। ব্রাউজারের ডেটা মুছলে কী-টাও হারিয়ে যাবে।</li>
            <li>যে ছবি নামিয়েছ বা অন্য কোথাও পোস্ট করেছ, সেগুলো তোমার; অন্য জায়গা থেকে আমরা ফিরিয়ে আনতে পারি না।</li>
          </ul>
          <h2>প্রশ্ন আছে?</h2>
          <p>কিছু ভুল মনে হলে বা কোনো কার্ড সরাতে চাইলে এই সাইটের মালিকের সাথে যোগাযোগ করো।</p>
        </>}
        en={<>
      <p>FIRSTS is built so you can share the fun parts of your life and keep the rest to yourself. There are no accounts, no ad trackers, and nothing is sold.</p>
      <h2>What we store</h2>
      <ul>
        <li>The name you type, your optional photo (shrunk to a small square), your chosen answers, title and theme.</li>
        <li>Only when you press “Generate my link”. Until then everything stays in your own browser as a draft.</li>
        <li>We never ask for an address, phone number, email or precise location. Please don&apos;t put one in an answer.</li>
        <li>To count how many people viewed a public card, your browser keeps a random ID. We store only a scrambled form of it, with no name or IP address. The number of viewers is shown to everyone on the card&apos;s page.</li>
      </ul>
      <h2>Private by default</h2>
      <ul>
        <li>Sensitive categories (First Love, Crush, Kiss, Breakup) are hidden until you switch them on, one by one.</li>
        <li>Anything you hide or leave off the card is never sent to the public page, the public API or the preview image.</li>
        <li>You can make the whole page private at any time. Then only you can open it.</li>
      </ul>
      <h2>Your control</h2>
      <ul>
        <li>Edit or delete your profile any time from the same browser. Deleting removes it and its link from our storage, though a copy may remain in our backups for a while, until old backups are removed.</li>
        <li>Your browser keeps a private edit key (not a password) so only you can change or delete your card. If you clear your browser data, you lose that key.</li>
        <li>Images you downloaded or posted elsewhere are yours; we can&apos;t take them back from other places.</li>
      </ul>
      <h2>Questions</h2>
      <p>If something looks wrong or you want a card removed, contact the site owner of this deployment.</p>
        </>}
      />
    </Prose>
  );
}
