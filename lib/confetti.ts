export function burst(from?: HTMLElement | null, emojis = ["🎉", "✨", "💛", "⭐", "🎈", "💥"]) {
  if (typeof document === "undefined" || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const r = from?.getBoundingClientRect();
  const x = r ? r.left + r.width / 2 : innerWidth / 2;
  const y = r ? r.top + r.height / 2 : innerHeight / 3;
  for (let i = 0; i < 28; i++) {
    const el = document.createElement("span");
    el.className = "confetti-bit";
    el.textContent = emojis[i % emojis.length];
    const a = Math.random() * Math.PI * 2, d = 90 + Math.random() * 190;
    el.style.left = `${x}px`;
    el.style.top = `${y}px`;
    el.style.setProperty("--dx", `${Math.cos(a) * d}px`);
    el.style.setProperty("--dy", `${Math.sin(a) * d - 60}px`);
    el.style.setProperty("--rot", `${(Math.random() - 0.5) * 540}deg`);
    document.body.appendChild(el);
    setTimeout(() => el.remove(), 1300);
  }
}
