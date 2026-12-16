import HomeClient from "@/components/HomeClient";
import { faqJsonLd } from "@/data/faq";
import { JsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  title: "Livibe – LED Wristbands & Immersive Concert Lighting",
  description:
    "Livibe creates synchronized LED wristband systems and infrared crowd lighting for concerts, festivals and brand events in Thailand.",
  path: "/",
  keywords: [
    "LED wristband",
    "LED wristband concert",
    "LED wristband rental",
    "concert wristband",
    "light up wristband",
    "immersive live event",
    "crowd lighting",
    "infrared wristband",
    "synchronized LED",
    "concert lighting Thailand",
  ],
});

export default function Home() {
  return (
    <>
      <JsonLd data={faqJsonLd("en")} />
      <HomeClient />
    </>
  );
}
