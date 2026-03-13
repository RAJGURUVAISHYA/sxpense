"use client";

import Link from "next/link";
import { useEffect, useRef, useState, useCallback } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  Check,
  ChevronRight,
  Globe,
  Menu,
  Shield,
  Users,
  Wallet,
  X,
  Zap,
  TrendingUp,
  CreditCard,
  Receipt,
  PiggyBank,
} from "lucide-react";
import { motion, useInView, useMotionValue, useSpring, useTransform } from "motion/react";
import { BrandLogo } from "@/components/shared/brand-logo";
import { TapedFooter } from "@/components/landing/taped-footer";
import { absoluteUrl, siteConfig } from "@/lib/site";

/* ──────────────── DATA ──────────────── */

const capabilities = [
  {
    title: "Personal expense tracking",
    sub: "Budget management",
    description:
      "Seamless tracking with your daily spending, categorized and organized.",
  },
  {
    title: "Group cost splitting",
    sub: "Bill splitting",
    description:
      "Split bills equally, by percentage, or with custom amounts for any group.",
    highlighted: true,
  },
  {
    title: "Smart settlement paths",
    sub: "Auto settlements",
    description:
      "Intelligent algorithms that minimize the number of transfers needed.",
  },
  {
    title: "Spending analytics",
    sub: "Visual reports",
    description:
      "Detailed reporting tailored for clear personal finance insights.",
  },
];

const howItWorks = [
  {
    num: "01",
    title: "Create Space",
    description:
      "Set up a personal budget or spin up a shared group for roommates, friends, or travel.",
  },
  {
    num: "02",
    title: "Track Spending",
    description:
      "Record expenses in seconds and choose the split method that fits the situation.",
  },
  {
    num: "03",
    title: "Settle Up",
    description:
      "Let sxpense simplify who owes what — fewer transfers, zero drama.",
  },
];

const jsonLd = {
  "@context": "https://schema.org",
  "@type": "WebApplication",
  name: siteConfig.name,
  applicationCategory: "FinanceApplication",
  operatingSystem: "Web",
  url: absoluteUrl("/"),
  description: siteConfig.description,
  creator: {
    "@type": "Organization",
    name: siteConfig.creator,
    url: siteConfig.developerUrl,
  },
  offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
};

/* ──────────────── ANIMATED COUNTER ──────────────── */

function Counter({
  target,
  suffix = "",
  prefix = "",
}: {
  target: number;
  suffix?: string;
  prefix?: string;
}) {
  const [count, setCount] = useState(0);
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });

  useEffect(() => {
    if (!inView) return;
    const start = Date.now();
    const dur = 1800;
    const timer = setInterval(() => {
      const p = Math.min((Date.now() - start) / dur, 1);
      setCount(Math.floor((1 - Math.pow(1 - p, 3)) * target));
      if (p >= 1) clearInterval(timer);
    }, 16);
    return () => clearInterval(timer);
  }, [inView, target]);

  return (
    <span ref={ref} className="tabular-nums">
      {prefix}
      {count.toLocaleString()}
      {suffix}
    </span>
  );
}

/* ──────────────── TAPE SVG ──────────────── */

