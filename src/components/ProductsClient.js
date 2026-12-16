"use client";

import Image from "next/image";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useState } from "react";
import {
  Eyebrow,
  Frame,
  Mono,
  PageHero,
  Section,
  SectionHeader,
  SpecList,
  reveal,
} from "@/components/ui";
import { useCopy, useHref } from "@/i18n";

const DEVICES = [
  {
    title: "Wristband · 2 LEDs",
    tag: "Wearable",
    description:
      "Ignite the crowd and drive engagement. Synchronized light effects that turn audiences into part of the show.",
    image: "/products/Wristband LED 2 LED.png",
    color: "#46C7DE",
    specs: [["LEDs", "2"], ["Form", "Wristband"], ["Control", "Infrared"]],
  },
  {
    title: "Wristband · 8 LEDs",
    tag: "Wearable",
    description:
      "Ultra-bright performance with 8 LEDs for powerful impact and engagement. The premium experience with maximum brightness to light up the crowd.",
    image: "/products/Wristband LED 8 LED.png",
    color: "#A500FF",
    specs: [["LEDs", "8"], ["Form", "Wristband"], ["Control", "Infrared"]],
  },
  {
    title: "LED Stick",
    tag: "Handheld",
    description:
      "Unleash the energy with handheld LED power. Turn every audience member into a performer with high-visibility visuals ideal for concerts and interactive choreographies.",
    image: "/products/LED Stick.png",
    color: "#FF6033",
    specs: [["Form", "Handheld"], ["Use", "Choreography"], ["Control", "Infrared"]],
  },
  {
    title: "LED Venue",
    tag: "Installation",
    description:
      "Venue-wide lighting, haptic, and interactive systems for fully immersive experiences. Synchronize house lights with audience wearables for total immersion.",
    image: "/products/Venue.png",
    color: "#21D285",
    specs: [["Scope", "Venue-wide"], ["Adds", "Haptic"], ["Sync", "House lights"]],
  },
];

const SIGNAL = [
  {
    tag: "Signal transmission",
    title: "Livibe Moving Head",
    text: "Our professional infrared moving head provides precise control and specific location targeting, enabling dynamic effects like waving and symbolic patterns.",
    features: [
      "Infrared Technology",
      "Waving & Symbolic Effects",
      "Specific Location Control",
      "DMX Compatible",
    ],
    image: "/products/Movinghead.png",
    color: "#776AFF",
  },
  {
    tag: "Wide coverage",
    title: "Livibe Washer",
    text: "High-intensity infrared washer designed for wide area coverage broadcast, ensuring seamless signal distribution across the entire venue.",
    features: [
      "Infrared Technology",
      "Wide Area Broadcast",
      "High Intensity Coverage",
      "DMX Compatible",
    ],
    image: "/products/Broadcaster.png",
    color: "#46C7DE",
  },
  {
    tag: "Control system",
    title: "Livibe Console",
    text: "Allows lighting designers to simply create and manage effects. Fully compatible with GrandMA for a seamless lighting workflow.",
    features: ["GrandMA Compatible", "Real-time Control", "Easy Setup", "Effect Simulator"],
    console: true,
    color: "#21D285",
  },
];


