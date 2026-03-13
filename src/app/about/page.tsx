import { ContentPageShell } from "@/components/shared/content-page-shell";
import { createPageMetadata } from "@/lib/site";

export const metadata = createPageMetadata({
  title: "About",
  description:
    "Learn what sxpense is built for and how it helps couples, teams, families, and friends manage shared spending with less friction.",
  path: "/about",
});

export default function AboutPage() {
  return (
    <ContentPageShell
      title="About sxpense"
      description="sxpense is a focused expense-tracking web app for people who want calmer personal budgeting and cleaner group settlements."
    >
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-[-0.03em] text-zinc-950 dark:text-white">
          Why it exists
        </h2>
        <p>
          sxpense is built around a simple idea: money coordination should feel clear,
          quiet, and fair. Whether you are tracking solo spending or splitting a weekend
          trip, the product is designed to remove confusion instead of adding more screens.
        </p>
        <p>
          The experience is intentionally minimal. You can add expenses quickly, keep
          personal records private, and understand shared balances without digging through
          noisy spreadsheets or long chat threads.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-[-0.03em] text-zinc-950 dark:text-white">
          Who it serves
        </h2>
        <p>sxpense works well for:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>Individuals who want cleaner monthly spending visibility.</li>
          <li>Couples and families managing recurring shared costs.</li>
          <li>Roommates splitting rent, groceries, and utilities.</li>
          <li>Travel groups tracking who paid and how to settle afterward.</li>
          <li>Friends coordinating dinners, events, and small shared plans.</li>
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-[-0.03em] text-zinc-950 dark:text-white">
          Built with care
        </h2>
        <p>
          The app is designed for speed, privacy-aware permissions, and a clean interface
          that stays readable on both desktop and mobile devices.
        </p>
      </section>
    </ContentPageShell>
  );
}
