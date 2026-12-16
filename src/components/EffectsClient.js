"use client";

import { useRef, useState } from "react";
import { motion } from "framer-motion";
import EffectStudio, { SHOW_INDEX } from "@/components/effects/EffectStudio";
import { CtaBand, Eyebrow, Mono, PageHero, reveal, stagger } from "@/components/ui";
import { useCopy } from "@/i18n";
import { UpcomingBadge } from "@/components/home/EffectViewer";

const EFFECTS = [
  {
    title: "Colouring",
    color: "#46C7DE",
    description:
      "Our IR-controlled products can display our entire range of 16 million colors, our pixels can beat to the rhythm of a pop song, pulse like a heartbeat or light up your whole audience as one to unify the crowd.",
  },
  {
    title: "Grouping",
    color: "#21D285",
    description:
      "Segment the audience into different groups. Create team battles, section-based lighting, or complex multi-zone effects.",
  },
  {
    title: "Fading",
    color: "#CE56CF",
    description:
      "Smooth transitions and gentle fades that add emotional depth to slower songs or intimate moments.",
  },
  {
    title: "Twinkle",
    color: "#FFFFFF",
    description:
      "Random sparkle: each wristband switches on and off at random, with a set probability of how much of the crowd is lit at any moment.",
  },
  {
    title: "Waving",
    upcoming: true,
    color: "#776AFF",
    description:
      "Create stunning wave effects across the audience. Control direction, speed, and color to make the crowd move as one fluid ocean of light.",
  },
  {
    title: "Symbol",
    upcoming: true,
    color: "#FF6033",
    description:
      "Display logos, letters, or custom symbols across the crowd. Perfect for brand activation or artist monograms.",
  },
  {
    title: "Interactive",
    upcoming: true,
    color: "#A500FF",
    description:
      "Engage the audience with interactive modes where movement or sound triggers lighting changes.",
  },
];

const COPY = {
  en: {
    title: "Program any moment.",
    muted: "Cue it live.",
    text: "Signature patterns, waves and transitions for live shows. Designed on the Livibe Console and fired to every wristband in the venue.",
    names: [],
    texts: [],
    video: "effect at a live show",
    upcoming: "Upcoming",
    cta: ["Have a look in mind?", "We'll program it."],
    studio: ["Try it live.", "Every effect, simulated in real time."],
    library: ["Effect library", "Seven looks, cued from the console."],
    tryIt: "Try in simulator",
    show: "Live show",
  },
  th: {
    title: "กำหนดแสงได้ทุกช่วงเวลา",
    muted: "และควบคุมได้แบบสด",
    text: "แพตเทิร์นแสง คลื่นแสง และการเปลี่ยนแสงที่ออกแบบมาเพื่อการแสดงสด โดยสร้างผ่าน Livibe Console และส่งไปยังริสแบนด์ทุกชิ้นภายในสถานที่จัดงาน",
    names: ["การเปลี่ยนสี", "การแบ่งกลุ่ม", "การเฟดแสง", "สุ่มกะพริบ", "คลื่นแสง", "สัญลักษณ์", "การโต้ตอบ"],
    texts: [
      "แสดงผลได้ครบ 16 ล้านสี โดยแสงสามารถเปลี่ยนตามจังหวะเพลง กะพริบเป็นจังหวะคล้ายการเต้นของหัวใจ หรือแสดงสีเดียวพร้อมกันทั้งงานเพื่อสร้างความเป็นหนึ่งเดียวของผู้ชม",
      "แบ่งผู้ชมออกเป็นกลุ่ม เพื่อสร้างกิจกรรมแข่งขันระหว่างทีม กำหนดแสงแยกตามโซนที่นั่ง หรือสร้างเอฟเฟกต์หลายโซนที่ซับซ้อน",
      "การเปลี่ยนแสงและการเฟดอย่างนุ่มนวล ช่วยเพิ่มมิติทางอารมณ์ให้กับเพลงช้าและช่วงเวลาที่ต้องการความละเอียดอ่อน",
      "แสงกะพริบแบบสุ่ม ริสแบนด์แต่ละชิ้นจะเปิดหรือปิดแบบสุ่ม โดยกำหนดสัดส่วนของผู้ชมที่ติดไฟในแต่ละช่วงเวลาได้",
      "สร้างคลื่นแสงที่เคลื่อนผ่านพื้นที่ผู้ชม โดยกำหนดทิศทาง ความเร็ว และสีได้ ทำให้ผู้ชมทั้งงานเคลื่อนไหวไปพร้อมกันเหมือนผืนแสงเดียว",
      "แสดงโลโก้ ตัวอักษร หรือสัญลักษณ์ที่กำหนดเองบนพื้นที่ผู้ชม เหมาะสำหรับกิจกรรมทางการตลาดของแบรนด์หรือสัญลักษณ์ประจำตัวศิลปิน",
      "สร้างการมีส่วนร่วมของผู้ชมผ่านโหมดโต้ตอบ ที่การเคลื่อนไหวหรือเสียงของผู้ชมเป็นตัวกำหนดการเปลี่ยนแปลงของแสง",
    ],
    video: "เอฟเฟกต์ในการแสดงจริง",
    upcoming: "เร็ว ๆ นี้",
    cta: ["มีแนวคิดสำหรับงานของท่านแล้วหรือไม่", "ให้เราช่วยออกแบบแสง"],
    studio: ["ทดลองใช้งานได้ทันที", "จำลองทุกเอฟเฟกต์แบบเรียลไทม์"],
    library: ["เอฟเฟกต์ทั้งหมด", "เจ็ดรูปแบบ ควบคุมได้จากคอนโซล"],
    tryIt: "ทดลองในตัวจำลอง",
    show: "โชว์จำลอง",
  },
};