// Thai overrides are merged onto DEVICES / SIGNAL by index.
const COPY = {
  en: {
    hero: {
      title: "Hardware for",
      muted: "every seat in the house.",
      text: "Wearables in the crowd, infrared transmitters above it and a console that ties them to the show. One system, built to run live.",
    },
    readout: ["Console", "Transmitters", "LED devices"],
    optional: "Optional · Bluetooth",
    devicesHead: { title: "Wear the show.", muted: "Every fan becomes a pixel." },
    signalHead: { title: "Aim every cue.", muted: "Hit every zone." },
    teaser: {
      title: "Feel the crowd,",
      muted: "not just light it.",
      text: "A sensor wristband that tracks motion and heart rate for real-time fan engagement and concert insights.",
      cta: "Explore Vibe Detection",
    },
    devices: [],
    signal: [],
  },
  th: {
    hero: {
      title: "ฮาร์ดแวร์สำหรับ",
      muted: "ทุกที่นั่งในงาน",
      text: "ระบบของเราประกอบด้วยอุปกรณ์ที่ผู้ชมสวมใส่ ตัวส่งสัญญาณอินฟราเรดที่ติดตั้งเหนือพื้นที่ผู้ชม และคอนโซลที่เชื่อมทุกส่วนเข้ากับการแสดง ทั้งหมดทำงานร่วมกันเป็นระบบเดียวและพร้อมใช้งานในงานจริง",
    },
    readout: ["Console", "ตัวส่งสัญญาณ", "อุปกรณ์ LED"],
    optional: "อุปกรณ์เสริม · Bluetooth",
    devicesHead: { title: "แสงบนข้อมือผู้ชม", muted: "ผู้ชมทุกคนคือส่วนหนึ่งของภาพแสง" },
    signalHead: { title: "ควบคุมได้ทุกคิว", muted: "ครอบคลุมทุกโซน" },
    teaser: {
      title: "เข้าใจผู้ชม",
      muted: "มากกว่าการให้แสง",
      text: "ริสแบนด์ที่ติดตั้งเซนเซอร์ตรวจจับการเคลื่อนไหวและอัตราการเต้นของหัวใจ เพื่อวัดการมีส่วนร่วมของผู้ชมแบบเรียลไทม์และวิเคราะห์ข้อมูลเชิงลึกของคอนเสิร์ต",
      cta: "ดูรายละเอียด Vibe Detection",
    },
    devices: [
      {
        title: "ริสแบนด์ · 2 LED",
        description: "ช่วยสร้างการมีส่วนร่วมของผู้ชมด้วยเอฟเฟกต์แสงที่ทำงานพร้อมกันทั้งงาน ทำให้ผู้ชมทุกคนเป็นส่วนหนึ่งของการแสดง",
        specs: [["LED", "2 ดวง"], ["รูปแบบ", "ริสแบนด์"], ["การควบคุม", "อินฟราเรด"]],
      },
      {
        title: "ริสแบนด์ · 8 LED",
        description: "ให้ความสว่างสูงเป็นพิเศษด้วย LED 8 ดวง เหมาะสำหรับงานที่ต้องการภาพแสงที่โดดเด่นและสร้างการมีส่วนร่วมในระดับสูงสุด",
        specs: [["LED", "8 ดวง"], ["รูปแบบ", "ริสแบนด์"], ["การควบคุม", "อินฟราเรด"]],
      },
      {
        title: "LED Stick",
        description: "แท่งไฟ LED แบบถือที่มองเห็นได้ชัดเจน ช่วยให้ผู้ชมมีส่วนร่วมกับการแสดง เหมาะสำหรับคอนเสิร์ตและการแสดงที่มีท่าทางประกอบ",
        specs: [["รูปแบบ", "แบบถือ"], ["การใช้งาน", "ท่าทางประกอบ"], ["การควบคุม", "อินฟราเรด"]],
      },
      {
        title: "LED Venue",
        description: "ระบบแสง ระบบสั่น และระบบโต้ตอบสำหรับทั้งสถานที่จัดงาน ที่เชื่อมแสงของสถานที่เข้ากับอุปกรณ์ของผู้ชม เพื่อประสบการณ์แบบ Immersive อย่างสมบูรณ์",
        specs: [["ขอบเขต", "ทั้งสถานที่"], ["ฟังก์ชันเสริม", "ระบบสั่น"], ["การซิงก์", "แสงของสถานที่"]],
      },
    ],
    signal: [
      {
        title: "Livibe Moving Head",
        text: "IR Moving Head ระดับมืออาชีพ ที่ควบคุมได้อย่างแม่นยำและกำหนดตำแหน่งเป้าหมายได้ รองรับเอฟเฟกต์อย่างคลื่นแสงและการแสดงสัญลักษณ์",
        features: ["เทคโนโลยีอินฟราเรด", "เอฟเฟกต์คลื่นแสงและสัญลักษณ์", "ควบคุมตามตำแหน่ง", "รองรับ DMX"],
      },
      {
        title: "Livibe Washer",
        text: "IR Washer ความเข้มสูง ออกแบบมาเพื่อกระจายสัญญาณในพื้นที่กว้าง ทำให้สัญญาณครอบคลุมทั่วทั้งสถานที่จัดงานอย่างต่อเนื่อง",
        features: ["เทคโนโลยีอินฟราเรด", "กระจายสัญญาณพื้นที่กว้าง", "ความเข้มสูง ครอบคลุมทั่วถึง", "รองรับ DMX"],
      },
      {
        title: "Livibe Console",
        text: "ช่วยให้นักออกแบบแสงสร้างและจัดการเอฟเฟกต์ได้อย่างสะดวก และรองรับการทำงานร่วมกับ GrandMA อย่างสมบูรณ์ เพื่อให้การทำงานด้านแสงเป็นไปอย่างราบรื่น",
        features: ["รองรับ GrandMA", "ควบคุมแบบเรียลไทม์", "ติดตั้งได้ง่าย", "จำลองเอฟเฟกต์ก่อนใช้งานจริง"],
      },
    ],
  },
};

