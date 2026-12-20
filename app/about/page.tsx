import type { Metadata } from "next";
import { L } from "@/components/ui/L";
import { MadeBy } from "@/components/ui/MadeBy";
import { Prose } from "@/components/ui/Prose";

export const metadata: Metadata = {
  title: "আমাদের কথা",
  description: "FIRSTS সম্পর্কে: তোমার ‘প্রথম’গুলো একটা কার্ডে সাজিয়ে শেয়ার করার সহজ উপায়। About FIRSTS: a simple way to turn your life's firsts into a shareable card.",
};

export default function About() {
  return (
    <Prose title={<L bn="FIRSTS সম্পর্কে" en="About FIRSTS" />} kicker={<L bn="তোমার জীবন, তোমার প্রথম, তোমার গল্প" en="your life, your firsts, your story" />}>
      <L
        bn={<>
          <p>যে মুহূর্তগুলো এখনও মনে আছে (প্রথম বেতন, প্রথম নকিয়া, প্রথম ক্রাশ, প্রথম বিব্রতকর দিন), FIRSTS সেগুলোকে একটা কার্ডে সাজিয়ে দেয়, যা পোস্ট করে দেখানো যায়।</p>
          <p>যারা গল্প আর স্মৃতি শেয়ার করতে ভালোবাসে তাদের জন্য। শুরু বাংলাদেশ থেকে, তবে সবার জন্য খোলা।</p>
          <h2>এটা যা নয়</h2>
          <ul>
            <li>সোশ্যাল নেটওয়ার্ক নয়। ফিড, চ্যাট বা ফলোয়ার নেই।</li>
            <li>AI প্রোডাক্ট নয়। টাইটেল সাজেশন আসে সহজ কিছু নিয়ম থেকে, আর কার্ডের গল্পগুলো তোমার নিজের।</li>
            <li>ম্যাপ নয়। কোনো লোকেশন বা পিন নেই।</li>
          </ul>
        </>}
        en={<>
          <p>FIRSTS turns the moments you still remember (your first salary, first Nokia, first crush, first very embarrassing day) into one card you can post and show off.</p>
          <p>It&apos;s made for young people who love sharing stories and memories, starting in Bangladesh and open to everyone.</p>
          <h2>What it isn&apos;t</h2>
          <ul>
            <li>Not a social network. No feeds, no chat, no followers.</li>
            <li>Not an AI product. Title suggestions come from simple, visible rules, and the stories on the card are yours.</li>
            <li>Not a map. No locations, no pins.</li>
          </ul>
        </>}
      />
      <div className="border-t-[3px] border-ink/10 pt-6"><MadeBy /></div>
    </Prose>
  );
}