export default function EffectsClient() {
  const t = useCopy(COPY);
  const [active, setActive] = useState(SHOW_INDEX);
  const studioRef = useRef(null);

  const select = (i) => {
    setActive(i);
    studioRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <main className="w-full text-white">
      <PageHero eyebrow="Effects" title={t.title} muted={t.muted}>
        {t.text}
      </PageHero>

      {/* --- LIVE SIMULATOR ------------------------------------------------ */}
      <section ref={studioRef} id="simulator" className="mx-auto max-w-7xl scroll-mt-20 px-6 py-20 lg:py-24">
        <div className="mb-8 flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <div>
            <Eyebrow>Live simulator</Eyebrow>
            <h2 className="mt-6 text-4xl font-medium leading-[1.1] tracking-tight sm:text-5xl">
              {t.studio[0]}
              <br />
              <span className="text-white/45">{t.studio[1]}</span>
            </h2>
          </div>
        </div>

        <div className="mb-4 flex gap-1 overflow-x-auto border-b border-white/10" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={active === SHOW_INDEX}
            onClick={() => setActive(SHOW_INDEX)}
            className={`relative flex shrink-0 items-center gap-2 px-4 py-3 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors ${
              active === SHOW_INDEX ? "text-white" : "text-white/45 hover:text-white/80"
            }`}
          >
            <span className="size-1.5 animate-pulse rounded-full bg-brand-cyan" />
            {t.show}
            {active === SHOW_INDEX && (
              <motion.span
                layoutId="fx-tab"
                className="absolute inset-x-0 -bottom-px h-px bg-brand-cyan shadow-[0_0_10px_#46C7DE]"
              />
            )}
          </button>
          {EFFECTS.map((e, i) => (
            <button
              key={e.title}
              type="button"
              role="tab"
              aria-selected={i === active}
              onClick={() => setActive(i)}
              className={`relative flex shrink-0 items-center gap-2 px-4 py-3 font-mono text-[11px] uppercase tracking-[0.16em] transition-colors ${
                i === active ? "text-white" : "text-white/45 hover:text-white/80"
              }`}
            >
              <span className="text-white/30">{String(i + 1).padStart(2, "0")}</span>
              {e.title}
              {e.upcoming && <span className="size-1 rounded-full bg-brand-orange" />}
              {i === active && (
                <motion.span
                  layoutId="fx-tab"
                  className="absolute inset-x-0 -bottom-px h-px"
                  style={{ backgroundColor: e.color, boxShadow: `0 0 10px ${e.color}` }}
                />
              )}
            </button>
          ))}
        </div>

        <EffectStudio active={active} />
      </section>

      {/* --- EFFECT LIBRARY ------------------------------------------------ */}
      <motion.section
        className="mx-auto max-w-7xl border-t border-white/10 px-6 py-20 lg:py-28"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        variants={stagger}
      >
        <motion.div variants={reveal} className="mb-12">
          <Eyebrow>Library</Eyebrow>
          <h2 className="mt-6 text-4xl font-medium leading-[1.1] tracking-tight sm:text-5xl">
            {t.library[0]}
            <br />
            <span className="text-white/45">{t.library[1]}</span>
          </h2>
        </motion.div>

        <div className="grid gap-px overflow-hidden border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-3">
          {EFFECTS.map((e, i) => (
            <motion.article
              key={e.title}
              id={`fx-${e.title.toLowerCase()}`}
              variants={reveal}
              className="group relative flex flex-col bg-black p-8"
            >
              <div
                className="pointer-events-none absolute inset-x-0 top-0 h-px opacity-0 transition-opacity group-hover:opacity-100"
                style={{ backgroundColor: e.color, boxShadow: `0 0 12px ${e.color}` }}
              />
              <div className="flex items-center gap-3">
                <Mono>FX-{String(i + 1).padStart(2, "0")}</Mono>
                <span className="h-px flex-1 bg-white/10" />
                <span
                  className="size-1.5 rotate-45"
                  style={{ backgroundColor: e.color, boxShadow: `0 0 10px ${e.color}` }}
                />
              </div>
              <h3 className="mt-8 text-2xl font-medium">
                {e.title}
                {e.upcoming && <UpcomingBadge label={t.upcoming} />}
                {t.names[i] && <span className="mt-1 block text-base text-white/45">{t.names[i]}</span>}
              </h3>
              <p className="mt-4 flex-1 text-sm leading-relaxed text-white/55">{t.texts[i] ?? e.description}</p>
              <button
                type="button"
                onClick={() => select(i)}
                className="mt-8 inline-flex items-center gap-2 self-start text-sm text-white/70 transition-colors hover:text-white"
              >
                {t.tryIt}
                <span className="transition-transform group-hover:translate-x-1">›</span>
              </button>
            </motion.article>
          ))}
        </div>

      </motion.section>

      <CtaBand title={t.cta[0]} muted={t.cta[1]} />
    </main>
  );
}