const merge = (base, over) => base.map((item, i) => ({ ...item, ...(over[i] || {}) }));

export default function ProductsClient() {
  const t = useCopy(COPY);
  const signal = merge(SIGNAL, t.signal);
  return (
    <main className="w-full text-white">
      <PageHero
        eyebrow="Products"
        title={t.hero.title}
        muted={t.hero.muted}
        aside={<SystemReadout names={t.readout} optional={t.optional} />}
      >
        {t.hero.text}
      </PageHero>

      <DeviceSelector />

      <Section id="signal" className="border-t border-white/10">
        <SectionHeader
          eyebrow="Signal & Control"
          title={t.signalHead.title}
          muted={t.signalHead.muted}
        />
        <div className="space-y-24 lg:space-y-32">
          {signal.map((item, i) => (
            <motion.div
              key={item.title}
              variants={reveal}
              className="grid items-center gap-10 lg:grid-cols-12 lg:gap-16"
            >
              <div className={`lg:col-span-5 ${i % 2 ? "lg:order-2" : ""}`}>
                <Mono>
                  {String(i + 1).padStart(2, "0")} / {item.tag}
                </Mono>
                <h3 className="mt-4 text-3xl font-medium tracking-tight sm:text-4xl">
                  {item.title}
                </h3>
                <p className="mt-5 leading-relaxed text-white/60">{item.text}</p>
                <SpecList items={item.features} color={item.color} className="mt-8" />
              </div>
              <div className={`lg:col-span-7 ${i % 2 ? "lg:order-1" : ""}`}>
                <Frame className="p-2">
                  <div className="relative aspect-16/10 overflow-hidden bg-black">
                    {item.console ? (
                      <ConsoleShowcase />
                    ) : (
                      <Image
                        fill
                        src={item.image}
                        alt={item.title}
                        sizes="(min-width: 1024px) 58vw, 100vw"
                        className="object-cover"
                      />
                    )}
                    <div
                      className="pointer-events-none absolute inset-x-0 bottom-0 h-1/3 opacity-40 mix-blend-screen"
                      style={{ background: `linear-gradient(to top, ${item.color}55, transparent)` }}
                    />
                  </div>
                </Frame>
              </div>
            </motion.div>
          ))}
        </div>
      </Section>

      <VibeTeaser />
    </main>
  );
}

