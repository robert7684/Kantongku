import type { MetadataRoute } from "next";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = process.env.NEXT_PUBLIC_APP_URL || "https://aifinanceplanner.id";
  const now = new Date();
  const pages = [
    "",
    "/kalkulator/kpr",
    "/kalkulator/dana-darurat",
    "/kalkulator/pensiun",
    "/login",
    "/register",
  ];
  return pages.map((p) => ({
    url: `${base}${p}`,
    lastModified: now,
    changeFrequency: "weekly" as const,
    priority: p === "" ? 1.0 : 0.7,
  }));
}
