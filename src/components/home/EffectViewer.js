"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { ArrowLink, Eyebrow, reveal, stagger } from "@/components/ui";
import EffectStudio, { SHOW_INDEX } from "@/components/effects/EffectStudio";
import { useCopy } from "@/i18n";

const EFFECTS = [
  { title: "Colouring", text: "16 million colors that beat to the rhythm or unify the whole crowd as one." },
  { title: "Grouping", text: "Split the venue into zones for team battles and section-based looks." },
  { title: "Fading", text: "Slow, soft transitions for ballads and intimate moments." },
  { title: "Twinkle", text: "Random sparkle: wristbands switch on and off at random, with a set share of the crowd lit at once." },
  { title: "Waving", text: "Waves that roll across the audience with controllable direction, speed and color.", upcoming: true },
  { title: "Symbol", text: "Logos, letters and artist monograms drawn across the crowd.", upcoming: true },
  { title: "Interactive", text: "Movement and sound from the audience trigger the lighting.", upcoming: true },
];

const COPY = {
  en: {
    title: "Program any moment.",
    all: "See all effects",
    upcoming: "Upcoming",
    texts: EFFECTS.map((e) => e.text),
    show: "Live show",
    showTag: "All effects",
    showText:
      "One concert scene that runs through every effect, cued like a song: intro, verse, build-up, drop, chorus, bridge, logo moment, ballad and finale.",
  },
  th: {
    title: "กำหนดแสงได้ทุกช่วงเวลา",
    all: "ดูเอฟเฟกต์ทั้งหมด",
    upcoming: "เร็ว ๆ นี้",
    show: "โชว์จำลอง",
    showTag: "ทุกเอฟเฟกต์",
    showText:
      "ฉากคอนเสิร์ตเดียวที่รวมทุกเอฟเฟกต์ เรียงคิวตามโครงสร้างของเพลง ตั้งแต่อินโทร ท่อนร้อง ช่วงเร่งอารมณ์ ช่วงดรอป ท่อนฮุก ท่อนสะพาน ช่วงแสดงโลโก้ เพลงช้า และฟินาเล่",
    texts: [
      "แสดงผลได้ 16 ล้านสี ทั้งแบบเปลี่ยนตามจังหวะเพลง และแบบสีเดียวพร้อมกันทั้งงาน",
      "แบ่งผู้ชมออกเป็นโซน เพื่อสร้างกิจกรรมแข่งขันระหว่างทีม หรือกำหนดแสงแยกตามโซนที่นั่ง",
      "การเปลี่ยนแสงอย่างนุ่มนวล เหมาะสำหรับเพลงช้าและช่วงเวลาที่ต้องการถ่ายทอดอารมณ์",
      "แสงกะพริบแบบสุ่ม ริสแบนด์เปิดหรือปิดแบบสุ่ม โดยกำหนดสัดส่วนของผู้ชมที่ติดไฟพร้อมกันได้",
      "คลื่นแสงที่เคลื่อนผ่านผู้ชม โดยกำหนดทิศทาง ความเร็ว และสีได้ตามต้องการ",
      "แสดงโลโก้ ตัวอักษร หรือสัญลักษณ์ของศิลปินบนพื้นที่ผู้ชมทั้งหมด",
      "การเคลื่อนไหวและเสียงของผู้ชมเป็นตัวกำหนดการเปลี่ยนแปลงของแสง",
    ],
  },
};

export default function EffectViewer() {
  const t = useCopy(COPY);
  const [active, setActive] = useState(SHOW_INDEX);
  const isShow = active === SHOW_INDEX;

  return (
    <section id="effects" className="mx-auto max-w-7xl px-6 py-28 lg:py-36">
      <motion.div
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.25 }}
        variants={stagger}
        className="grid gap-12 lg:grid-cols-12"
      >
        <div className="lg:col-span-5">
          <motion.div variants={reveal}>
            <Eyebrow>Effects</Eyebrow>
          </motion.div>
          <motion.h2
            variants={reveal}
            className="mt-6 text-4xl font-medium leading-[1.1] tracking-tight sm:text-5xl"
          >
            {t.title}
          </motion.h2>
          <motion.ul variants={reveal} className="mt-10 divide-y divide-white/10 border-y border-white/10">
            <li>
              <button
                type="button"
                onClick={() => setActive(SHOW_INDEX)}
                className="flex w-full items-center gap-5 py-4 text-left"
              >
                <span className="font-mono text-[11px] text-white/35">SHOW</span>
                <span className={`flex-1 text-lg transition-colors ${isShow ? "text-white" : "text-white/40"}`}>
                  {t.show}
                  <span className="ml-3 inline-flex items-center border border-brand-cyan/40 bg-brand-cyan/10 px-2 py-0.5 align-middle font-mono text-[9px] uppercase tracking-[0.16em] text-brand-cyan">
                    {t.showTag}
                  </span>
                </span>
                <span
                  className={`size-1.5 rounded-full transition-all ${isShow ? "bg-brand-cyan shadow-[0_0_10px_#46C7DE]" : "bg-white/15"}`}
                />
              </button>
            </li>
            {EFFECTS.map((e, i) => (
              <li key={e.title}>
                <button
                  type="button"
                  onClick={() => setActive(i)}
                  className="flex w-full items-center gap-5 py-4 text-left"
                >
                  <span className="font-mono text-[11px] text-white/35">
                    FX-{String(i + 1).padStart(2, "0")}
                  </span>
                  <span
                    className={`flex-1 text-lg transition-colors ${i === active ? "text-white" : "text-white/40"}`}
                  >
                    {e.title}
                    {e.upcoming && <UpcomingBadge label={t.upcoming} />}
                  </span>
                  <span
                    className={`size-1.5 rounded-full transition-all ${i === active ? "bg-brand-cyan shadow-[0_0_10px_#46C7DE]" : "bg-white/15"}`}
                  />
                </button>
              </li>
            ))}
          </motion.ul>
          <motion.div variants={reveal} className="mt-8">
            <ArrowLink href="/effects">{t.all}</ArrowLink>
          </motion.div>
        </div>

        <motion.div variants={reveal} className="lg:col-span-7">
          <EffectStudio active={active} compact aspect="aspect-[4/3] sm:aspect-[16/11]" />
          <p className="mt-5 max-w-lg text-sm leading-relaxed text-white/55">
            {isShow ? t.showText : t.texts[active]}
          </p>
        </motion.div>
      </motion.div>
    </section>
  );
}

export function UpcomingBadge({ label }) {
  return (
    <span className="ml-3 inline-flex items-center gap-1.5 border border-brand-orange/40 bg-brand-orange/10 px-2 py-0.5 align-middle font-mono text-[9px] uppercase tracking-[0.16em] text-brand-orange">
      <span className="size-1 animate-pulse rounded-full bg-brand-orange" />
      {label}
    </span>
  );
}
