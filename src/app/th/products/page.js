import ProductsClient from "@/components/ProductsClient";
import { JsonLd, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  locale: "th",
  path: "/products",
  title: "สินค้า – ริสแบนด์ LED, ตัวส่งสัญญาณ IR และ Console",
  description:
    "ริสแบนด์ LED แบบ 2 และ 8 LED, LED Stick, LED Venue, IR Moving Head, IR Washer และ Livibe Console ที่รองรับ GrandMA ระบบไฟสำหรับผู้ชมที่ซิงก์กันครบวงจร",
  keywords: [
    "ริสแบนด์ LED",
    "ริสแบนด์ 8 LED",
    "แท่งไฟ LED คอนเสิร์ต",
    "ตัวส่งสัญญาณอินฟราเรด",
    "มูฟวิ่งเฮด อินฟราเรด",
    "เช่าริสแบนด์ LED",
    "ระบบไฟผู้ชม",
  ],
});

const breadcrumbs = breadcrumbJsonLd([{ name: "สินค้า", path: "/products" }], "th");

export default function ThaiProductsPage() {
  return (
    <>
      <JsonLd data={breadcrumbs} />
      <ProductsClient />
    </>
  );
}
