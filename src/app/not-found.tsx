import Link from "next/link";
import { BrandLogo } from "@/components/shared/brand-logo";
import { SiteFooter } from "@/components/shared/site-footer";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col bg-white dark:bg-zinc-950">
      <main className="flex flex-1 items-center justify-center px-6 py-20">
        <div className="max-w-xl text-center">
          <div className="mb-8 flex justify-center">
            <BrandLogo />
          </div>
          <p className="text-xs font-medium uppercase tracking-[0.3em] text-emerald-600 dark:text-emerald-400">
            404
          </p>
          <h1 className="mt-4 text-5xl font-semibold tracking-[-0.05em] text-zinc-950 dark:text-white">
            This page stepped out.
          </h1>
          <p className="mt-4 text-base leading-7 text-zinc-600 dark:text-zinc-400">
            The page you tried to open does not exist or may have been moved. Head back to
            the homepage and continue from there.
          </p>
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/"
              className="rounded-2xl bg-zinc-950 px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-zinc-800 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-200"
            >
              Go home
            </Link>
            <Link
              href="/sitemap"
              className="rounded-2xl border border-zinc-200 px-5 py-3 text-sm font-medium text-zinc-700 transition-colors hover:bg-zinc-50 dark:border-zinc-700 dark:text-zinc-300 dark:hover:bg-zinc-900"
            >
              View sitemap
            </Link>
          </div>
        </div>
      </main>
      <SiteFooter compact />
    </div>
  );
}
