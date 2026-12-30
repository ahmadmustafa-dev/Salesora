import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Salesora | Make every sales signal count",
  description:
    "Salesora brings lead discovery, outreach, meeting context, explainable deal risk, forecast scenarios, and customer insights into one revenue workspace.",
};

import LandingPageClient from "./page-client";

export default function LandingPage() {
  return <LandingPageClient />;
}