function TapeSvg({ className = "" }: { className?: string }) {
  return (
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
}

/* ──────────────── MARQUEE TICKER ──────────────── */

function MarqueeTicker() {
  const items = [
    "Track expenses",
    "Split bills",
    "Settle debts",
    "Budget smarter",
    "Shared groups",
    "Visual reports",
    "Auto settlements",
    "Private data",
  ];

  return (
    <div className="relative mx-auto max-w-5xl overflow-hidden rounded-2xl border border-zinc-200/60 bg-white/80 py-3">
      {/* Left fade */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-16 bg-gradient-to-r from-white to-transparent" />
      {/* Right fade */}
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-16 bg-gradient-to-l from-white to-transparent" />
      <div className="flex animate-[marquee_30s_linear_infinite]">
        {[...items, ...items].map((item, i) => (
          <div key={i} className="flex shrink-0 items-center gap-6 px-6">
            <span className="h-1 w-1 rounded-full bg-emerald-500" />
            <span className="whitespace-nowrap text-xs font-medium text-zinc-400">{item}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

/* ──────────────── NAVBAR ──────────────── */

function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    const h = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", h, { passive: true });
    return () => window.removeEventListener("scroll", h);
  }, []);

  return (
    <header className="fixed top-0 z-50 w-full px-5">
      <div
        className={`mx-auto mt-3 flex max-w-5xl items-center justify-between rounded-2xl px-5 py-2.5 transition-all duration-300 ${
          scrolled
            ? "bg-white/95 shadow-[0_2px_16px_rgba(0,0,0,0.06)] backdrop-blur-md"
            : "bg-white/60 backdrop-blur-sm"
        }`}
      >
        <Link href="/" aria-label="sxpense home">
          <BrandLogo />
        </Link>

        <nav className="absolute left-1/2 hidden -translate-x-1/2 items-center gap-1 md:flex">
          {[
            { href: "#features", label: "Features" },
            { href: "#how-it-works", label: "How it works" },
            { href: "/about", label: "About" },
            { href: "/privacy-policy", label: "Privacy" },
          ].map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-lg px-3 py-1.5 text-[13px] font-medium text-zinc-500 transition-all hover:bg-zinc-100 hover:text-zinc-900"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link
            href="/login"
            className="hidden text-[13px] font-medium text-zinc-500 transition-colors hover:text-zinc-900 md:block"
          >
            Sign in
          </Link>
          <Link
            href="/signup"
            className="rounded-xl bg-zinc-900 px-4 py-2 text-[12px] font-semibold text-white transition-all hover:bg-zinc-800 active:scale-[0.97]"
          >
            Get Started
          </Link>
          <button
            className="flex h-8 w-8 items-center justify-center rounded-lg text-zinc-500 hover:bg-zinc-100 md:hidden"
            onClick={() => setMobileOpen(!mobileOpen)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <motion.div
          initial={{ opacity: 0, y: -4 }}
          animate={{ opacity: 1, y: 0 }}
          className="mx-5 mt-1 rounded-xl border border-zinc-100 bg-white p-4 shadow-lg md:hidden"
        >
          {[
            { href: "#features", label: "Features" },
            { href: "#how-it-works", label: "How it works" },
            { href: "/about", label: "About" },
            { href: "/login", label: "Sign in" },
          ].map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="block py-2 text-sm text-zinc-600 hover:text-zinc-900"
              onClick={() => setMobileOpen(false)}
            >
              {l.label}
            </a>
          ))}
        </motion.div>
      )}
    </header>
  );
}

/* ──────────────── HERO SECTION ──────────────── */

function HeroSection() {
  return (
    <section className="bg-[#f0f0f0] px-5 pt-20">
      {/* Rounded hero container */}
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="relative mx-auto max-w-5xl overflow-visible rounded-[2rem] px-8 py-20 sm:px-12 sm:py-24 lg:px-14"
      >

        {/* ── Floating finance elements — scattered left & right ── */}

        {/* Left side elements */}
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="absolute left-6 top-16 hidden lg:flex items-center gap-2 rounded-xl border border-zinc-100 bg-zinc-50 px-3 py-2"
        >
          <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-50">
            <Receipt size={11} className="text-emerald-600" />
          </div>
          <span className="text-[10px] font-semibold text-zinc-500">$42.50</span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.6 }}
          className="absolute left-10 bottom-24 hidden lg:flex h-10 w-10 items-center justify-center rounded-full bg-emerald-50 border border-emerald-100"
        >
          <PiggyBank size={16} className="text-emerald-500" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.7 }}
          className="absolute left-16 top-[55%] hidden lg:flex items-center gap-1.5 rounded-lg bg-zinc-900 px-2.5 py-1.5"
        >
          <TrendingUp size={10} className="text-emerald-400" />
          <span className="text-[9px] font-semibold text-emerald-400">+12%</span>
        </motion.div>

        {/* Right side elements */}
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.5 }}
          className="absolute right-8 top-20 hidden lg:flex items-center gap-2 rounded-xl border border-zinc-100 bg-zinc-50 px-3 py-2"
        >
          <div className="flex h-6 w-6 items-center justify-center rounded-lg bg-emerald-50">
            <Wallet size={11} className="text-emerald-600" />
          </div>
          <span className="text-[10px] font-semibold text-zinc-500">$3,240</span>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4, delay: 0.65 }}
          className="absolute right-12 bottom-20 hidden lg:flex h-10 w-10 items-center justify-center rounded-full bg-zinc-100 border border-zinc-200"
        >
          <CreditCard size={16} className="text-zinc-500" />
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.5, delay: 0.75 }}
          className="absolute right-16 top-[48%] hidden lg:flex items-center gap-1.5 rounded-lg bg-emerald-500 px-2.5 py-1.5"
        >
          <Check size={10} className="text-white" strokeWidth={3} />
          <span className="text-[9px] font-semibold text-white">Settled</span>
        </motion.div>

        {/* ── Centered content ── */}
        <div className="relative z-10 mx-auto max-w-lg text-center">
          {/* Metadata */}
          <div className="mb-6 flex items-center justify-center gap-3">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-zinc-400">
              Expense management platform
            </p>
          </div>

          {/* Headline */}
          <h1 className="text-[3rem] font-bold leading-[1] tracking-[-0.05em] text-zinc-900 sm:text-[4rem] md:text-[5rem] lg:text-[5.5rem]">
            Simplify,
            <br />
            Settle.
          </h1>

          {/* Description */}
          <p className="mx-auto mt-6 max-w-md text-[14px] leading-7 text-zinc-500">
            Track personal spending, split shared costs, and settle
            balances with friends — all in one clutter-free workspace.
          </p>

          {/* CTA buttons */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              href="/signup"
              className="group inline-flex items-center gap-2 rounded-full bg-zinc-900 px-6 py-3 text-[13px] font-semibold text-white transition-all hover:bg-zinc-800 active:scale-[0.97]"
            >
              Start free
              <ArrowRight
                size={14}
                className="transition-transform group-hover:translate-x-0.5"
              />
            </Link>
            <Link
              href="#how-it-works"
              className="inline-flex items-center gap-2 rounded-full border border-zinc-200 bg-zinc-50 px-5 py-2.5 text-[13px] font-medium text-zinc-600 transition-all hover:border-zinc-300 hover:bg-zinc-100"
            >
              See how it works
            </Link>
          </div>

          {/* Social proof */}
          <div className="mt-8 flex items-center justify-center gap-3">
            <div className="flex -space-x-2">
              {["bg-emerald-500", "bg-zinc-800", "bg-emerald-400", "bg-zinc-600"].map(
                (bg, i) => (
                  <div
                    key={i}
                    className={`flex h-7 w-7 items-center justify-center rounded-full ${bg} text-[9px] font-bold text-white ring-2 ring-white`}
                  >
                    {String.fromCharCode(65 + i)}
                  </div>
                )
              )}
            </div>
            <p className="text-xs text-zinc-400">
              <span className="font-semibold text-zinc-700">
                <Counter target={2847} suffix="+" />
              </span>{" "}
              active users
            </p>
          </div>
        </div>
      </motion.div>

      {/* Marquee ticker below hero — same width as hero */}
      <div className="mt-8 px-5">
        <MarqueeTicker />
      </div>
    </section>
  );
}

