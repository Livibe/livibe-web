import { JsonLd, breadcrumbJsonLd, pageMetadata } from "@/lib/seo";
import ProjectsClient from "@/components/ProjectsClient";

export const metadata = pageMetadata({
  title: "Projects – Live Events & Concert Lighting Showcase",
  description:
    "See Livibe LED wristbands live: concerts, TEDx stages, mini concerts, live houses and brand events in Thailand.",
  path: "/projects",
  keywords: [
    "LED wristband events",
    "concert lighting projects",
    "live event portfolio Thailand",
    "TEDx lighting",
    "concert wristband showcase",
    "immersive event portfolio",
  ],
});

const breadcrumbs = breadcrumbJsonLd([{ name: "Projects", path: "/projects" }]);

export default function ProjectsPage() {
  return (
    <>
      <JsonLd data={breadcrumbs} />
      <ProjectsClient />
    </>
  );
}
