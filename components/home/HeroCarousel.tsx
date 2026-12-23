"use client";
import { useEffect, useState } from "react";
import { CardFrame } from "@/components/card/CardFrame";
import type { CardModel } from "@/lib/card/model";

type Slot = { x: string; y: string; r: number; s: number; o: number; z: number };
// position of a card relative to the front card: 0 = front, ±1 = peeking behind it, ±2 = waiting off-stage
const SLOT: Record<number, Slot> = {
  [-2]: { x: "-8%", y: "5rem", r: -14, s: 0.7, o: 0, z: 0 },
  [-1]: { x: "-22%", y: "6rem", r: -8, s: 0.83, o: 1, z: 1 },
  [0]: { x: "0%", y: "0rem", r: 2, s: 1, o: 1, z: 3 },
  [1]: { x: "22%", y: "2.5rem", r: 9, s: 0.83, o: 1, z: 2 },
  [2]: { x: "8%", y: "4rem", r: 14, s: 0.7, o: 0, z: 0 },
};
const OFFSETS = [-2, -1, 0, 1, 2];

/** Auto-rotating stack that cycles through every showcased card design. Pauses on hover/touch and honours reduced motion. */
export function HeroCarousel({ themes, start = 0, model, interval = 3200 }: { themes: string[]; start?: number; model: (theme: string) => CardModel; interval?: number }) {
  const n = themes.length;
  const [i, setI] = useState(start);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    if (paused || n < 2) return;
    if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const id = setInterval(() => { if (!document.hidden) setI((v) => (v + 1) % n); }, interval);
    return () => clearInterval(id);
  }, [paused, n, interval]);

  return (
    <div onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)} onTouchStart={() => setPaused(true)} onTouchEnd={() => setTimeout(() => setPaused(false), 4000)}>
      <div className="relative">
        <div className="mx-auto aspect-[4/5] w-[82%]" aria-hidden />
        {OFFSETS.map((off) => {
          const theme = themes[(((i + off) % n) + n) % n];
          const sl = SLOT[off];
          return (
            <div
              key={theme}
              className="absolute left-[9%] top-0 w-[82%]"
              style={{
                transform: `translate(${sl.x}, ${sl.y}) rotate(${sl.r}deg) scale(${sl.s})`,
                transformOrigin: "50% 0",
                opacity: sl.o,
                zIndex: sl.z,
                transition: "transform 800ms cubic-bezier(.22,.8,.3,1), opacity 600ms ease",
                pointerEvents: off === 0 ? "auto" : "none",
              }}
            >
              <CardFrame model={model(theme)} ratio="4:5" className={`rounded-2xl ring-[3px] ring-ink ${off === 0 ? "shadow-[0_28px_50px_-14px_rgba(23,18,13,.65)]" : "shadow-[0_20px_40px_-14px_rgba(23,18,13,.5)]"}`} />
            </div>
          );
        })}
      </div>
      <div className="mt-10 flex justify-center gap-1.5" role="tablist" aria-label="Card designs">
        {themes.map((th, k) => (
          <button key={th} type="button" role="tab" aria-selected={k === i} aria-label={`Design ${k + 1}`} onClick={() => setI(k)}
            className={`h-2.5 rounded-full border-2 border-ink transition-all ${k === i ? "w-6 bg-ink" : "w-2.5 bg-paper"}`} />
        ))}
      </div>
    </div>
  );
}
