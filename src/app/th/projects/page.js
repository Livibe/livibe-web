import ProjectsClient from "@/components/ProjectsClient";
import { JsonLd, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";

export const metadata = pageMetadata({
  locale: "th",
  path: "/projects",
  title: "ผลงาน – คอนเสิร์ตและอีเวนต์ที่ใช้ริสแบนด์ LED",
  description:
    "ผลงานของ Livibe: คอนเสิร์ต เวที TEDx มินิคอนเสิร์ต ไลฟ์เฮาส์ และอีเวนต์แบรนด์ ที่ใช้ริสแบนด์ LED ในประเทศไทย",
  keywords: [
    "ผลงานริสแบนด์ LED",
    "ไฟคอนเสิร์ต ผลงาน",
    "อีเวนต์ ประเทศไทย",
    "ไฟงาน TEDx",
    "มินิคอนเสิร์ต",
  ],
});

const breadcrumbs = breadcrumbJsonLd([{ name: "ผลงาน", path: "/projects" }], "th");

export default function ThaiProjectsPage() {
  return (
    <>
      <JsonLd data={breadcrumbs} />
      <ProjectsClient />
    </>
  );
}
