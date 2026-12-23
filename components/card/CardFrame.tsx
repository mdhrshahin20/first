"use client";
import { useEffect, useLayoutEffect, useRef, useState, type Ref } from "react";
import { FirstsCard } from "./FirstsCard";
import { RATIO_SIZE, type CardModel } from "@/lib/card/model";
import type { Ratio } from "@/lib/schema";

/** Scales the fixed-size 1080px card to whatever width its parent gives it. */
/** `lazy` keeps the (heavy, 1080px) card DOM out of the page until the frame is near the viewport. */
export function CardFrame({ model, ratio, className, cardRef, lazy = false }: { model: CardModel; ratio: Ratio; className?: string; cardRef?: Ref<HTMLDivElement>; lazy?: boolean }) {
  const wrap = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0);
  const [show, setShow] = useState(!lazy);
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

  useEffect(() => {
    if (show) return;
    const el = wrap.current;
    if (!el || typeof IntersectionObserver === "undefined") { setShow(true); return; }
    const io = new IntersectionObserver((es) => { if (es.some((e) => e.isIntersecting)) { setShow(true); io.disconnect(); } }, { rootMargin: "600px" });
    io.observe(el);
    return () => io.disconnect();
  }, [show]);

  return (
    <div ref={wrap} className={className} style={{ position: "relative", width: "100%", aspectRatio: `${w} / ${h}`, overflow: "hidden" }}>
      <div style={{ position: "absolute", left: 0, top: 0, width: w, height: h, transform: `scale(${scale})`, transformOrigin: "top left", visibility: scale ? "visible" : "hidden" }}>
        {show && <FirstsCard model={model} ratio={ratio} ref={cardRef} />}
      </div>
    </div>
  );
}