/* ──────────────── HOW IT WORKS ──────────────── */

function HowItWorksSection() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <section id="how-it-works" ref={ref} className="px-5 py-24 sm:py-28">
      <div className="mx-auto max-w-5xl">
        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
          className="mb-20 text-center text-[2.5rem] font-bold leading-[1.08] tracking-[-0.045em] text-zinc-900 sm:text-[3.2rem] lg:text-[3.8rem]"
        >
          Track expenses,
          <br />
          <span className="text-zinc-300">split costs,</span> settle up.
        </motion.h2>

        <div className="grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-start">
          {/* Left — Dark chart card */}
          <motion.div
            initial={{ opacity: 0, x: -16 }}
            animate={inView ? { opacity: 1, x: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="relative"
          >
            <div className="rounded-2xl bg-zinc-900 p-6 text-white">
              <div className="mb-6 flex items-center justify-between">
                <p className="text-xs text-zinc-400">Weekly overview</p>
                <div className="flex items-center gap-1 text-[10px] font-medium text-emerald-400">
                  <ArrowUpRight size={10} />
                  +12.5%
                </div>
              </div>
              <div className="flex h-24 items-end gap-2">
                {[36, 54, 46, 69, 63, 80, 58].map((v, i) => (
                  <div key={i} className="flex-1 flex items-end">
                    <motion.div
                      className="w-full rounded-md bg-emerald-500"
                      initial={{ height: 0 }}
                      animate={inView ? { height: `${v}px` } : {}}
                      transition={{ duration: 0.5, delay: 0.3 + i * 0.05 }}
                    />
                  </div>
                ))}
              </div>
              <div className="mt-2 grid grid-cols-7 text-center">
                {["M", "T", "W", "T", "F", "S", "S"].map((d, i) => (
                  <p key={i} className="text-[9px] text-zinc-500">{d}</p>
                ))}
              </div>
            </div>
            <div className="absolute -bottom-4 left-6 inline-flex items-center gap-3 rounded-xl border border-zinc-100 bg-white px-4 py-2.5 shadow-lg">
              <span className="text-xs text-zinc-500">Demo our dashboard.</span>
              <div className="flex h-6 w-6 items-center justify-center rounded-full bg-zinc-900 text-white">
                <ChevronRight size={11} />
              </div>
            </div>
          </motion.div>

          {/* Right — Numbered steps */}
          <div className="space-y-6">
            {howItWorks.map((item, i) => (
              <motion.div
                key={item.num}
                initial={{ opacity: 0, y: 12 }}
                animate={inView ? { opacity: 1, y: 0 } : {}}
                transition={{ duration: 0.4, delay: 0.15 + i * 0.1 }}
                className="flex gap-5"
              >
                <span className="mt-0.5 text-xs font-medium text-zinc-300 select-none">
                  {item.num}
                </span>
                <div>
                  <h3 className="text-base font-semibold text-zinc-900 mb-1">
                    {item.title}
                  </h3>
                  <p className="text-[13px] leading-6 text-zinc-500">
                    {item.description}
                  </p>
                </div>
              </motion.div>
            ))}
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.4, delay: 0.5 }}
              className="mt-4 flex items-start gap-6"
            >
              <div className="max-w-[200px] text-sm leading-6 text-zinc-500">
                Explore benefits meticulously tailored to meet the unique needs
                of every user.
              </div>
              <div className="rounded-2xl bg-emerald-500 px-6 py-5 text-white">
                <p className="text-3xl font-bold tracking-tight">
                  <Counter target={40} suffix="%" />
                </p>
                <p className="mt-1 text-[11px] leading-4 text-emerald-100">
                  Faster settlements
                  <br />
                  with smart paths.
                </p>
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ──────────────── STATS BLOCK ──────────────── */

