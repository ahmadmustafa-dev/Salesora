import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Salesora | Revenue intelligence workspace",
    template: "%s | Salesora",
  },
  description: "Lead discovery, outreach sequences, meeting context, explainable deal risk, forecast scenarios, and customer insights in one connected revenue workspace.",
  openGraph: {
    title: "Salesora | Revenue intelligence workspace",
    description: "Bring account discovery, outreach context, meeting insights, and explainable deal health into one connected workspace.",
    type: "website",
    siteName: "Salesora",
  },
  twitter: {
    card: "summary_large_image",
    title: "Salesora | Revenue intelligence workspace",
    description: "Make every sales signal count.",
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>{children}</body>
    </html>
  );
}
