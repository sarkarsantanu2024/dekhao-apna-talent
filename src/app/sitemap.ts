import type { MetadataRoute } from "next";
import { SITE_URL } from "@/constants";

// Public pages only. /login and /register are left out on purpose:
// they are not useful in search results (/register just redirects to /login).
const PAGES = ["", "/about", "/categories", "/rules", "/prizes", "/gallery", "/contact"];

export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  return PAGES.map((p) => ({
    url: `${SITE_URL}${p}`, lastModified: now, changeFrequency: "weekly", priority: p === "" ? 1 : 0.7,
  }));
}
