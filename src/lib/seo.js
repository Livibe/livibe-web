// Shared SEO helpers. Next.js replaces (not merges) nested metadata objects
// such as openGraph, so every page builds its full metadata from here.

export const SITE_URL = "https://www.livibe.co";
export const SITE_NAME = "Livibe";
export const OG_IMAGE = {
  url: "/logo/og-image.jpg",
  width: 1200,
  height: 630,
  alt: "Livibe – LED wristband concert experience",
};

// `path` is always the English route ("/", "/products"...). Thai pages live
// under "/th" and point at each other through hreflang alternates.
export function localePath(path, locale) {
  if (locale !== "th") return path;
  return path === "/" ? "/th" : `/th${path}`;
}

export function pageMetadata({ title, description, path = "/", keywords, image = OG_IMAGE, locale = "en" }) {
  const own = localePath(path, locale);
  const url = own === "/" ? SITE_URL : `${SITE_URL}${own}`;
  const isHome = path === "/";
  const fullTitle = isHome ? title : `${title} | ${SITE_NAME}`;
  return {
    title: isHome ? { absolute: title } : title,
    description,
    keywords,
    alternates: {
      canonical: own,
      languages: {
        en: path,
        th: localePath(path, "th"),
        "x-default": path,
      },
    },
    openGraph: {
      type: "website",
      locale: locale === "th" ? "th_TH" : "en_US",
      alternateLocale: locale === "th" ? ["en_US"] : ["th_TH"],
      siteName: SITE_NAME,
      url,
      title: fullTitle,
      description,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title: fullTitle,
      description,
      images: [image.url],
    },
  };
}

export function breadcrumbJsonLd(items, locale = "en") {
  const home = locale === "th" ? "หน้าแรก" : "Home";
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [{ name: home, path: "/" }, ...items].map((item, i) => {
      const own = localePath(item.path, locale);
      return {
        "@type": "ListItem",
        position: i + 1,
        name: item.name,
        item: own === "/" ? SITE_URL : `${SITE_URL}${own}`,
      };
    }),
  };
}

export function JsonLd({ data }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data) }}
    />
  );
}
