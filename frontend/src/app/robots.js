export default function robots() {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/explore", "/cuisines", "/community", "/recipes/", "/profile/", "/help", "/faq", "/support", "/terms", "/privacy", "/cookies", "/community-guidelines", "/copyright", "/disclaimer"],
        disallow: ["/admin", "/settings", "/saved", "/notifications", "/onboarding", "/auth/"],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
