import { JsonLd, SITE_URL, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import VibeDetectionClient from "@/components/VibeDetectionClient";

export const metadata = pageMetadata({
  title: "Vibe Detection Wristband – Concert Activity Tracking",
  description:
    "A sensor-enabled wristband that tracks audience motion and heart rate for a real-time Vibe Score, post-concert insights and shareable fan recaps.",
  path: "/products/vibe-detection",
  keywords: [
    "vibe detection wristband",
    "concert activity tracker",
    "fan engagement wristband",
    "audience heart rate tracking",
    "concert analytics",
    "smart concert wristband",
  ],
});

const breadcrumbs = breadcrumbJsonLd([
  { name: "Products", path: "/products" },
  { name: "Vibe Detection", path: "/products/vibe-detection" },
]);

const productJsonLd = {
  "@context": "https://schema.org",
  "@type": "Product",
  name: "Livibe Vibe Detection Wristband",
  description:
    "Sensor-enabled wristband that tracks motion and physiological signals to power real-time fan engagement and concert insights.",
  brand: { "@type": "Brand", name: "Livibe" },
  category: "Wearable event technology",
  image: `${SITE_URL}/products/Vibe-Detection-FrontBack.png`,
  url: `${SITE_URL}/products/vibe-detection`,
};

export default function VibeDetectionPage() {
  return (
    <>
      <JsonLd data={breadcrumbs} />
      <JsonLd data={productJsonLd} />
      <VibeDetectionClient />
    </>
  );
}
