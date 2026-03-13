import Link from "next/link";
import type { ReactNode } from "react";
import { BrandLogo } from "@/components/shared/brand-logo";
import { SiteFooter } from "@/components/shared/site-footer";

type ContentPageShellProps = {
  title: string;
  description: string;
  children: ReactNode;
};

export function ContentPageShell({
  title,
  description,
  children,
}: ContentPageShellProps) {
  return (
    <div className="min-h-screen bg-white dark:bg-zinc-950">
      <header className="sticky top-0 z-40 border-b border-zinc-200/80 bg-white/85 backdrop-blur-md dark:border-zinc-800 dark:bg-zinc-950/85">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6">
          <Link href="/" aria-label="Go to sxpense home">
            <BrandLogo />
          </Link>
          <nav className="flex items-center gap-4 text-sm text-zinc-500 dark:text-zinc-400">
            <Link href="/" className="transition-colors hover:text-zinc-950 dark:hover:text-white">
              Home
            </Link>
            <Link href="/signup" className="transition-colors hover:text-zinc-950 dark:hover:text-white">
              Sign up
            </Link>
          </nav>
        </div>
      </header>

      <main className="px-6 py-16">
        <section className="mx-auto max-w-3xl">
          <div className="mb-10 space-y-4">
            <p className="text-xs font-medium uppercase tracking-[0.3em] text-emerald-600 dark:text-emerald-400">
              sxpense
            </p>
            <h1 className="text-4xl font-semibold tracking-[-0.04em] text-zinc-950 dark:text-white md:text-5xl">
              {title}
            </h1>
            <p className="max-w-2xl text-base leading-7 text-zinc-600 dark:text-zinc-400">
              {description}
            </p>
          </div>

          <article className="space-y-10 text-sm leading-7 text-zinc-700 dark:text-zinc-300">
            {children}
          </article>
        </section>
      </main>

      <SiteFooter />
    </div>
  );
}
