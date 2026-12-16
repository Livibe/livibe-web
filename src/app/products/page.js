import { JsonLd, SITE_URL, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import ProductsClient from "@/components/ProductsClient";

export const metadata = pageMetadata({
  title: "Products – LED Wristbands, IR Transmitters & Console",
  description:
    "Livibe LED wristbands (2 & 8 LED), LED Stick, LED Venue, infrared moving heads and washers, and the GrandMA-compatible Livibe Console. One synchronized crowd lighting system.",
  path: "/products",
  keywords: [
    "LED wristband",
    "LED wristband 8 LED",
    "LED stick concert",
    "LED venue lighting",
    "infrared moving head",
    "infrared transmitter",
    "crowd lighting console",
    "GrandMA compatible",
    "concert wristband rental",
    "synchronized LED wristband",
  ],
});

const img = (path) => `${SITE_URL}${encodeURI(path)}`;
const brand = { "@type": "Brand", name: "Livibe" };

const PRODUCTS = [
  {
    name: "Livibe LED Wristband 2 LED",
    description:
      "Synchronized LED wristband with 2 LEDs for concerts and live events. Turns the audience into part of the show.",
    image: img("/products/Wristband LED 2 LED.png"),
  },
  {
    name: "Livibe LED Wristband 8 LED",
    description:
      "Ultra-bright LED wristband with 8 LEDs for maximum crowd impact at concerts and immersive live events.",
    image: img("/products/Wristband LED 8 LED.png"),
  },
  {
    name: "Livibe LED Stick",
    description:
      "Handheld LED stick with high-visibility synchronized light effects for concerts and interactive choreographies.",
    image: img("/products/LED Stick.png"),
  },
  {
    name: "Livibe LED Venue",
    description:
      "Venue-wide lighting, haptic and interactive systems that synchronize house lights with audience wearables.",
    image: img("/products/Venue.png"),
  },
  {
    name: "Livibe Moving Head",
    description:
      "Professional infrared moving head with precise, location-targeted control for waving and symbol effects. DMX compatible.",
    image: img("/products/Movinghead.png"),
  },
  {
    name: "Livibe Washer",
    description:
      "High-intensity infrared washer for wide-area signal broadcast across the entire venue. DMX compatible.",
    image: img("/products/Broadcaster.png"),
  },
  {
    name: "Livibe Console",
    description:
      "Effect design and real-time control software for crowd lighting, with a built-in simulator. Compatible with GrandMA.",
    image: img("/products/Simulator_1.png"),
  },
];

const productListJsonLd = {
  "@context": "https://schema.org",
  "@type": "ItemList",
  name: "Livibe crowd lighting products",
  itemListElement: PRODUCTS.map((p, i) => ({
    "@type": "ListItem",
    position: i + 1,
    item: { "@type": "Product", brand, url: `${SITE_URL}/products`, ...p },
  })),
};

const breadcrumbs = breadcrumbJsonLd([{ name: "Products", path: "/products" }]);

export default function ProductsPage() {
  return (
    <>
      <JsonLd data={breadcrumbs} />
      <JsonLd data={productListJsonLd} />
      <ProductsClient />
    </>
  );
}
