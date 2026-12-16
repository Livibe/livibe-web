import AboutClient from "@/components/AboutClient";
import { JsonLd, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  locale: "th",
  path: "/about",
  title: "เกี่ยวกับเรา – เทคโนโลยีอีเวนต์แบบ Immersive",
  description:
    "รู้จักทีม Livibe ในประเทศไทย ผู้ออกแบบระบบริสแบนด์ LED ฮาร์ดแวร์ส่งสัญญาณอินฟราเรด และระบบไฟโต้ตอบกับผู้ชม สำหรับอีเวนต์แบบ Immersive",
  keywords: [
    "Livibe",
    "บริษัทริสแบนด์ LED",
    "เทคโนโลยีอีเวนต์",
    "สตาร์ทอัพคอนเสิร์ต",
    "อีเวนต์ Immersive ประเทศไทย",
  ],
});

const breadcrumbs = breadcrumbJsonLd([{ name: "เกี่ยวกับเรา", path: "/about" }], "th");

export default function ThaiAboutPage() {
  return (
    <>
      <JsonLd data={breadcrumbs} />
      <AboutClient />
    </>
  );
}
