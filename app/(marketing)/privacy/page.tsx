import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy",
  description: "How Salesora handles demo browser storage and authenticated workspace data.",
};

import PrivacyPageClient from "@/app/(marketing)/privacy/page-client";

export default function PrivacyPage() {
  return <PrivacyPageClient />;
}
