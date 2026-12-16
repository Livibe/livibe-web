"use client";

import Image from "next/image";
import Link from "next/link";
import { useCopy, useHref } from "@/i18n";

export const YOUTUBE_URL = "https://www.youtube.com/@LivibeExperience";

const COPY = {
  en: {
    tagline:
      "Ignite the crowd. Light up moments. Immersive crowd lighting for concerts, festivals and brand events.",
    location: "Thailand",
    columns: [
      {
        title: "Products",
        links: [
          { href: "/products#led-devices", label: "LED Devices" },
          { href: "/products#signal", label: "Signal & Control" },
          { href: "/products/vibe-detection", label: "Vibe Detection" },
        ],
      },
      {
        title: "Company",
        links: [
          { href: "/effects", label: "Effects" },
          { href: "/projects", label: "Projects" },
          { href: "/about", label: "About" },
        ],
      },
    ],
    contact: "Contact",
    rights: "All rights reserved.",
  },
  th: {
    tagline:
      "Livibe พัฒนาระบบแสงสำหรับผู้ชมแบบ Immersive เพื่อยกระดับประสบการณ์ในงานคอนเสิร์ต เทศกาลดนตรี และอีเวนต์ของแบรนด์",
    location: "ประเทศไทย",
    columns: [
      {
        title: "สินค้า",
        links: [
          { href: "/products#led-devices", label: "อุปกรณ์ LED" },
          { href: "/products#signal", label: "ระบบสัญญาณและการควบคุม" },
          { href: "/products/vibe-detection", label: "Vibe Detection" },
        ],
      },
      {
        title: "บริษัท",
        links: [
          { href: "/effects", label: "เอฟเฟกต์" },
          { href: "/projects", label: "ผลงาน" },
          { href: "/about", label: "เกี่ยวกับเรา" },
        ],
      },
    ],
    contact: "ติดต่อ",
    rights: "สงวนลิขสิทธิ์",
  },
};

// Global site footer.
export default function Footer() {
  const t = useCopy(COPY);
  const to = useHref();

  return (
    <footer className="relative z-10 border-t border-white/10 bg-black text-white">
      <div className="mx-auto grid max-w-7xl gap-12 px-6 py-16 md:grid-cols-12">
        <div className="md:col-span-5">
          <div className="relative h-7 w-28">
            <Image fill src="/logo/livibe-logo.svg" alt="Livibe" />
          </div>
          <p className="mt-5 max-w-xs text-sm leading-relaxed text-white/55">{t.tagline}</p>
          <div className="mt-6 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">
            <span className="size-1.5 animate-pulse rounded-full bg-brand-green" />
            {t.location}
          </div>
        </div>

        {t.columns.map((col) => (
          <div key={col.title} className="md:col-span-2">
            <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">
              {col.title}
            </div>
            <ul className="mt-5 space-y-3 text-sm">
              {col.links.map((l) => (
                <li key={l.href}>
                  <Link href={to(l.href)} className="text-white/70 transition-colors hover:text-white">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}

        <div className="md:col-span-3">
          <div className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">
            {t.contact}
          </div>
          <a
            href="mailto:japan@livibe.co"
            className="mt-5 block text-sm text-white/70 transition-colors hover:text-white"
          >
            japan@livibe.co
          </a>
          <a
            href={YOUTUBE_URL}
            target="_blank"
            rel="noopener noreferrer me"
            className="group mt-4 inline-flex items-center gap-2.5 text-sm text-white/70 transition-colors hover:text-white"
          >
            <YouTubeIcon />
            <span>YouTube</span>
          </a>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col justify-between gap-2 px-6 py-6 font-mono text-[10px] uppercase tracking-[0.18em] text-white/35 sm:flex-row">
          <span>
            © {new Date().getFullYear()} Livibe. {t.rights}
          </span>
          <span>Ignite the crowd. Light up moments.</span>
        </div>
      </div>
    </footer>
  );
}

export function YouTubeIcon({ className = "h-4 w-auto" }) {
  return (
    <svg viewBox="0 0 28 20" className={className} aria-hidden="true">
      <path
        fill="#FF0033"
        d="M27.4 3.1A3.5 3.5 0 0 0 24.9.6C22.7 0 14 0 14 0S5.3 0 3.1.6A3.5 3.5 0 0 0 .6 3.1C0 5.3 0 10 0 10s0 4.7.6 6.9a3.5 3.5 0 0 0 2.5 2.5C5.3 20 14 20 14 20s8.7 0 10.9-.6a3.5 3.5 0 0 0 2.5-2.5c.6-2.2.6-6.9.6-6.9s0-4.7-.6-6.9Z"
      />
      <path fill="#fff" d="m11.2 14.3 7.3-4.3-7.3-4.3v8.6Z" />
    </svg>
  );
}
