"use client";

import Link from "next/link";
import { BrandLogo } from "@/components/shared/brand-logo";
import { siteConfig } from "@/lib/site";

const TapeSvg = ({ className = "" }: { className?: string }) => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="95"
    height="80"
    viewBox="0 0 95 80"
    fill="none"
    className={`w-[80px] h-[36px] ${className}`}
  >
    <path d="M1 45L70.282 5L88.282 36.1769L19 76.1769L1 45Z" fill="#222222" />
    <path
      d="M69.6829 39.997C74.772 36.9233 80.2799 35.022 85.4464 32.0415C85.5584 31.9769 85.6703 31.912 85.782 31.8468L83.9519 38.6769C80.2833 32.3886 75.7064 26.4975 72.2275 20.0846C70.0007 15.9783 67.7966 11.8425 65.6183 7.69261L72.9746 9.66373C70.566 10.9281 68.1526 12.1837 65.7375 13.4301C59.1543 16.828 52.5477 20.1634 45.9059 23.4675C39.2779 26.7637 32.6138 30.0293 25.946 33.2683C21.417 35.4683 16.8774 37.6611 12.3408 39.8468C10.3494 40.8065 8.36335 41.7623 6.37228 42.7203C4.88674 43.4348 3.40117 44.1492 1.91563 44.8637C1.70897 44.9628 1.48389 45.0108 1.28779 44.994C1.0916 44.977 0.940536 44.8975 0.866099 44.7681C0.791689 44.6386 0.798739 44.4674 0.882816 44.289C0.966978 44.111 1.12195 43.9408 1.31146 43.8119L5.43785 41.0134C6.96571 39.9774 8.49068 38.9427 10.0185 37.9078C10.5758 38.2934 11.1526 38.4968 11.9006 38.3019C15.7162 34.0517 17.1755 33.0653 20.0958 31.0952C24.8734 27.8785 26.3349 26.8977 27.7969 25.9178C32.0404 23.9203 36.9653 21.4906 38.6916 20.6256C43.1308 16.8909 47.1661 13.8832 50.6721 12.4297C53.6546 9.74536 55.3576 7.75325 60.5527 4.41789C63.4939 2.89483 67.1366 1.7766 70.2985 0.211054C72.8781 0.719848 73.9745 2.86814 77.451 9.4943C81.2553 14.6987 84.8446 20.3132 87.7583 24.9138C90.3417 28.8752 93.4198 33.2106 94.9454 36.1998C94.2374 39.789 91.2483 41.3146 86.8458 43.7492C82.9316 44.7081 78.4208 47.3647 73.2678 50.5517C67.7901 54.1904 63.2221 56.1693 59.702 57.5895C56.3466 58.9941 54.894 59.4553 53.8153 60.2225C52.8246 60.7633 51.9975 61.3556 49.9013 62.8385C48.0116 64.2613 45.0741 66.1295 43.5464 66.7102C41.4633 67.722 39.9558 66.0791 38.3194 67.8538C38.8407 69.1745 38.8369 70.2599 38.175 70.7189C37.017 71.2886 35.973 71.8416 33.5754 72.1917C33.3141 70.6009 33.0306 68.7984 32.4435 67.9656C31.7002 68.2073 30.7898 69.2944 30.9714 69.9966C31.2487 71.1425 31.0797 71.7913 30.1276 73.3743C29.1507 74.3073 24.9338 77.2712 21.8448 78.8802C18.9858 80.3162 15.8084 78.0196 14.5464 73.8883C11.8089 67.5091 9.52376 63.1169 7.61958 58.7572C5.18227 55.5402 3.96388 52.8713 1.5164 47.4477C0.652618 45.3375 0.760479 45.1383 1.21749 45.3435C3.53359 48.564 5.4569 51.2592 8.13237 55.0408C12.4247 61.1784 16.6737 67.3431 21.6379 74.6539L17.477 73.539C43.1287 56.4797 56.1947 48.2951 67.8458 41.1091C69.6829 39.997Z"
      fill="#222222"
    />
  </svg>
);

const footerLinks = {
  product: [
    { href: "#features", label: "Features" },
    { href: "#how-it-works", label: "How it works" },
    { href: "/about", label: "About" },
  ],
  legal: [
    { href: "/privacy-policy", label: "Privacy Policy" },
    { href: "/terms", label: "Terms of Service" },
    { href: "/support", label: "Support" },
  ],
};

export function TapedFooter() {
  const currentYear = new Date().getFullYear();

  return (
    <footer className="mx-auto max-w-5xl px-5 py-8 overflow-hidden">
      {/* Entire footer card tilted 25deg right */}
      <div
        className="relative rounded-3xl bg-white px-6 py-10 sm:px-10 transition-transform"
        style={{ transform: "rotate(2deg)" }}
      >
        {/* Tape — top-left */}
        <div className="hidden md:block absolute -top-4 left-6 z-10" style={{ transform: "rotate(25deg)" }}>
          <TapeSvg />
        </div>
        {/* Tape — top-right */}
        <div className="hidden md:block absolute -top-4 right-6 z-10" style={{ transform: "rotate(25deg)" }}>
          <TapeSvg />
        </div>

        <div className="flex flex-col gap-8 md:flex-row md:justify-between">
          {/* Brand column */}
          <div className="max-w-xs">
            <BrandLogo />
            <p className="mt-3 text-[13px] leading-6 text-zinc-400">
              Minimal expense tracking for personal budgets, shared trips,
              household costs, and clearer settlements.
            </p>
          </div>

          {/* Link columns */}
          <div className="flex gap-14 sm:gap-20">
            <div>
              <h4 className="text-[11px] font-semibold uppercase tracking-[0.15em] text-zinc-400">
                Product
              </h4>
              <div className="mt-3 flex flex-col gap-2">
                {footerLinks.product.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="text-[13px] font-medium text-zinc-500 transition-colors hover:text-zinc-900"
                  >
                    {link.label}
                  </Link>
                ))}
              </div>
            </div>

            <div>
              <h4 className="text-[11px] font-semibold uppercase tracking-[0.15em] text-zinc-400">
                Legal
              </h4>
              <div className="mt-3 flex flex-col gap-2">
                {footerLinks.legal.map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="text-[13px] font-medium text-zinc-500 transition-colors hover:text-zinc-900"
                  >
                    {link.label}
                  </Link>
                ))}
                <Link
                  href="/sitemap"
                  className="text-[13px] font-medium text-zinc-500 transition-colors hover:text-zinc-900"
                >
                  Sitemap
                </Link>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom bar — not tilted */}
      <div className="mt-6 flex flex-col items-start justify-between gap-3 px-4 text-xs text-zinc-400 sm:flex-row sm:items-center">
        <p>
          ©{currentYear} {siteConfig.name}. All rights reserved.
        </p>
        <p>
          Developed by{" "}
          <a
            href={siteConfig.developerUrl}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-zinc-600 underline decoration-zinc-300 underline-offset-2 transition-colors hover:text-emerald-600"
          >
            ipixl
          </a>
        </p>
      </div>
    </footer>
  );
}
