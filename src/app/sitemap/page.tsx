import Link from "next/link";
import { ContentPageShell } from "@/components/shared/content-page-shell";
import { createPageMetadata } from "@/lib/site";

export const metadata = createPageMetadata({
  title: "Sitemap",
  description:
    "Browse the main public pages available on the sxpense website, including home, about, support, legal, and sign-in routes.",
  path: "/sitemap",
});

const siteLinks = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms of Use" },
  { href: "/support", label: "Support" },
  { href: "/login", label: "Login" },
  { href: "/signup", label: "Signup" },
  { href: "/forgot-password", label: "Forgot Password" },
];

export default function SitemapPage() {
  return (
    <ContentPageShell
      title="Sitemap"
      description="A human-readable list of the key public pages on the sxpense website."
    >
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-[-0.03em] text-zinc-950 dark:text-white">
          Public pages
        </h2>
        <ul className="grid gap-3 sm:grid-cols-2">
          {siteLinks.map((link) => (
            <li key={link.href}>
              <Link
                href={link.href}
                className="flex items-center justify-between rounded-2xl border border-zinc-200 bg-white px-4 py-3 text-sm font-medium text-zinc-800 transition-colors hover:border-emerald-300 hover:text-emerald-700 dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-200 dark:hover:border-emerald-700 dark:hover:text-emerald-300"
              >
                <span>{link.label}</span>
                <span className="text-xs text-zinc-400">{link.href}</span>
              </Link>
            </li>
          ))}
        </ul>
      </section>
    </ContentPageShell>
  );
}
