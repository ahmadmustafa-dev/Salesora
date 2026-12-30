import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const baseUrl = process.env.NEXT_PUBLIC_SITE_URL?.trim().replace(/\/$/, "") || "http://localhost:3000";
  const routes = ["/", "/overview", "/discover", "/outreach", "/meetings", "/pipeline", "/insights", "/ask", "/sign-in", "/privacy", "/terms"];
  return routes.map((route) => ({
    url: `${baseUrl}${route}`,
    changeFrequency: route === "/" ? "weekly" : "monthly",
    priority: route === "/" ? 1 : route === "/privacy" || route === "/terms" ? 0.3 : 0.7,
  }));
}