function SystemReadout({ names, optional }) {
  const rows = [
    ["01", names[0], "Design & cue", "#21D285"],
    ["02", names[1], "IR broadcast", "#776AFF"],
    ["03", names[2], "Light the crowd", "#46C7DE"],
  ];
  return (
    <Frame className="hidden bg-black/60 p-5 backdrop-blur-sm lg:block">
      <div className="flex items-center justify-between">
        <Mono>System map</Mono>
        <Mono className="text-brand-green">● Online</Mono>
      </div>
      <ul className="mt-4 divide-y divide-white/10 border-y border-white/10">
        {rows.map(([n, name, role, c]) => (
          <li key={n} className="flex items-center gap-4 py-3">
            <Mono className="text-white/30">{n}</Mono>
            <span className="size-1.5 rotate-45" style={{ backgroundColor: c, boxShadow: `0 0 8px ${c}` }} />
            <span className="text-sm text-white">{name}</span>
            <Mono className="ml-auto">{role}</Mono>
          </li>
        ))}
      </ul>
      <div className="mt-3 flex items-center gap-4 border border-dashed border-white/15 px-3 py-3">
        <Mono className="text-white/30">+</Mono>
        <span className="size-1.5 rotate-45 bg-brand-pink" />
        <span className="text-sm text-white/80">Vibe Detection</span>
        <Mono className="ml-auto">{optional}</Mono>
      </div>
    </Frame>
  );
}

