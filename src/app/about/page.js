import { JsonLd, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import AboutClient from "@/components/AboutClient";

export const metadata = pageMetadata({
  title: "About Us – Immersive Live Event Technology",
  description:
    "Meet the Thailand-based team behind Livibe. We design LED wristband systems, infrared signal hardware and interactive crowd lighting for immersive live events.",
  path: "/about",
  keywords: [
    "Livibe team",
    "immersive event technology company",
    "LED wristband company Thailand",
    "live event technology Thailand",
    "concert technology startup",
    "infrared wristband technology",
  ],
});

const breadcrumbs = breadcrumbJsonLd([{ name: "About", path: "/about" }]);

export default function AboutPage() {
  return (
    <>
      <JsonLd data={breadcrumbs} />
      <AboutClient />
    </>
  );
}
