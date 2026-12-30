import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms of Service",
  description: "Terms governing use of the Salesora demo and early-access workspace.",
};

import TermsPageClient from "@/app/(marketing)/terms/page-client";

export default function TermsPage() {
  return <TermsPageClient />;
}
