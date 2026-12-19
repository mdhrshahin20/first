import type { Metadata } from "next";
import { CreateWizard } from "@/components/create/CreateWizard";

export const metadata: Metadata = { title: "তোমার FIRSTS বানাও", robots: { index: false } };
export default function CreatePage() { return <CreateWizard />; }
