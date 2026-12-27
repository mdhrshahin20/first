import type { Metadata } from "next";
import Link from "next/link";
import { L } from "@/components/ui/L";
import { Contact } from "@/components/ui/Contact";
import { Prose } from "@/components/ui/Prose";

export const metadata: Metadata = {
  title: "আমাদের কথা (About)",
  description: "FIRSTS সম্পর্কে: তোমার ‘প্রথম’গুলো একটা কার্ডে সাজিয়ে শেয়ার করার সহজ উপায়। About FIRSTS: a simple way to turn your life's firsts into a shareable card.",
};

const LINK = "font-bold underline decoration-2 underline-offset-4";
const Softrly = () => <a href="https://softrly.com" target="_blank" rel="noopener noreferrer" className={LINK}>Softrly</a>;

export default function About() {
  return (
    <Prose title={<L bn="FIRSTS সম্পর্কে" en="About FIRSTS" />} kicker={<L bn="তোমার জীবন, তোমার প্রথম, তোমার গল্প" en="your life, your firsts, your story" />}>
      <L
        bn={<>
          <p>প্রথম বেতনে কী কিনেছিলে? প্রথম ফোনটা কোনটা ছিল? প্রথম ক্রাশের কথা মনে পড়লে এখনও হাসি পায়? এই ছোট ছোট মুহূর্তগুলো মিলিয়েই তোমার গল্প। FIRSTS সেগুলোকে একটা সুন্দর কার্ডে সাজিয়ে দেয়, যা ডাউনলোড করা যায়, পোস্ট করা যায়, লিংক পাঠিয়ে দেখানোও যায়।</p>

          <h2>কেন বানালাম</h2>
          <p>পুরোনো স্মৃতি নিয়ে আড্ডা সবচেয়ে জমে। বন্ধুর প্রথম মোবাইল বা প্রথম চাকরির গল্প শুনলেই নিজেরটা বলতে ইচ্ছে করে। আমরা চেয়েছি সেই আড্ডাটা শুরু করা সহজ হোক। শুরু বাংলাদেশ থেকে, তবে সবার জন্য খোলা।</p>

          <h2>যেভাবে কাজ করে</h2>
          <ul>
            <li><strong>বেছে নাও:</strong> যে ‘প্রথম’গুলো বলতে চাও সেগুলো নাও, নিজের মতো নতুনও যোগ করতে পারো।</li>
            <li><strong>লেখো:</strong> উত্তর, সাল আর চাইলে ছোট একটা গল্প।</li>
            <li><strong>সাজাও:</strong> ৩০টিরও বেশি থিম থেকে পছন্দেরটা নাও, সঙ্গে সঙ্গে প্রিভিউ দেখো।</li>
            <li><strong>শেয়ার করো:</strong> পোস্ট, স্টোরি বা চারকোনা মাপে PNG বা JPG নামাও, অথবা নিজের লিংক পাঠাও।</li>
          </ul>

          <h2>তোমার গল্প, তোমার নিয়ন্ত্রণ</h2>
          <ul>
            <li>ফ্রি, কোনো অ্যাকাউন্ট বা সাইন-আপ লাগে না।</li>
            <li>কোন উত্তর কার্ডে থাকবে তা তুমি ঠিক করো। সংবেদনশীল বিষয়গুলো শুরুতেই লুকানো থাকে।</li>
            <li>যেকোনো সময় পেজ প্রাইভেট করতে বা মুছে ফেলতে পারো। বিস্তারিত <Link href="/privacy" className={LINK}>প্রাইভেসি পেজে</Link>।</li>
          </ul>

          <h2>এটা যা নয়</h2>
          <ul>
            <li>সোশ্যাল নেটওয়ার্ক নয়। ফিড, চ্যাট বা ফলোয়ার নেই।</li>
            <li>AI প্রোডাক্ট নয়। টাইটেল সাজেশন আসে সহজ কিছু নিয়ম থেকে, আর কার্ডের গল্পগুলো তোমার নিজের।</li>
            <li>ম্যাপ নয়। কোনো লোকেশন বা পিন নেই।</li>
          </ul>

          <p>তোমার প্রথমগুলো মনে আছে? <Link href="/create" className={LINK}>দুই মিনিটে কার্ডটা বানিয়ে ফেলো</Link>।</p>

          <Contact title="কারা বানিয়েছে, কাকে লিখবে">FIRSTS বানিয়েছে আর চালায় <Softrly />। কোনো প্রশ্ন, মতামত বা কার্ড সরানোর অনুরোধ থাকলে নিচের যেকোনো ইমেইলে লেখো।</Contact>
        </>}
        en={<>
          <p>What did you buy with your first salary? What was your first phone? Does your first crush still make you laugh? Small moments like these add up to your story. FIRSTS puts them on one good-looking card that you can download, post, or share as a link.</p>

          <h2>Why we made it</h2>
          <p>Old memories make the best conversations. Hear a friend talk about their first mobile or first job and you want to tell yours. We wanted to make that conversation easy to start. It began in Bangladesh and is open to everyone.</p>

          <h2>How it works</h2>
          <ul>
            <li><strong>Pick:</strong> choose the firsts you want to tell, or add your own.</li>
            <li><strong>Write:</strong> an answer, a year and, if you like, a short story.</li>
            <li><strong>Style:</strong> choose from 30+ themes with a live preview.</li>
            <li><strong>Share:</strong> download a PNG or JPG in post, story or square size, or send your link.</li>
          </ul>

          <h2>Your story, your control</h2>
          <ul>
            <li>Free, with no account or sign-up.</li>
            <li>You decide which answers appear. Sensitive topics start out hidden.</li>
            <li>Make your page private or delete it at any time. Details are on the <Link href="/privacy" className={LINK}>privacy page</Link>.</li>
          </ul>

          <h2>What it isn&apos;t</h2>
          <ul>
            <li>Not a social network. No feeds, no chat, no followers.</li>
            <li>Not an AI product. Title suggestions come from simple, visible rules, and the stories on the card are yours.</li>
            <li>Not a map. No locations, no pins.</li>
          </ul>

          <p>Remember your firsts? <Link href="/create" className={LINK}>Make your card in two minutes</Link>.</p>

          <Contact title="Who made it, and how to reach us">FIRSTS was made and is managed by <Softrly />. For questions, feedback or a card removal request, email either address below.</Contact>
        </>}
      />
    </Prose>
  );
}
