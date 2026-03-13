import type { MetadataRoute } from "next";
import { absoluteUrl } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: "*",
        allow: ["/", "/about", "/privacy-policy", "/terms", "/support", "/sitemap"],
        disallow: [
          "/dashboard",
          "/groups",
          "/personal",
          "/reports",
          "/settings",
          "/login",
          "/signup",
          "/forgot-password",
          "/verify-email",
          "/api/",
        ],
      },
    ],
    sitemap: absoluteUrl("/sitemap.xml"),
    host: absoluteUrl("/"),
  };
}