function DeviceSelector() {
  const t = useCopy(COPY);
  const devices = merge(DEVICES, t.devices);
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const device = devices[active];

  useEffect(() => {
    if (paused) return;
    const id = setTimeout(() => setActive((a) => (a + 1) % DEVICES.length), 5000);
    return () => clearTimeout(id);
  }, [active, paused]);

  return (
    <Section id="led-devices" className="scroll-mt-16">
      <SectionHeader eyebrow="LED Devices" title={t.devicesHead.title} muted={t.devicesHead.muted} />

      <motion.div
        variants={reveal}
        className="grid gap-10 lg:grid-cols-12"
        onMouseEnter={() => setPaused(true)}
        onMouseLeave={() => setPaused(false)}
      >
        <ul className="divide-y divide-white/10 border-y border-white/10 lg:col-span-5">
          {devices.map((d, i) => {
            const on = i === active;
            return (
              <li key={d.title}>
                <button
                  type="button"
                  onClick={() => {
                    setActive(i);
                    setPaused(true);
                  }}
                  className="relative flex w-full items-center gap-5 py-5 text-left"
                >
                  <Mono className={on ? "text-white/70" : "text-white/30"}>
                    D-{String(i + 1).padStart(2, "0")}
                  </Mono>
                  <span
                    className={`text-lg transition-colors sm:text-xl ${on ? "text-white" : "text-white/45 hover:text-white/75"}`}
                  >
                    {d.title}
                  </span>
                  <Mono className="ml-auto hidden sm:inline">{d.tag}</Mono>
                  {on && (
                    <motion.span
                      layoutId="device-bar"
                      className="absolute -left-px bottom-0 h-px w-full"
                      style={{ backgroundColor: d.color, boxShadow: `0 0 10px ${d.color}` }}
                    />
                  )}
                </button>
              </li>
            );
          })}
        </ul>

        <div className="lg:col-span-7">
          <Frame className="p-2">
            <div className="relative aspect-4/3 overflow-hidden bg-[radial-gradient(circle_at_50%_60%,#111,#000_70%)] sm:aspect-16/10">
              <div
                className="pointer-events-none absolute inset-0 opacity-[0.07]"
                style={{
                  backgroundImage:
                    "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
                  backgroundSize: "40px 40px",
                }}
              />
              <AnimatePresence mode="wait">
                <motion.div
                  key={device.title}
                  initial={{ opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 1.02 }}
                  transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
                  className="absolute inset-0"
                >
                  <div
                    className="absolute left-1/2 top-1/2 size-2/3 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-35 blur-3xl"
                    style={{ backgroundColor: device.color }}
                  />
                  <Image
                    fill
                    src={device.image}
                    alt={device.title}
                    sizes="(min-width: 1024px) 58vw, 100vw"
                    className="object-contain p-10 drop-shadow-2xl sm:p-14"
                  />
                </motion.div>
              </AnimatePresence>
              <div className="absolute left-4 top-4">
                <Mono className="text-white/70">Live preview</Mono>
              </div>
              <div className="absolute inset-x-0 bottom-0 grid grid-cols-3 border-t border-white/10 bg-black/70 backdrop-blur-sm">
                {device.specs.map(([k, v]) => (
                  <div key={k} className="border-r border-white/10 px-4 py-3 last:border-r-0">
                    <Mono className="block text-white/35">{k}</Mono>
                    <div className="mt-1 text-sm text-white">{v}</div>
                  </div>
                ))}
              </div>
            </div>
          </Frame>
          <AnimatePresence mode="wait">
            <motion.p
              key={device.title}
              initial={{ opacity: 0, y: 6 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              className="mt-6 max-w-xl leading-relaxed text-white/60"
            >
              {device.description}
            </motion.p>
          </AnimatePresence>
        </div>
      </motion.div>
    </Section>
  );
}

function VibeTeaser() {
  const t = useCopy(COPY).teaser;
  const to = useHref();
  return (
    <Section className="border-t border-white/10">
      <motion.div variants={reveal}>
        <Link
          href={to("/products/vibe-detection")}
          className="group relative grid items-center gap-8 overflow-hidden border border-white/10 p-8 transition-colors hover:border-white/25 sm:p-12 lg:grid-cols-12"
        >
          <div className="pointer-events-none absolute -right-20 top-1/2 size-[480px] -translate-y-1/2 rounded-full bg-brand-pink/25 opacity-60 blur-[120px] transition-opacity duration-700 group-hover:opacity-100" />
          <div className="relative lg:col-span-7">
            <Eyebrow color="#CE56CF">New · Vibe Detection</Eyebrow>
            <h3 className="mt-6 text-3xl font-medium tracking-tight sm:text-5xl">
              {t.title}
              <br />
              <span className="text-white/45">{t.muted}</span>
            </h3>
            <p className="mt-5 max-w-md text-white/60">
              {t.text}
            </p>
            <span className="mt-8 inline-flex items-center gap-2 text-sm text-white/80 group-hover:text-white">
              {t.cta}
              <span className="transition-transform group-hover:translate-x-1">›</span>
            </span>
          </div>
          <div className="relative h-64 lg:col-span-5 lg:h-80">
            <Image
              fill
              src="/products/Vibe-Detection-FrontBack.png"
              alt="Vibe Detection wristband"
              sizes="(min-width: 1024px) 40vw, 100vw"
              className="object-contain transition-transform duration-700 group-hover:scale-105"
            />
          </div>
        </Link>
      </motion.div>
    </Section>
  );
}

function ConsoleShowcase() {
  const slides = [
    { src: "/products/Simulator_1.png", alt: "Livibe Console simulator", fit: "object-cover" },
    { src: "/products/Simulator_2.png", alt: "Livibe Console effect editor", fit: "object-contain" },
    { src: "/products/GrandMA.jpg", alt: "GrandMA integration", fit: "object-cover" },
  ];
  const [i, setI] = useState(0);

  useEffect(() => {
    const id = setTimeout(() => setI((v) => (v + 1) % slides.length), 4000);
    return () => clearTimeout(id);
  }, [i, slides.length]);

  return (
    <div className="absolute inset-0 bg-black">
      {slides.map((s, idx) => (
        <Image
          key={s.src}
          fill
          src={s.src}
          alt={s.alt}
          sizes="(min-width: 1024px) 58vw, 100vw"
          className={`${s.fit} transition-all duration-700 ${idx === i ? "scale-100 opacity-100" : "scale-95 opacity-0"}`}
        />
      ))}
      <div className="absolute bottom-4 left-4 flex gap-1.5">
        {slides.map((s, idx) => (
          <button
            key={s.src}
            type="button"
            aria-label={s.alt}
            onClick={() => setI(idx)}
            className={`h-1 transition-all duration-300 ${idx === i ? "w-8 bg-brand-green" : "w-3 bg-white/30"}`}
          />
        ))}
      </div>
    </div>
  );
}
