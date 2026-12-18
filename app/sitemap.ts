import type { MetadataRoute } from "next";

import { site } from "@/lib/site";

export default function sitemap(): MetadataRoute.Sitemap {
  return ["", "/app", "/register", "/login", "/privacy", "/refund-policy", "/terms"].map((path) => ({
    url: `${site.url}${path || "/"}`,
    lastModified: "2026-12-17",
  }));
}
