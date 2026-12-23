import type { CSSProperties, Ref } from "react";
import "./card-fonts";
import { computeLayout, type EntryLayout } from "@/lib/card/layout";
import { RATIO_SIZE, type CardEntry, type CardModel } from "@/lib/card/model";
import type { Ratio } from "@/lib/schema";
import { THEME_META, isLegacyTheme } from "@/lib/card/themes";
import "./card.css";
import "./card-x.css";

type Props = { model: CardModel; ratio: Ratio; ref?: Ref<HTMLDivElement> };

const css = (v: Record<string, string | number>) => v as CSSProperties;
const pad = (n: number) => String(n).padStart(2, "0");
const bnDigits = (s: string) => s.replace(/\d/g, (d) => "০১২৩৪৫৬৭৮৯"[Number(d)]);

/**
 * The share card. Pure presentation: fixed design size (1080 wide), no hooks,
 * no app state — it can be rendered on the server, in the live preview, or exported to PNG.
 */
export function FirstsCard({ model, ratio, ref }: Props) {
  const size = RATIO_SIZE[ratio];
  const L = computeLayout(model.entries, ratio, model.theme, model.name, model.title, model.tagline);
  const firstName = model.name.split(/\s+/)[0];
  const count = model.entries.length;
  const isNew = !isLegacyTheme(model.theme);
  const countText = model.lang === "bn" ? `${bnDigits(String(count))}টি ফার্স্ট` : `${count} ${count === 1 ? "FIRST" : "FIRSTS"}`;
  const newCls = isNew ? `fc-x fc-fam-${THEME_META[model.theme].fam}${model.theme.startsWith("tx-") ? " fc-tx" : ""} ` : "";

  return (
    <div
      ref={ref}
      className={`fc fc-${model.theme} ${newCls}fc-${size.key} fc-m-${L.mode} fc-c${L.cols} ${model.lang === "bn" ? "fc-bn" : ""}`}
      style={css({ width: size.w, height: size.h, "--ls": `${L.labelSize}px`, "--ss": `${L.storySize}px`, "--tg": `${L.taglineSize}px` })}
    >
      <Decor theme={model.theme} count={model.lang === "bn" ? bnDigits(String(count)) : String(count)} />

      <div className="fc-inner">
        <header className="fc-head">
          <div className="fc-top">
            <span className="fc-brand">{model.brand}</span>
            <span className="fc-top-r">
              {isNew ? countText : model.theme === "idcard"
                ? model.lang === "bn" ? "পরিচয়পত্র" : "ID CARD"
                : model.theme === "minimal"
                ? model.lang === "bn" ? `${bnDigits(String(count))}টি ফার্স্ট` : `${count} ${count === 1 ? "FIRST" : "FIRSTS"}`
                : model.theme === "playful" ? (model.lang === "bn" ? "একদম আসল ✌️" : "NO FILTER ✌️")
                : model.theme === "retro" ? (model.lang === "bn" ? "স্ক্র্যাপবুক নং ১" : "SCRAPBOOK Nº 1")
                : model.lang === "bn" ? "লাইফ এডিশন ✦" : "LIFE EDITION ✦"}
            </span>
          </div>

          <div className="fc-id">
            <div className="fc-avatar">
              <span className="fc-avatar-tape" />
              <div className="fc-avatar-pic">
                {model.photo ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={model.photo} alt={model.name} crossOrigin="anonymous" />
                ) : (
                  <span className="fc-avatar-emoji">{model.avatarEmoji}</span>
                )}
              </div>
              <span className="fc-avatar-cap">{firstName}</span>
            </div>
            <div className="fc-who">
              <h2 className="fc-name" style={{ fontSize: L.nameSize }}>{model.name}</h2>
            </div>
          </div>

          <div className="fc-title" style={{ fontSize: L.titleSize }}>
            <TitleText title={model.title} emoji={model.titleEmoji} />
            {model.titleNote && <span className="fc-title-n">{model.titleNote}</span>}
          </div>
        </header>

        <main className="fc-body" style={css({ "--cols": L.cols, "--rows": L.rows })}>
          {model.entries.map((e, i) => (
            <Entry key={e.id} e={e} num={model.lang === "bn" ? bnDigits(pad(i + 1)) : pad(i + 1)} i={i} lay={L.entries[i]} />
          ))}
        </main>

        <footer className="fc-foot">
          {model.tagline && (
            <p className="fc-tag">
              <span className="fc-q">“</span>
              {model.tagline}
            </p>
          )}
          <div className="fc-mark">
            <span className="fc-wm">FIRSTS<i>.</i></span>
            <span className="fc-url">{model.urlText}</span>
          </div>
        </footer>
      </div>
    </div>
  );
}

