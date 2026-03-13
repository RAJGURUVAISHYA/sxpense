import Link from "next/link";
import type { ReactNode } from "react";
import { BrandLogo } from "@/components/shared/brand-logo";
import { SiteFooter } from "@/components/shared/site-footer";
import { createPageMetadata } from "@/lib/site";

export const metadata = createPageMetadata({
  title: "Account",
  path: "/login",
  noIndex: true,
});

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 dark:bg-zinc-950">
      <header className="p-6">
        <Link href="/" className="inline-flex items-center gap-2" aria-label="Go to sxpense home">
          <BrandLogo />
        </Link>
      </header>
      <main className="flex flex-1 items-center justify-center p-6">{children}</main>
      <SiteFooter compact />
    </div>
  );
}
