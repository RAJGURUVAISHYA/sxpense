import Link from "next/link";
import { ContentPageShell } from "@/components/shared/content-page-shell";
import { createPageMetadata, siteConfig } from "@/lib/site";

export const metadata = createPageMetadata({
  title: "Support",
  description:
    "Support information for sxpense, including account guidance, security help, and deployment contact direction.",
  path: "/support",
});

export default function SupportPage() {
  return (
    <ContentPageShell
      title="Support"
      description="Need help with sxpense? This page covers where to look first and how to route product, account, and deployment questions."
    >
      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-[-0.03em] text-zinc-950 dark:text-white">
          Account and product help
        </h2>
        <p>
          For account verification, sign-in, password recovery, or data questions, start
          with the relevant flow inside the app. Most common tasks can be completed from
          the authentication screens and account settings area.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-[-0.03em] text-zinc-950 dark:text-white">
          Deployment-specific support
        </h2>
        <p>
          If you are using a self-managed or client-managed deployment, operational
          support should come from the team that configured your instance, hosting, and
          Appwrite environment.
        </p>
      </section>

      <section className="space-y-4">
        <h2 className="text-2xl font-semibold tracking-[-0.03em] text-zinc-950 dark:text-white">
          Design and development credits
        </h2>
        <p>
          The current experience is developed with love by{" "}
          <a
            href={siteConfig.developerUrl}
            target="_blank"
            rel="noreferrer"
            className="font-medium text-emerald-600 underline underline-offset-4 dark:text-emerald-400"
          >
            ipixl
          </a>
          .
        </p>
        <p>
          You can learn more about the studio at{" "}
          <Link
            href={siteConfig.developerUrl}
            className="font-medium text-zinc-950 underline underline-offset-4 dark:text-white"
          >
            ipixl.in
          </Link>
          .
        </p>
      </section>
    </ContentPageShell>
  );
}
