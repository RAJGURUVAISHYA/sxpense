import { ContentPageShell } from "@/components/shared/content-page-shell";
import { createPageMetadata } from "@/lib/site";

export const metadata = createPageMetadata({
  title: "Terms",
  description:
    "Review the terms for using sxpense, including acceptable use, account responsibilities, and service limitations.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <ContentPageShell
      title="Terms of Use"
      description="Last updated March 13, 2026. These terms describe the basic conditions for accessing and using the sxpense web application."
    >
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-[-0.03em] text-zinc-950 dark:text-white">
          1. Acceptance
        </h2>
        <p>
          By accessing or using sxpense, you agree to these terms and to comply with all
          applicable laws and regulations.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-[-0.03em] text-zinc-950 dark:text-white">
          2. Accounts
        </h2>
        <p>
          You are responsible for maintaining the confidentiality of your account access
          and for the activity that occurs under your account.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-[-0.03em] text-zinc-950 dark:text-white">
          3. Acceptable use
        </h2>
        <ul className="list-disc space-y-2 pl-5">
          <li>Do not use the service for unlawful, harmful, or deceptive activity.</li>
          <li>Do not attempt to disrupt, reverse engineer, or abuse the platform.</li>
          <li>Do not upload or share content you do not have the right to use.</li>
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-[-0.03em] text-zinc-950 dark:text-white">
          4. Product availability
        </h2>
        <p>
          sxpense may change, improve, suspend, or remove features at any time. The
          service is provided on an as-available basis without guarantees of uninterrupted
          access.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-[-0.03em] text-zinc-950 dark:text-white">
          5. Limitation of liability
        </h2>
        <p>
          To the maximum extent permitted by law, sxpense and its operators are not liable
          for indirect, incidental, special, or consequential damages resulting from use
          of the service.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-[-0.03em] text-zinc-950 dark:text-white">
          6. Changes to the terms
        </h2>
        <p>
          These terms may be updated when the product, legal requirements, or operating
          model changes. Continued use after updates means you accept the revised terms.
        </p>
      </section>
    </ContentPageShell>
  );
}
