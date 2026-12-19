export const facebookUrl = (url: string) => `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`;
export const whatsappUrl = (url: string, text: string) => `https://wa.me/?text=${encodeURIComponent(`${text} ${url}`)}`;
export const canNativeShare = () => typeof navigator !== "undefined" && typeof navigator.share === "function";

export async function nativeShare(opts: { url: string; title: string; text: string; file?: File }): Promise<"shared" | "link" | "cancelled"> {
  try {
    if (opts.file && navigator.canShare?.({ files: [opts.file] })) {
      await navigator.share({ files: [opts.file], title: opts.title, text: `${opts.text} ${opts.url}` });
      return "shared";
    }
    await navigator.share({ url: opts.url, title: opts.title, text: opts.text });
    return "link";
  } catch (e) {
    if ((e as DOMException)?.name === "AbortError") return "cancelled";
    throw e;
  }
}

export async function copyText(text: string): Promise<boolean> {
  try { await navigator.clipboard.writeText(text); return true; } catch {
    const ta = document.createElement("textarea");
    ta.value = text; ta.style.position = "fixed"; ta.style.opacity = "0";
    document.body.appendChild(ta); ta.select();
    const ok = document.execCommand("copy");
    ta.remove();
    return ok;
  }
}