/** The emoji is glued to the last word so it can never wrap onto a line of its own. */
function TitleText({ title, emoji }: { title: string; emoji: string }) {
  const i = title.lastIndexOf(" ");
  const head = i > 0 ? title.slice(0, i + 1) : "";
  const last = i > 0 ? title.slice(i + 1) : title;
  return (
    <span className="fc-title-t">
      {head}
      <span style={{ whiteSpace: "nowrap" }}>
        <span className="fc-title-w">{last}</span>
        <span className="fc-title-e">{emoji}</span>
      </span>
    </span>
  );
}

function Entry({ e, i, num, lay }: { e: CardEntry; i: number; num: string; lay: EntryLayout }) {
  return (
    <div className="fc-e" data-c={i % 5} data-o={i % 2} data-ph={e.placeholder ? 1 : 0} style={css({ "--vs": `${lay.valueSize}px`, "--vl": lay.valueLines, "--sl": lay.storyLines, "--sf": lay.storyScale })}>
      <span className="fc-e-tape" />
      <span className="fc-e-n">{num}</span>
      <span className="fc-e-emoji">{e.emoji}</span>
      <div className="fc-e-main">
        <div className="fc-e-top">
          <span className="fc-e-label">{e.label}</span>
          {e.year && <span className="fc-e-year">{e.year}</span>}
        </div>
        <div className="fc-e-value">{lay.value}</div>
        {lay.storyLines > 0 && lay.story && <div className="fc-e-story">{lay.story}</div>}
      </div>
    </div>
  );
}

function Decor({ theme, count }: { theme: CardModel["theme"]; count: string }) {
  // New themes share three generic decor layers (+ a giant count); card-x.css decides what each one is per theme.
  if (!isLegacyTheme(theme))
    return (
      <div className="fc-bg" aria-hidden>
        <span className="fc-d1" /><span className="fc-d2" /><span className="fc-d3" />
        <span className="fc-giant">{count}</span>
      </div>
    );
  if (theme === "midnight")
    return (
      <div className="fc-bg" aria-hidden>
        <span className="fc-ghost">1ST</span>
        <span className="fc-crop fc-crop-tl" /><span className="fc-crop fc-crop-tr" />
        <span className="fc-crop fc-crop-bl" /><span className="fc-crop fc-crop-br" />
        <span className="fc-grain" />
      </div>
    );
  if (theme === "retro")
    return (
      <div className="fc-bg" aria-hidden>
        <span className="fc-washi fc-washi-a" /><span className="fc-washi fc-washi-b" />
        <span className="fc-ring" />
        <span className="fc-doodle fc-doodle-a">✦</span><span className="fc-doodle fc-doodle-b">✺</span>
        <span className="fc-grain" />
      </div>
    );
  if (theme === "playful")
    return (
      <div className="fc-bg" aria-hidden>
        <span className="fc-blob fc-blob-a" /><span className="fc-blob fc-blob-b" /><span className="fc-blob fc-blob-c" />
        <svg className="fc-squig" viewBox="0 0 220 40" fill="none"><path d="M4 20c14-22 28 22 42 0s28 22 42 0 28 22 42 0 28 22 42 0 28 22 42 0" stroke="#14110F" strokeWidth="8" strokeLinecap="round" /></svg>
        <svg className="fc-star fc-star-a" viewBox="0 0 100 100"><path d="M50 4l12 30 32 4-24 22 7 32-27-17-27 17 7-32L6 38l32-4z" fill="#fff" stroke="#14110F" strokeWidth="6" strokeLinejoin="round" /></svg>
        <svg className="fc-star fc-star-b" viewBox="0 0 100 100"><path d="M50 4l12 30 32 4-24 22 7 32-27-17-27 17 7-32L6 38l32-4z" fill="#FF86B5" stroke="#14110F" strokeWidth="6" strokeLinejoin="round" /></svg>
      </div>
    );
  if (theme === "idcard")
    return (
      <div className="fc-bg" aria-hidden>
        <span className="fc-panel" />
      </div>
    );
  return (
    <div className="fc-bg" aria-hidden>
      <span className="fc-rule fc-rule-v" />
    </div>
  );
}
