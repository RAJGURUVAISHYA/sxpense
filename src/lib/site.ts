import type { Metadata } from "next";

const defaultUrl = "http://localhost:3000";

export const siteConfig = {
  name: "sxpense",
  shortName: "sxpense",
  description:
    "Minimal expense tracking for personal budgets, shared group spending, and fast settlement clarity.",
  url: (process.env.NEXT_PUBLIC_APP_URL || defaultUrl).replace(/\/$/, ""),
  creator: "ipixl",
  developerUrl: "https://ipixl.in",
  keywords: [
    "expense tracker",
    "bill splitting app",
    "group expenses",
    "shared expenses",
    "personal finance",
    "settlement tracker",
    "budget planner",
    "sxpense",
  ],
} as const;

export function absoluteUrl(path: string = "/") {
  const normalizedPath = path.startsWith("/") ? path : `/${path}`;
  return `${siteConfig.url}${normalizedPath}`;
}

type PageMetadataOptions = {
  title?: string;
  description?: string;
  path?: string;
  noIndex?: boolean;
};

export function createPageMetadata({
  title,
  description = siteConfig.description,
  path = "/",
  noIndex = false,
}: PageMetadataOptions = {}): Metadata {
  const fullTitle = title ? `${title} | ${siteConfig.name}` : siteConfig.name;

  return {
    title,
    description,
    alternates: {
      canonical: absoluteUrl(path),
    },
    openGraph: {
      title: fullTitle,
      description,
      url: absoluteUrl(path),
      siteName: siteConfig.name,
      locale: "en_US",
      type: "website",
      images: [
        {
          url: absoluteUrl("/opengraph-image"),
          width: 1200,
          height: 630,
          alt: `${siteConfig.name} preview`,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [absoluteUrl("/twitter-image")],
      creator: "@ipixl",
    },
    robots: noIndex
      ? {
          index: false,
          follow: false,
          googleBot: {
            index: false,
            follow: false,
          },
        }
      : {
          index: true,
          follow: true,
          googleBot: {
            index: true,
            follow: true,
            "max-image-preview": "large",
            "max-snippet": -1,
            "max-video-preview": -1,
          },
        },
  };
}
