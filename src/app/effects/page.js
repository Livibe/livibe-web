import { JsonLd, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import EffectsClient from "@/components/EffectsClient";

export const metadata = pageMetadata({
  title: "Effects – Synchronized LED Concert Lighting Effects",
  description:
    "Six signature LED wristband effects for live shows: colouring, waving, symbols, grouping and fading, plus interactive modes coming soon. Programmed on the Livibe Console and cued live.",
  path: "/effects",
  keywords: [
    "concert lighting effects",
    "synchronized LED effects",
    "LED wristband effects",
    "crowd wave lighting",
    "interactive crowd lighting",
    "concert LED patterns",
    "live show lighting effects",
  ],
});

const breadcrumbs = breadcrumbJsonLd([{ name: "Effects", path: "/effects" }]);

export default function EffectsPage() {
  return (
    <>
      <JsonLd data={breadcrumbs} />
      <EffectsClient />
    </>
  );
}
