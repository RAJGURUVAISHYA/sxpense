import Link from "next/link";
import { BrandLogo } from "@/components/shared/brand-logo";
import { siteConfig } from "@/lib/site";

type SiteFooterProps = {
  compact?: boolean;
};

const footerLinks = [
  { href: "/about", label: "About" },
  { href: "/privacy-policy", label: "Privacy Policy" },
  { href: "/terms", label: "Terms" },
  { href: "/support", label: "Support" },
  { href: "/sitemap", label: "Sitemap" },
];

export function SiteFooter({ compact = false }: SiteFooterProps) {
  return (
    <footer
      className={
        compact
          ? "border-t border-zinc-200/80 px-6 py-6 text-xs text-zinc-500 dark:border-zinc-800 dark:text-zinc-400"
          : "border-t border-zinc-200/80 px-6 py-10 text-sm text-zinc-500 dark:border-zinc-800 dark:text-zinc-400"
      }
    >
      <div className="mx-auto flex max-w-6xl flex-col gap-6">
        <div className="flex flex-col gap-5 md:flex-row md:items-center md:justify-between">
          <div className="space-y-3">
            <BrandLogo />
            {!compact ? (
              <p className="max-w-xl text-sm leading-6 text-zinc-500 dark:text-zinc-400">
                Minimal expense tracking for personal budgets, shared trips, household
                costs, and clearer settlements.
              </p>
            ) : null}
          </div>

          <nav className="flex flex-wrap items-center gap-4 text-sm">
            {footerLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="transition-colors hover:text-zinc-950 dark:hover:text-white"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        <div className="flex flex-col gap-2 border-t border-zinc-200/80 pt-4 dark:border-zinc-800 md:flex-row md:items-center md:justify-between">
          <p>
            Copyright {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
          </p>
          <p>
            Developed with love by{" "}
            <a
              href={siteConfig.developerUrl}
              target="_blank"
              rel="noreferrer"
              className="font-medium text-zinc-800 underline decoration-zinc-300 underline-offset-4 transition-colors hover:text-emerald-600 dark:text-zinc-200 dark:decoration-zinc-700 dark:hover:text-emerald-400"
            >
              ipixl
            </a>
          </p>
        </div>
      </div>
    </footer>
  );
}
