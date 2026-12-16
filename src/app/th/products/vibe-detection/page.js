import VibeDetectionClient from "@/components/VibeDetectionClient";
import { JsonLd, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  locale: "th",
  path: "/products/vibe-detection",
  title: "ริสแบนด์ Vibe Detection – ติดตามกิจกรรมคอนเสิร์ต",
  description:
    "ริสแบนด์เซนเซอร์ที่ตรวจจับการเคลื่อนไหวและอัตราการเต้นหัวใจของผู้ชม สร้าง Vibe Score แบบเรียลไทม์ ข้อมูลเชิงลึกหลังคอนเสิร์ต และสรุปกิจกรรมที่แชร์ลงโซเชียลได้",
  keywords: [
    "ริสแบนด์ Vibe Detection",
    "ริสแบนด์อัจฉริยะ คอนเสิร์ต",
    "วัดการมีส่วนร่วมของผู้ชม",
    "ข้อมูลแฟนคลับ คอนเสิร์ต",
    "แอปคอนเสิร์ต",
  ],
});

const breadcrumbs = breadcrumbJsonLd(
  [
    { name: "สินค้า", path: "/products" },
    { name: "Vibe Detection", path: "/products/vibe-detection" },
  ],
  "th",
);

export default function ThaiVibeDetectionPage() {
  return (
    <>
      <JsonLd data={breadcrumbs} />
      <VibeDetectionClient />
    </>
  );
}
