/** Host text printed (subtly) on every card. Override per deployment. */
export const SITE_HOST = process.env.NEXT_PUBLIC_SITE_HOST ?? "firsts.softrly.com";
export const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? `https://${SITE_HOST}`;
export const MAX_ENTRIES = 12;
