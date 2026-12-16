export const dynamic = "force-static";

const BASE = "https://www.livibe.co";

const PAGES = [
  { path: "/", changeFrequency: "weekly", priority: 1.0 },
  { path: "/products", changeFrequency: "monthly", priority: 0.9 },
  { path: "/products/vibe-detection", changeFrequency: "monthly", priority: 0.8 },
  { path: "/effects", changeFrequency: "monthly", priority: 0.8 },
  { path: "/projects", changeFrequency: "weekly", priority: 0.8 },
  { path: "/about", changeFrequency: "monthly", priority: 0.6 },
];

const url = (path, locale) => {
  const p = locale === "th" ? (path === "/" ? "/th" : `/th${path}`) : path;
  return p === "/" ? BASE : `${BASE}${p}`;
};

// Every page in English (default) and Thai, each listing both languages.
export default function sitemap() {
  const lastModified = new Date();
  return ["en", "th"].flatMap((locale) =>
    PAGES.map(({ path, changeFrequency, priority }) => ({
      url: url(path, locale),
      lastModified,
      changeFrequency,
      priority: locale === "en" ? priority : Math.max(priority - 0.1, 0.5),
      alternates: { languages: { en: url(path, "en"), th: url(path, "th") } },
    })),
  );
}
