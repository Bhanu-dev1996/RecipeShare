export default function sitemap() {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  const publicRoutes = [
    "",
    "/explore",
    "/cuisines",
    "/community",
    "/help",
    "/faq",
    "/support",
    "/terms",
    "/privacy",
    "/cookies",
    "/community-guidelines",
    "/copyright",
    "/disclaimer",
  ];

  return publicRoutes.map((route) => ({
    url: `${baseUrl}${route}`,
    lastModified: new Date(),
    changeFrequency: route === "" || route === "/explore" ? "daily" : "monthly",
    priority: route === "" ? 1.0 : route === "/explore" ? 0.9 : 0.6,
  }));
}
