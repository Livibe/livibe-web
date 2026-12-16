import EffectsClient from "@/components/EffectsClient";
import { JsonLd, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  locale: "th",
  path: "/effects",
  title: "เอฟเฟกต์ – เอฟเฟกต์ไฟ LED สำหรับคอนเสิร์ต",
  description:
    "7 เอฟเฟกต์ไฟ LED บนริสแบนด์ผู้ชม: เปลี่ยนสี คลื่นแสง สัญลักษณ์ แบ่งกลุ่ม เฟดแสง และสุ่มกะพริบ พร้อมโหมดโต้ตอบที่กำลังจะมา ตั้งโปรแกรมบน Livibe Console และยิงคิวสดระหว่างโชว์",
  keywords: [
    "เอฟเฟกต์ไฟคอนเสิร์ต",
    "เอฟเฟกต์ริสแบนด์ LED",
    "คลื่นแสงผู้ชม",
    "ไฟ LED ซิงก์",
    "ไฟโต้ตอบผู้ชม",
  ],
});

const breadcrumbs = breadcrumbJsonLd([{ name: "เอฟเฟกต์", path: "/effects" }], "th");

export default function ThaiEffectsPage() {
  return (
    <>
      <JsonLd data={breadcrumbs} />
      <EffectsClient />
    </>
  );
}
