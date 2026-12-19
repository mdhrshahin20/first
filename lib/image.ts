/** Center-crops to a square, downsizes and re-encodes as JPEG so the stored photo stays tiny (<~140KB). */
export async function fileToAvatar(file: File, size = 360): Promise<string> {
  const bmp = await createImageBitmap(file);
  const s = Math.min(bmp.width, bmp.height);
  const c = document.createElement("canvas");
  c.width = c.height = size;
  const ctx = c.getContext("2d")!;
  ctx.fillStyle = "#fff";
  ctx.fillRect(0, 0, size, size);
  ctx.drawImage(bmp, (bmp.width - s) / 2, (bmp.height - s) / 2, s, s, 0, 0, size, size);
  bmp.close?.();
  let url = "";
  for (const q of [0.86, 0.76, 0.66, 0.55, 0.45]) {
    url = c.toDataURL("image/jpeg", q);
    if (url.length < 140_000) break;
  }
  return url;
}
