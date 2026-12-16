"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useRef, useState } from "react";
import {
  AnimatePresence,
  motion,
  useMotionValueEvent,
  useScroll,
} from "framer-motion";
import ContactModal from "@/components/ContactModal";
import { localizeHref, stripLocale, useCopy, useLocale } from "@/i18n";

const COPY = {
  en: {
    nav: {
      "/products": "Products",
      "/effects": "Effects",
      "/projects": "Projects",
      "/about": "About",
    },
    menu: [
      { title: "LED Devices", text: "Wristband 2/8 LEDs, Stick, Venue" },
      { title: "Signal & Control", text: "Moving Head, Washer, Console" },
      { title: "Vibe Detection", text: "Audience vibe & motion insights" },
    ],
    contact: "Contact us",
    isNew: "New",
    toggle: "Toggle menu",
    home: "Livibe home",
  },
  th: {
    nav: {
      "/products": "สินค้า",
      "/effects": "เอฟเฟกต์",
      "/projects": "ผลงาน",
      "/about": "เกี่ยวกับเรา",
    },
    menu: [
      {
        title: "อุปกรณ์ LED",
        text: "ริสแบนด์ 2 และ 8 LED, LED Stick และ LED Venue",
      },
      {
        title: "ระบบสัญญาณและการควบคุม",
        text: "Moving Head, Washer และ Console",
      },
      {
        title: "Vibe Detection",
        text: "วิเคราะห์การมีส่วนร่วมและการเคลื่อนไหวของผู้ชม",
      },
    ],
    contact: "ติดต่อเรา",
    isNew: "ใหม่",
    toggle: "เปิดหรือปิดเมนู",
    home: "หน้าแรก Livibe",
  },
};

const NAV = ["/products", "/effects", "/projects", "/about"];

const PRODUCT_MENU = [
  { href: "/products#led-devices", color: "#46C7DE" },
  { href: "/products#signal", color: "#776AFF" },
  { href: "/products/vibe-detection", color: "#CE56CF", isNew: true },
];

