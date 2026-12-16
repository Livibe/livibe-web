"use client";

// Locale helpers. English lives at "/", Thai under "/th". The locale is read
// from the URL so it is correct during static prerender and in the browser.

import { usePathname } from "next/navigation";

export const DEFAULT_LOCALE = "en";

// Static hosts may serve "/th/about.html" or "/th/about/"; compare the bare route.
export function normalizePath(pathname) {
  return (pathname || "/")
    .replace(/\.html$/, "")
    .replace(/(^|\/)index$/, "$1")
    .replace(/(.)\/$/, "$1");
}

export function localeFromPath(pathname) {
  const p = normalizePath(pathname);
  return p === "/th" || p.startsWith("/th/") ? "th" : "en";
}

// Route without the locale prefix: "/th/products" -> "/products".
export function stripLocale(pathname) {
  const p = normalizePath(pathname);
  if (p === "/th") return "/";
  return p.startsWith("/th/") ? p.slice(3) : p;
}

// Prefix an internal link with the locale. Hash-only and external links pass through.
export function localizeHref(href, locale) {
  if (locale !== "th" || typeof href !== "string" || !href.startsWith("/") || href.startsWith("//")) {
    return href;
  }
  if (href === "/") return "/th";
  if (href.startsWith("/#")) return `/th${href.slice(1)}`;
  return `/th${href}`;
}

export function useLocale() {
  return localeFromPath(usePathname());
}

// Pick the copy for the current locale from { en: ..., th: ... }.
export function useCopy(copy) {
  const locale = useLocale();
  return copy[locale] ?? copy[DEFAULT_LOCALE];
}

export function useHref() {
  const locale = useLocale();
  return (href) => localizeHref(href, locale);
}
