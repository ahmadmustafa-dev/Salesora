import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "") || "http://localhost:3000";
  return {
    rules: {
      userAgent: "*",
      allow: ["/", "/overview", "/discover", "/outreach", "/meetings", "/pipeline", "/insights", "/ask", "/privacy", "/terms"],
      disallow: ["/workspace", "/auth/"],
    },
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