// Global top navigation: hides on scroll down, turns solid once scrolled.
export default function Header() {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const [productOpen, setProductOpen] = useState(false);
  const [hidden, setHidden] = useState(false);
  const [solid, setSolid] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const { scrollY } = useScroll();
  const anchorY = useRef(0);
  const lastDir = useRef("down");

  useMotionValueEvent(scrollY, "change", (y) => {
    const prev = scrollY.getPrevious() || 0;
    const dir = y > prev ? "down" : "up";
    if (dir !== lastDir.current) {
      lastDir.current = dir;
      anchorY.current = y;
    }
    setSolid(y > 24);
    if (dir === "down" && y > 150 && !menuOpen) setHidden(true);
    else if (dir === "up" && (anchorY.current - y > 80 || y < 150))
      setHidden(false);
  });

  const locale = useLocale();
  const t = useCopy(COPY);
  const to = (href) => localizeHref(href, locale);
  const route = stripLocale(pathname);
  const isActive = (href) => route === href || route.startsWith(`${href}/`);
  // Same page in the other language.
  const altHref = (target) => localizeHref(route, target);

  return (
    <>
      <motion.header
        animate={{ y: hidden ? "-100%" : 0 }}
        transition={{ duration: 0.35, ease: "easeInOut" }}
        className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${
          solid || menuOpen
            ? "border-white/10 bg-black/75 backdrop-blur-md"
            : "border-transparent bg-transparent"
        }`}
      >
        <nav className="mx-auto flex h-16 max-w-7xl items-center gap-10 px-6">
          <Link
            href={to("/")}
            className="relative h-6 w-24 shrink-0 sm:h-7 sm:w-28"
            aria-label={t.home}
          >
            <Image fill src="/logo/livibe-logo.svg" alt="Livibe" priority />
          </Link>

          <div className="hidden items-center gap-8 md:flex">
            {NAV.map((href) =>
              href === "/products" ? (
                <div
                  key={href}
                  className="relative"
                  onMouseEnter={() => setProductOpen(true)}
                  onMouseLeave={() => setProductOpen(false)}
                >
                  <NavLink href={to(href)} active={isActive(href)}>
                    {t.nav[href]}
                    <span className="ml-1 text-white/40">▾</span>
                  </NavLink>
                  <AnimatePresence>
                    {productOpen && (
                      <motion.div
                        initial={{ opacity: 0, y: -6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        transition={{ duration: 0.18 }}
                        className="absolute top-full -left-4 w-72 pt-4"
                      >
                        <div className="border border-white/10 bg-black/95 p-2 backdrop-blur-md">
                          {PRODUCT_MENU.map((p, i) => (
                            <Link
                              key={p.href}
                              href={to(p.href)}
                              onClick={() => setProductOpen(false)}
                              className="flex items-start gap-3 px-3 py-3 transition-colors hover:bg-white/5"
                            >
                              <span
                                className="mt-1.5 size-1.5 shrink-0 rotate-45"
                                style={{
                                  backgroundColor: p.color,
                                  boxShadow: `0 0 8px ${p.color}`,
                                }}
                              />
                              <span>
                                <span className="flex items-center gap-2 text-sm text-white">
                                  {t.menu[i].title}
                                  {p.isNew && (
                                    <span className="border border-white/20 px-1.5 py-px font-mono text-[9px] tracking-widest text-white/70 uppercase">
                                      {t.isNew}
                                    </span>
                                  )}
                                </span>
                                <span className="mt-0.5 block text-xs text-white/50">
                                  {t.menu[i].text}
                                </span>
                              </span>
                            </Link>
                          ))}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              ) : (
                <NavLink key={href} href={to(href)} active={isActive(href)}>
                  {t.nav[href]}
                </NavLink>
              ),
            )}
          </div>

          <div className="ml-auto hidden items-center gap-6 md:flex">
            {SHOW_LANG_SWITCH && (
              <LangSwitch locale={locale} altHref={altHref} />
            )}
            <button
              onClick={() => setContactOpen(true)}
              className="rounded-full bg-white px-5 py-2 text-sm font-medium text-black transition hover:bg-white/85"
            >
              {t.contact}
            </button>
          </div>

          <div className="ml-auto md:hidden">
            {SHOW_LANG_SWITCH && (
              <LangSwitch locale={locale} altHref={altHref} />
            )}
          </div>
          <button
            onClick={() => setMenuOpen((v) => !v)}
            className="flex size-10 items-center justify-center text-white/90 md:hidden"
            aria-label={t.toggle}
            aria-expanded={menuOpen}
          >
            <span className="relative block h-3 w-5">
              <span
                className={`absolute left-0 h-px w-5 bg-white transition-all ${menuOpen ? "top-1.5 rotate-45" : "top-0"}`}
              />
              <span
                className={`absolute left-0 h-px w-5 bg-white transition-all ${menuOpen ? "top-1.5 -rotate-45" : "top-3"}`}
              />
            </span>
          </button>
        </nav>

        <AnimatePresence>
          {menuOpen && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: "auto", opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-white/10 md:hidden"
            >
              <div className="flex flex-col px-6 py-6">
                {NAV.map((href, i) => (
                  <Link
                    key={href}
                    href={to(href)}
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center gap-4 border-b border-white/10 py-4"
                  >
                    <span className="font-mono text-[10px] text-white/35">
                      {String(i + 1).padStart(2, "0")}
                    </span>
                    <span
                      className={`text-lg ${isActive(href) ? "text-white" : "text-white/75"}`}
                    >
                      {t.nav[href]}
                    </span>
                  </Link>
                ))}
                <Link
                  href={to("/products/vibe-detection")}
                  onClick={() => setMenuOpen(false)}
                  className="flex items-center gap-4 border-b border-white/10 py-4"
                >
                  <span className="font-mono text-[10px] text-white/35">
                    05
                  </span>
                  <span className="text-lg text-white/75">Vibe Detection</span>
                  <span className="border border-white/20 px-1.5 py-px font-mono text-[9px] tracking-widest text-white/70 uppercase">
                    {t.isNew}
                  </span>
                </Link>
                <button
                  onClick={() => {
                    setMenuOpen(false);
                    setContactOpen(true);
                  }}
                  className="mt-6 w-full rounded-full bg-white py-3 text-sm font-medium text-black"
                >
                  {t.contact}
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.header>

      <ContactModal
        isOpen={contactOpen}
        onClose={() => setContactOpen(false)}
      />
    </>
  );
}

function NavLink({ href, active, children }) {
  return (
    <Link
      href={href}
      className={`relative inline-flex items-center py-2 font-mono text-[11px] tracking-[0.18em] uppercase transition-colors ${
        active ? "text-white" : "text-white/60 hover:text-white"
      }`}
    >
      {children}
      {active && (
        <span className="bg-brand-cyan absolute inset-x-0 -bottom-px h-px shadow-[0_0_8px_#46C7DE]" />
      )}
    </Link>
  );
}

// The EN / TH switcher is hidden for now; the /th pages stay live.
const SHOW_LANG_SWITCH = false;

// EN / TH switch: links to the same page in the other language.
function LangSwitch({ locale, altHref }) {
  return (
    <div
      className="flex items-center font-mono text-[11px] tracking-[0.18em]"
      aria-label="Language"
    >
      {[
        ["en", "EN", "English"],
        ["th", "TH", "ภาษาไทย"],
      ].map(([code, label, name], i) => (
        <span key={code} className="flex items-center">
          {i > 0 && <span className="px-2 text-white/25">/</span>}
          {code === locale ? (
            <span className="text-white" aria-current="true">
              {label}
            </span>
          ) : (
            <Link
              href={altHref(code)}
              hrefLang={code}
              lang={code}
              title={name}
              className="text-white/45 transition-colors hover:text-white"
            >
              {label}
            </Link>
          )}
        </span>
      ))}
    </div>
  );
}