function StatsSection() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <section ref={ref} className="px-5 pb-10">
      <motion.div
        initial={{ opacity: 0, y: 16 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.5 }}
        className="mx-auto max-w-5xl rounded-[2rem] bg-[#f4f4f5] p-8 sm:p-12 lg:p-14"
      >
        <div className="grid gap-10 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <div className="mb-6 flex items-start gap-3">
              <BrandLogo showWordmark={false} markClassName="h-6 w-6 rounded-lg" />
              <p className="max-w-sm text-xl font-semibold leading-snug tracking-[-0.03em] text-zinc-900 sm:text-2xl">
                The <span className="font-bold">platform</span> that makes
                expense sharing{" "}
                <span className="text-zinc-400">effortless</span> and{" "}
                <span className="font-bold">transparent.</span>
              </p>
            </div>
            <div className="mt-8">
              <p className="text-5xl font-bold tracking-[-0.04em] text-zinc-900 sm:text-6xl">
                <Counter target={20} suffix="%" />
              </p>
              <p className="mt-2 max-w-[200px] text-sm text-zinc-500">
                Less time spent on
                <br />
                manual calculations.
              </p>
            </div>
          </div>
          <div className="flex flex-col items-end gap-4">
            <div className="flex items-center gap-3">
              <div className="flex -space-x-2">
                {["bg-emerald-500", "bg-zinc-700", "bg-emerald-400"].map(
                  (bg, i) => (
                    <div
                      key={i}
                      className={`flex h-8 w-8 items-center justify-center rounded-full ${bg} text-[10px] font-bold text-white ring-2 ring-[#f4f4f5]`}
                    >
                      {String.fromCharCode(65 + i)}
                    </div>
                  )
                )}
              </div>
              <div className="rounded-lg bg-emerald-500 px-2.5 py-1.5">
                <p className="text-[10px] text-emerald-100">Balance</p>
                <p className="text-xs font-bold text-white">+$2.4k</p>
              </div>
            </div>
            <div className="flex items-end gap-3 h-16">
              {[24, 63, 44, 52, 84].map((v, i) => (
                <div key={i} className="flex flex-col items-center gap-1.5">
                  <motion.div
                    className={`w-7 rounded-full ${i === 4 ? "bg-zinc-900" : "bg-zinc-300"}`}
                    initial={{ height: 0 }}
                    animate={inView ? { height: `${v * 0.65}px` } : {}}
                    transition={{ duration: 0.5, delay: i * 0.08 }}
                  />
                  <span className="text-[10px] text-zinc-400">{v}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </motion.div>
    </section>
  );
}

/* ──────────────── FEATURES LIST ──────────────── */

function FeaturesSection() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <section id="features" ref={ref} className="px-5 py-24 sm:py-28">
      <div className="mx-auto max-w-5xl">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
          className="mb-10 text-center"
        >
          <h2 className="text-[2.5rem] font-bold leading-[1.08] tracking-[-0.045em] text-zinc-900 sm:text-[3.2rem]">
            Built for <span className="text-emerald-600">simplicity</span>
          </h2>
          <div className="mt-5 flex flex-wrap items-center justify-center gap-2">
            {["Efficiency", "Streamline", "Automation"].map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-[11px] font-medium text-emerald-700"
              >
                ● {tag}
              </span>
            ))}
          </div>
        </motion.div>

        <div className="border-t border-zinc-200">
          {capabilities.map((cap, i) => (
            <motion.div
              key={cap.title}
              initial={{ opacity: 0, y: 10 }}
              animate={inView ? { opacity: 1, y: 0 } : {}}
              transition={{ duration: 0.35, delay: i * 0.08 }}
              className={`group flex flex-col gap-3 border-b border-zinc-200 py-5 transition-colors sm:flex-row sm:items-center sm:gap-6 ${
                cap.highlighted
                  ? "my-2 -mx-5 rounded-2xl border-transparent bg-zinc-900 px-5 text-white sm:-mx-8 sm:px-8"
                  : ""
              }`}
            >
              <div
                className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full ${
                  cap.highlighted
                    ? "bg-white/20 text-white"
                    : "bg-emerald-50 text-emerald-600"
                }`}
              >
                <Check size={12} strokeWidth={3} />
              </div>
              <p
                className={`flex-shrink-0 text-sm font-semibold sm:w-52 ${
                  cap.highlighted ? "text-white" : "text-zinc-900"
                }`}
              >
                {cap.title}
              </p>
              <p
                className={`flex-shrink-0 text-xs sm:w-32 ${
                  cap.highlighted ? "text-zinc-400" : "text-zinc-400"
                }`}
              >
                {cap.sub}
              </p>
              <p
                className={`flex-1 text-[13px] leading-5 ${
                  cap.highlighted ? "text-zinc-300" : "text-zinc-500"
                }`}
              >
                {cap.description}
              </p>
              <ChevronRight
                size={16}
                className={`flex-shrink-0 transition-transform group-hover:translate-x-0.5 ${
                  cap.highlighted ? "text-white" : "text-zinc-300"
                }`}
              />
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ──────────────── ABOUT SECTION ──────────────── */

function AboutSection() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <section id="about" ref={ref} className="px-5 py-20 sm:py-24">
      <div className="mx-auto max-w-5xl">
        {/* Section header */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.5 }}
          className="mb-14 text-center"
        >
          <div className="mb-4 flex items-center justify-center gap-3">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-emerald-500" />
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-zinc-400">
              About sxpense
            </p>
          </div>
          <h2 className="mx-auto max-w-xl text-[2.2rem] font-bold leading-[1.1] tracking-[-0.04em] text-zinc-900 sm:text-[2.8rem] lg:text-[3.2rem]">
            Individual <span className="text-zinc-300">&</span> group
            <br />
            expense tracking.
          </h2>
          <p className="mx-auto mt-5 max-w-md text-[14px] leading-7 text-zinc-500">
            sxpense is built for people who share expenses — roommates, friends on trips,
            couples, or families. Track your own spending and settle group balances, all in one place.
          </p>
        </motion.div>

        {/* Two cards: Personal + Group */}
        <div className="grid gap-5 md:grid-cols-2">
          {/* Personal tracking card */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.15 }}
            className="rounded-2xl bg-white p-7 sm:p-8"
          >
            <div className="mb-5 flex h-10 w-10 items-center justify-center rounded-xl bg-zinc-100">
              <CreditCard size={18} className="text-zinc-600" />
            </div>
            <h3 className="text-lg font-bold tracking-[-0.02em] text-zinc-900">
              Personal expenses
            </h3>
            <p className="mt-2 text-[13px] leading-6 text-zinc-500">
              Track every rupee. Categorize spending — rent, food, travel, entertainment — and see
              monthly reports with visual breakdowns.
            </p>

            {/* Mini preview */}
            <div className="mt-6 rounded-xl border border-zinc-100 bg-zinc-50 p-4">
              <div className="flex items-center justify-between mb-3">
                <span className="text-[10px] font-semibold uppercase tracking-wider text-zinc-400">This month</span>
                <span className="text-sm font-bold text-zinc-800">₹8,697</span>
              </div>
              <div className="space-y-2">
                {[
                  { cat: "Rent & Housing", pct: 77, color: "bg-emerald-500" },
                  { cat: "Travel", pct: 11, color: "bg-emerald-400" },
                  { cat: "Entertainment", pct: 6, color: "bg-emerald-300" },
                  { cat: "Food & Dining", pct: 6, color: "bg-emerald-200" },
                ].map((item) => (
                  <div key={item.cat} className="flex items-center gap-3">
                    <span className="w-20 text-[10px] text-zinc-400 truncate">{item.cat}</span>
                    <div className="flex-1 h-1.5 rounded-full bg-zinc-200 overflow-hidden">
                      <motion.div
                        className={`h-full rounded-full ${item.color}`}
                        initial={{ width: 0 }}
                        animate={inView ? { width: `${item.pct}%` } : {}}
                        transition={{ duration: 0.5, delay: 0.4 }}
                      />
                    </div>
                    <span className="text-[10px] font-medium text-zinc-500">{item.pct}%</span>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Group tracking card */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={inView ? { opacity: 1, y: 0 } : {}}
            transition={{ duration: 0.5, delay: 0.25 }}
            className="rounded-2xl bg-zinc-900 p-7 sm:p-8 text-white"
          >
            <div className="mb-5 flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
              <Users size={18} className="text-emerald-400" />
            </div>
            <h3 className="text-lg font-bold tracking-[-0.02em]">
              Group expense tracker
            </h3>
            <p className="mt-2 text-[13px] leading-6 text-zinc-400">
              Create groups for roommates, trips, couples, or family. Add shared expenses,
              split costs, and let sxpense calculate who owes what — fewer transfers, zero drama.
            </p>

            {/* Mini preview */}
            <div className="mt-6 rounded-xl bg-white/5 border border-white/10 p-4">
              <div className="flex items-center gap-3 mb-4">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-500/20">
                  <Users size={14} className="text-emerald-400" />
                </div>
                <div>
                  <p className="text-[12px] font-semibold">buddy</p>
                  <p className="text-[10px] text-zinc-500">Friends · 3 members</p>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { label: "Total Spend", value: "₹850" },
                  { label: "Expenses", value: "2" },
                  { label: "Members", value: "3" },
                ].map((s) => (
                  <div key={s.label} className="rounded-lg bg-white/5 border border-white/10 p-2.5 text-center">
                    <p className="text-[9px] text-zinc-500">{s.label}</p>
                    <p className="text-[13px] font-bold text-white">{s.value}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Group types */}
            <div className="mt-5 flex flex-wrap gap-2">
              {["Roommates", "Trip", "Couple", "Family", "Friends"].map((type) => (
                <span key={type} className="rounded-full bg-white/10 px-3 py-1 text-[10px] font-medium text-zinc-400">
                  {type}
                </span>
              ))}
            </div>
          </motion.div>
        </div>

        {/* Bottom features strip */}
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={inView ? { opacity: 1, y: 0 } : {}}
          transition={{ duration: 0.4, delay: 0.35 }}
          className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-4"
        >
          {[
            { icon: BarChart3, text: "Spending reports" },
            { icon: Zap, text: "Auto settlements" },
            { icon: Shield, text: "Private & secure" },
            { icon: Globe, text: "Works everywhere" },
          ].map((f) => (
            <div key={f.text} className="flex items-center gap-3 rounded-xl bg-white px-4 py-3">
              <f.icon size={14} className="text-emerald-500 shrink-0" />
              <span className="text-[12px] font-medium text-zinc-600">{f.text}</span>
            </div>
          ))}
        </motion.div>
      </div>
    </section>
  );
}

/* ──────────────── CTA ──────────────── */

function CTASection() {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });

  return (
    <section ref={ref} className="px-5 pb-4">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={inView ? { opacity: 1, y: 0 } : {}}
        transition={{ duration: 0.5 }}
        className="mx-auto max-w-5xl overflow-hidden rounded-[2rem] bg-zinc-900 px-8 py-20 text-center sm:px-12"
      >
        <BrandLogo
          showWordmark={false}
          markClassName="h-8 w-8 rounded-xl bg-white/10 border-white/20 mx-auto mb-6"
        />
        <h2 className="text-3xl font-bold leading-[1.08] tracking-[-0.04em] text-white sm:text-4xl lg:text-5xl">
          Start tracking,
          <br />
          <span className="text-emerald-400">settle smarter.</span>
        </h2>
        <Link
          href="/signup"
          className="mt-8 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-semibold text-zinc-900 transition-all hover:bg-zinc-100 active:scale-[0.97]"
        >
          Get Started
          <div className="flex h-5 w-5 items-center justify-center rounded-full bg-zinc-900 text-white">
            <ArrowRight size={10} />
          </div>
        </Link>
      </motion.div>
    </section>
  );
}

/* ──────────────── MAIN PAGE ──────────────── */

export function MarketingPage() {
  return (
    <main className="min-h-screen bg-[#f0f0f0]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <Navbar />
      <HeroSection />
      <HowItWorksSection />
      <StatsSection />
      <FeaturesSection />
      <AboutSection />
      <CTASection />
      <TapedFooter />
    </main>
  );
}
