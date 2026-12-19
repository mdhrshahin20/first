"use client";
import type { ReactNode } from "react";
import { useI18n } from "@/lib/i18n";

/** Inline bilingual content for server-rendered pages that can't call useI18n. */
export function L({ bn, en }: { bn: ReactNode; en: ReactNode }) {
  const { locale } = useI18n();
  return <>{locale === "bn" ? bn : en}</>;
}
