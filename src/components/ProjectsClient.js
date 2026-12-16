"use client";

import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { Frame, Mono, PageHero } from "@/components/ui";
import { useCopy } from "@/i18n";
import { project } from "@/data/project";
import YouTubeLoop from "@/components/YouTubeLoop";

const COPY = {
  en: {
    title: "Our projects.",
    muted: null,
    text: "A glimpse of the installations and performances we light up, from live houses and bars to TEDx stages and mini concerts.",
    all: "All projects",
    shows: "shows",
    clients: {},
    descriptions: {},
  },
  th: {
    title: "ผลงานของเรา",
    muted: null,
    text: "ตัวอย่างงานและการแสดงที่ Livibe ได้ร่วมสร้างประสบการณ์แสง ตั้งแต่ไลฟ์เฮาส์และบาร์ ไปจนถึงเวที TEDx และมินิคอนเสิร์ต",
    all: "ผลงานทั้งหมด",
    shows: "งาน",
    clients: { Birthday: "งานวันเกิด", Bar: "บาร์", Studio: "สตูดิโอ" },
    descriptions: {
      "Mini Concert lighting.": "ระบบแสงสำหรับมินิคอนเสิร์ต",
      "Concert lighting.": "ระบบแสงสำหรับคอนเสิร์ต",
      "TEDx event lighting.": "ระบบแสงสำหรับงาน TEDx",
      "Live House event lighting.": "ระบบแสงสำหรับงานไลฟ์เฮาส์",
    },
  },
};

export default function ProjectsClient() {
  const t = useCopy(COPY);
  return (
    <main className="w-full text-white">
      <PageHero eyebrow="Projects" title={t.title} muted={t.muted}>
        {t.text}
      </PageHero>

      <section className="mx-auto max-w-7xl px-6 pt-20">
        <Frame className="p-2">
          <div className="relative aspect-video overflow-hidden">
            <YouTubeLoop poster="/showcase-poster.jpg" />
            <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-2 bg-black/60 px-2.5 py-1.5 backdrop-blur-sm">
              <span className="size-1.5 animate-pulse rounded-full bg-red-500" />
              <Mono className="text-white/85">Showcase reel</Mono>
            </div>
          </div>
        </Frame>
      </section>

      <section className="mx-auto max-w-7xl px-6 py-20 lg:py-28">
        <div className="mb-12 flex items-center gap-4">
          <Mono className="text-white/80">{t.all}</Mono>
          <span className="h-px flex-1 bg-white/10" />
          <Mono>
            {String(project.length).padStart(2, "0")} {t.shows}
          </Mono>
        </div>

        <motion.div layout className="grid grid-cols-1 gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {project.map((p, i) => (
              <motion.article
                layout
                key={`${p.title}-${p.date}`}
                initial={{ opacity: 0, y: 16 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.97 }}
                transition={{ duration: 0.4, delay: Math.min(i, 8) * 0.03 }}
                className="group"
              >
                <div className="relative aspect-4/3 overflow-hidden rounded-xl border border-white/10">
                  <Image
                    fill
                    src={p.image}
                    alt={p.title.replace("\n", " ")}
                    sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover opacity-80 grayscale-[35%] transition duration-700 group-hover:scale-105 group-hover:opacity-100 group-hover:grayscale-0"
                  />
                </div>
                <div className="mt-4 flex items-center gap-3">
                  <Mono>{t.clients[p.client] ?? p.client}</Mono>
                  <span className="h-px flex-1 bg-white/10" />
                  <Mono>{p.date}</Mono>
                </div>
                <h2 className="mt-2 whitespace-pre-line text-lg font-medium">{p.title}</h2>
                {p.description && p.description !== p.title && (
                  <p className="mt-1 text-sm text-white/50">{t.descriptions[p.description] ?? p.description}</p>
                )}
              </motion.article>
            ))}
          </AnimatePresence>
        </motion.div>
      </section>

    </main>
  );
}
