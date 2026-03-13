import { ContentPageShell } from "@/components/shared/content-page-shell";
import { createPageMetadata } from "@/lib/site";

export const metadata = createPageMetadata({
  title: "Privacy Policy",
  description:
    "Read the privacy policy for sxpense, including what data may be collected, how it is used, and what controls users have.",
  path: "/privacy-policy",
});

export default function PrivacyPolicyPage() {
  return (
    <ContentPageShell
      title="Privacy Policy"
      description="Last updated March 13, 2026. This page explains how sxpense handles account information, expense data, and website usage."
    >
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-[-0.03em] text-zinc-950 dark:text-white">
          1. Information we process
        </h2>
        <p>sxpense may process the following categories of information:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>Account details such as name, email address, and authentication state.</li>
          <li>Expense, group, settlement, and profile data that users add to the app.</li>
          <li>Basic technical information needed to operate, secure, and improve the service.</li>
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-[-0.03em] text-zinc-950 dark:text-white">
          2. How information is used
        </h2>
        <p>Information is used to provide and maintain the product, including to:</p>
        <ul className="list-disc space-y-2 pl-5">
          <li>Create and secure user accounts.</li>
          <li>Store expense records and group balances.</li>
          <li>Enable reporting, settlement calculations, and support flows.</li>
          <li>Protect against misuse, fraud, and service abuse.</li>
        </ul>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-[-0.03em] text-zinc-950 dark:text-white">
          3. Sharing and disclosure
        </h2>
        <p>
          sxpense does not sell personal information. Data may be shared only when needed
          to operate the service, comply with law, protect the platform, or deliver
          infrastructure used by the app.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-[-0.03em] text-zinc-950 dark:text-white">
          4. Data retention
        </h2>
        <p>
          Data is retained for as long as it is reasonably necessary to operate the
          product, maintain security, resolve disputes, and satisfy legal obligations.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-[-0.03em] text-zinc-950 dark:text-white">
          5. User choices
        </h2>
        <p>
          Users can update profile details inside the app and may request deletion or
          export workflows through the team operating their deployment where available.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-[-0.03em] text-zinc-950 dark:text-white">
          6. Policy updates
        </h2>
        <p>
          This policy may change from time to time as the product evolves. Material
          updates should be reflected on this page with a new effective date.
        </p>
      </section>
    </ContentPageShell>
  );
}
