"use client";
import { useLayoutEffect, useRef, useState, type Ref } from "react";
import { FirstsCard } from "./FirstsCard";
import { RATIO_SIZE, type CardModel } from "@/lib/card/model";
import type { Ratio } from "@/lib/schema";

/** Scales the fixed-size 1080px card to whatever width its parent gives it. */
export function CardFrame({ model, ratio, className, cardRef }: { model: CardModel; ratio: Ratio; className?: string; cardRef?: Ref<HTMLDivElement> }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const { w, h } = RATIO_SIZE[ratio];

  useLayoutEffect(() => {
    const el = wrap.current;
    if (!el) return;
    const update = () => setScale(el.clientWidth / w);
    update();
    const ro = new ResizeObserver(update);
    ro.observe(el);
    return () => ro.disconnect();
  }, [w]);

  return (
    <div ref={wrap} className={className} style={{ position: "relative", width: "100%", aspectRatio: `${w} / ${h}`, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, transform: `scale(${scale})`, transformOrigin: "top left", visibility: scale ? "visible" : "hidden" }}>
        <FirstsCard model={model} ratio={ratio} ref={cardRef} />
      </div>
    </div>
  );
}
