import { MarketingPage } from "@/components/shared/marketing-page";
import { createPageMetadata } from "@/lib/site";

export const metadata = createPageMetadata({
  path: "/",
});

export default function RootPage() {
  return <MarketingPage />;
}
