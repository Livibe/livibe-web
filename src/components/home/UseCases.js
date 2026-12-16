"use client";

import { motion } from "framer-motion";
import { Mono, Section, SectionHeader, reveal } from "@/components/ui";
import { useCopy } from "@/i18n";

// Who we light up. Written to match how clients search for us.
const CASES = [
  {
    title: "Concerts & tours",
    text: "LED wristbands for every fan, synchronized to the music and cued live from the lighting desk.",
    tags: ["LED wristband concert", "Fan engagement"],
    color: "#776AFF",
  },
  {
    title: "Festivals",
    text: "Crowd lighting for festival audiences, with high-intensity infrared washers built for wide-area coverage.",
    tags: ["Festival lighting", "Crowd lighting"],
    color: "#46C7DE",
  },
  {
    title: "Brand & corporate events",
    text: "Light up your logo and brand colors across the audience for launches, activations and company events.",
    tags: ["Brand activation", "Corporate event"],
    color: "#FF6033",
  },
  {
    title: "Live houses & mini concerts",
    text: "Compact setups that turn intimate venues and bars into an immersive light show.",
    tags: ["Live house", "Mini concert"],
    color: "#21D285",
  },
  {
    title: "Immersive experiences",
    text: "Synchronized crowd lighting that makes the audience part of the show, plus Vibe Detection for live engagement data. Interactive modes are coming soon.",
    tags: ["Immersive event", "Interactive lighting"],
    color: "#CE56CF",
  },
  {
    title: "Hardware & rental",
    text: "LED wristbands, LED sticks, IR moving heads, washers and the Livibe Console, available as rental or a full-service show.",
    tags: ["LED wristband rental", "Event hardware"],
    color: "#A500FF",
  },
];

const COPY = {
  en: {
    title: "Wherever there's a crowd.",
    muted: "From live houses to festivals.",
    cases: CASES.map(({ title, text }) => ({ title, text })),
  },
  th: {
    title: "ทุกที่ที่มีผู้ชม",
    muted: "ตั้งแต่ไลฟ์เฮาส์ไปจนถึงเทศกาลดนตรี",
    cases: [
      { title: "คอนเสิร์ตและทัวร์", text: "ริสแบนด์ LED สำหรับผู้ชมทุกคน ทำงานสอดคล้องกับดนตรี และควบคุมคิวได้แบบสดจากโต๊ะควบคุมแสง" },
      { title: "เทศกาลดนตรี", text: "ระบบแสงสำหรับผู้ชมในงานเทศกาล ด้วย IR Washer ความเข้มสูงที่ออกแบบมาเพื่อครอบคลุมพื้นที่กว้าง" },
      { title: "อีเวนต์ของแบรนด์และงานองค์กร", text: "แสดงโลโก้และสีประจำแบรนด์บนผู้ชมทั้งงาน เหมาะสำหรับงานเปิดตัวสินค้า กิจกรรมทางการตลาด และงานขององค์กร" },
      { title: "ไลฟ์เฮาส์และมินิคอนเสิร์ต", text: "ชุดอุปกรณ์ขนาดกะทัดรัด ที่ช่วยให้สถานที่ขนาดเล็กและบาร์สามารถจัดการแสดงแสงแบบ Immersive ได้" },
      { title: "ประสบการณ์แบบ Immersive", text: "ระบบแสงที่ทำงานพร้อมกันทั้งสถานที่ ทำให้ผู้ชมเป็นส่วนหนึ่งของการแสดง พร้อม Vibe Detection สำหรับวัดการมีส่วนร่วมแบบเรียลไทม์ ส่วนโหมดโต้ตอบจะเปิดให้ใช้งานในเร็ว ๆ นี้" },
      { title: "ฮาร์ดแวร์และบริการเช่า", text: "ริสแบนด์ LED, LED Stick, IR Moving Head, Washer และ Livibe Console ให้บริการทั้งแบบเช่าอุปกรณ์และแบบบริการจัดงานครบวงจร" },
    ],
  },
};

export default function UseCases() {
  const t = useCopy(COPY);
  return (
    <Section id="use-cases" className="border-t border-white/10">
      <SectionHeader
        eyebrow="Use cases"
        title={t.title}
        muted={t.muted}
      />
      <motion.div
        variants={reveal}
        className="grid gap-px overflow-hidden border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-3"
      >
        {CASES.map((c, i) => (
          <article key={c.title} className="group relative bg-black p-8 transition-colors hover:bg-white/[0.02]">
            <div
              className="pointer-events-none absolute inset-x-0 top-0 h-px opacity-0 transition-opacity group-hover:opacity-100"
              style={{ backgroundColor: c.color, boxShadow: `0 0 12px ${c.color}` }}
            />
            <div className="flex items-center gap-3">
              <Mono>{String(i + 1).padStart(2, "0")}</Mono>
              <span
                className="size-1.5 rotate-45"
                style={{ backgroundColor: c.color, boxShadow: `0 0 10px ${c.color}` }}
              />
            </div>
            <h3 className="mt-8 text-xl font-medium">{t.cases[i].title}</h3>
            <p className="mt-3 text-sm leading-relaxed text-white/55">{t.cases[i].text}</p>
            <div className="mt-6 flex flex-wrap gap-2">
              {c.tags.map((t) => (
                <span key={t} className="border border-white/10 px-2 py-1 font-mono text-[9px] uppercase tracking-[0.16em] text-white/45">
                  {t}
                </span>
              ))}
            </div>
          </article>
        ))}
      </motion.div>
    </Section>
  );
}
