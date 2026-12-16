import HomeClient from "@/components/HomeClient";
import { faqJsonLd } from "@/data/faq";
import { JsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  locale: "th",
  path: "/",
  title: "Livibe – ริสแบนด์ LED และระบบไฟคอนเสิร์ตแบบ Immersive",
  description:
    "Livibe ผู้พัฒนาริสแบนด์ LED และระบบไฟสำหรับผู้ชมด้วยสัญญาณอินฟราเรด สำหรับคอนเสิร์ต เทศกาลดนตรี และอีเวนต์ของแบรนด์ในประเทศไทย พร้อมบริการเช่าริสแบนด์ LED",
  keywords: [
    "ริสแบนด์ LED",
    "ริสแบนด์ไฟ LED",
    "สายรัดข้อมือ LED",
    "ริสแบนด์คอนเสิร์ต",
    "เช่าริสแบนด์ LED",
    "ไฟคอนเสิร์ต",
    "ระบบไฟอีเวนต์",
    "อีเวนต์ Immersive",
    "LED wristband Thailand",
  ],
});

export default function ThaiHome() {
  return (
    <>
      <JsonLd data={faqJsonLd("th")} />
      <HomeClient />
    </>
  );
}
