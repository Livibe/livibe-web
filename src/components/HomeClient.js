"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { motion } from "framer-motion";
import ContactForm from "@/components/ContactForm";
import IRBeamCanvas from "@/components/home/IRBeamCanvas";
import HeroWristband from "@/components/home/HeroWristband";
import SystemLayers from "@/components/home/SystemLayers";
import EffectViewer from "@/components/home/EffectViewer";
import {
  ArrowLink,
  Eyebrow,
  Frame,
  SectionHeader,
  reveal,
  stagger,
} from "@/components/ui";
import { project } from "@/data/project";
import YouTubeLoop from "@/components/YouTubeLoop";
import Faq from "@/components/home/Faq";
import UseCases from "@/components/home/UseCases";
import { useCopy, useHref } from "@/i18n";

const PRODUCTS = [
  {
    tag: "LED Devices",
    image: "/products/Wristband LED 8 LED.png",
    // The card alternates between both wristbands (auto, and on hover).
    images: [
      { src: "/products/Wristband LED 8 LED.png", label: "8 LED" },
      { src: "/products/Wristband LED 2 LED.png", label: "2 LED" },
    ],
    href: "/products#led-devices",
    glow: "#46C7DE",
  },
  {
    tag: "Signal Beam",
    image: "/products/Broadcaster_transparent.png",
    href: "/products#signal",
    bright: true,
    glow: "#776AFF",
  },
  {
    tag: "Console",
    image: "/products/Simulator_1.png",
    href: "/products#signal",
    mask: true,
    glow: "#21D285",
  },
  {
    tag: "New",
    image: "/products/Vibe-Detection-Front.png",
    href: "/products/vibe-detection",
    glow: "#CE56CF",
  },
];

const COPY = {
  en: {
    h1: ["Ignite the crowd.", "Light up moments."],
    h1Seo: " Livibe LED wristbands and immersive concert lighting.",
    lead: "Synchronized LED wristbands driven by infrared signal beams. Every person in the audience becomes a pixel of the show.",
    plan: "Plan your show",
    how: "See how it works",
    hint: "Move to aim the beam · Click to fire a cue",
    hardware: {
      title: "Built for the crowd.",
      muted: "Engineered in-house.",
      all: "All products",
    },
    products: [
      {
        title: "LED Wristbands",
        text: "2-LED and 8-LED wristbands, LED sticks and venue fixtures with millions of colors.",
      },
      {
        title: "IR Transmitters",
        text: "Broadcasters and IR moving heads that send cues to every zone of the venue.",
      },
      {
        title: "Livibe Console",
        text: "Design and simulate crowd effects, fully compatible with GrandMA.",
      },
      {
        title: "Vibe Detection",
        text: "A wristband that senses audience movement for real-time interaction and insights.",
      },
    ],
    projects: { title: "Our projects." },
    contact: {
      title: "Let's light up",
      muted: "your next show.",
      text: "Tell us about your concert, festival or brand event. We'll get back to you with a plan for lighting up your audience.",
    },
  },
  th: {
    h1: ["จุดประกายพลังผู้ชม", "เติมแสงให้ทุกช่วงเวลา"],
    h1Seo: " ริสแบนด์ LED และระบบแสงสำหรับคอนเสิร์ตแบบ Immersive จาก Livibe",
    lead: "ริสแบนด์ LED ของเราทำงานพร้อมกันผ่านสัญญาณอินฟราเรด ทำให้ผู้ชมทุกคนเป็นส่วนหนึ่งของการแสดง เสมือนเป็นพิกเซลหนึ่งบนเวที",
    plan: "ปรึกษาการจัดงาน",
    how: "ดูการทำงานของระบบ",
    hint: "เลื่อนเมาส์เพื่อกำหนดทิศทางลำแสง · คลิกเพื่อส่งคิว",
    hardware: {
      title: "ฮาร์ดแวร์สำหรับผู้ชม",
      muted: "ออกแบบและพัฒนาโดยทีม Livibe",
      all: "ดูสินค้าทั้งหมด",
    },
    products: [
      {
        title: "ริสแบนด์ LED",
        text: "ริสแบนด์รุ่น 2 LED และ 8 LED รวมถึง LED Stick และอุปกรณ์สำหรับติดตั้งในสถานที่จัดงาน แสดงผลได้หลายล้านสี",
      },
      {
        title: "ตัวส่งสัญญาณ IR",
        text: "Broadcaster และ IR Moving Head สำหรับส่งคำสั่งแสงไปยังทุกโซนภายในสถานที่จัดงาน",
      },
      {
        title: "Livibe Console",
        text: "ซอฟต์แวร์สำหรับออกแบบและจำลองเอฟเฟกต์แสงบนผู้ชม รองรับการทำงานร่วมกับ GrandMA อย่างสมบูรณ์",
      },
      {
        title: "Vibe Detection",
        text: "ริสแบนด์ที่ตรวจจับการเคลื่อนไหวของผู้ชม เพื่อวัดการมีส่วนร่วมแบบเรียลไทม์และวิเคราะห์ข้อมูลเชิงลึก",
      },
    ],
    projects: { title: "ผลงานของเรา" },
    contact: {
      title: "ให้เราร่วมสร้างสรรค์",
      muted: "งานครั้งต่อไปของท่าน",
      text: "กรุณาแจ้งรายละเอียดเกี่ยวกับคอนเสิร์ต เทศกาล หรืออีเวนต์ของท่าน ทีมงานจะติดต่อกลับพร้อมนำเสนอแผนการจัดแสงที่เหมาะสมกับผู้ชมของท่าน",
    },
  },
};

// Cross-fades between product images every few seconds; hovering the card
// (the parent `group`) jumps to the next one right away.
function ProductCycle({ images, alt }) {
  const [index, setIndex] = useState(0);
  const [hovered, setHovered] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const card = ref.current?.closest(".group");
    if (!card) return undefined;
    const enter = () => {
      setHovered(true);
      setIndex((i) => (i + 1) % images.length);
    };
    const leave = () => setHovered(false);
    card.addEventListener("mouseenter", enter);
    card.addEventListener("mouseleave", leave);
    return () => {
      card.removeEventListener("mouseenter", enter);
      card.removeEventListener("mouseleave", leave);
    };
  }, [images.length]);

  useEffect(() => {
    if (hovered) return undefined;
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    if (reduce) return undefined;
    const id = setInterval(
      () => setIndex((i) => (i + 1) % images.length),
      3000,
    );
    return () => clearInterval(id);
  }, [hovered, images.length]);

  return (
    <div ref={ref} className="absolute inset-0">
      {images.map((img, k) => (
        <Image
          key={img.src}
          src={img.src}
          alt={`${alt} · ${img.label}`}
          fill
          sizes="(min-width: 1024px) 25vw, 50vw"
          className={`object-contain transition-all duration-700 group-hover:scale-105 ${k === index ? "opacity-100" : "scale-95 opacity-0"}`}
        />
      ))}
      <div className="absolute -bottom-5 left-1/2 flex -translate-x-1/2 gap-3 font-mono text-[10px] tracking-[0.18em] uppercase">
        {images.map((img, k) => (
          <span
            key={img.label}
            className={`transition-colors duration-500 ${k === index ? "text-white/80" : "text-white/25"}`}
          >
            {img.label}
          </span>
        ))}
      </div>
    </div>
  );
}

export default function HomeClient() {
  const t = useCopy(COPY);
  const to = useHref();
  const marquee = project.map((p) => p.title.replace("\n", " "));

  return (
    <main className="w-full text-white">
      {/* --- HERO --------------------------------------------------------- */}
      <section className="relative h-svh min-h-[640px] w-full cursor-crosshair overflow-hidden bg-black select-none">
        <IRBeamCanvas className="absolute inset-0" />
        <div className="pointer-events-none absolute inset-0 bg-linear-to-t from-black via-black/40 to-transparent md:bg-linear-to-r md:from-black md:via-black/55 md:to-transparent" />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-black to-transparent" />

        <motion.div
          initial="hidden"
          animate="visible"
          variants={{
            hidden: {},
            visible: {
              transition: { staggerChildren: 0.12, delayChildren: 0.2 },
            },
          }}
          className="relative z-10 mx-auto flex h-full max-w-7xl flex-col justify-end px-6 pt-24 pb-16 md:justify-center md:pb-0"
        >
          <motion.div variants={reveal}>
            <Eyebrow>Immersive crowd technology</Eyebrow>
          </motion.div>
          <motion.h1
            variants={reveal}
            className="mt-6 max-w-3xl text-5xl leading-[1.05] font-medium tracking-tight sm:text-7xl"
          >
            <span className="block sm:whitespace-nowrap">{t.h1[0]}</span>
            <span className="block text-white/45 sm:whitespace-nowrap">
              {t.h1[1]}
            </span>
            <span className="sr-only">{t.h1Seo}</span>
          </motion.h1>
          <motion.p
            variants={reveal}
            className="mt-6 max-w-md text-base leading-relaxed text-white/65 sm:text-lg"
          >
            {t.lead}
          </motion.p>
          {/* The wristband sits right above "See how it works" and reacts to each cue */}
          <motion.div variants={reveal} className="mt-6 sm:mt-8">
            <HeroWristband />
          </motion.div>
          <motion.div
            variants={reveal}
            className="mt-6 flex flex-wrap items-center gap-6 sm:mt-8"
          >
            <a
              href="#contact"
              className="rounded-full bg-white px-6 py-3 text-sm font-medium text-black transition hover:bg-white/85"
            >
              {t.plan}
            </a>
            <ArrowLink href="#system">{t.how}</ArrowLink>
          </motion.div>
          <motion.p
            variants={reveal}
            className="mt-12 hidden font-mono text-[10px] tracking-[0.2em] text-white/35 uppercase md:block"
          >
            {t.hint}
          </motion.p>
        </motion.div>
      </section>

      {/* --- MARQUEE ------------------------------------------------------ */}
      <section className="border-y border-white/10 py-6">
        <div className="mx-auto flex max-w-7xl items-center gap-8 px-6">
          <span className="shrink-0 font-mono text-[10px] tracking-[0.2em] text-white/40 uppercase">
            Live at
          </span>
          <div className="relative flex-1 overflow-hidden [mask-image:linear-gradient(to_right,transparent,black_10%,black_90%,transparent)]">
            <div className="animate-marquee flex w-max gap-12">
              {[...marquee, ...marquee].map((name, i) => (
                <span
                  key={`${name}-${i}`}
                  className="flex items-center gap-12 font-mono text-xs tracking-[0.15em] whitespace-nowrap text-white/60 uppercase"
                >
                  {name}
                  <span className="size-1 rotate-45 bg-white/30" />
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      <SystemLayers />

      {/* --- PRODUCTS ----------------------------------------------------- */}
      <motion.section
        id="products"
        className="mx-auto max-w-7xl px-6 py-28 lg:py-36"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.15 }}
        variants={stagger}
      >
        <SectionHeader
          eyebrow="Hardware"
          title={t.hardware.title}
          muted={t.hardware.muted}
          action={<ArrowLink href="/products">{t.hardware.all}</ArrowLink>}
        />
        <div className="grid gap-px overflow-hidden rounded-2xl border border-white/10 bg-white/10 sm:grid-cols-2 lg:grid-cols-4">
          {PRODUCTS.map((p, i) => (
            <motion.a
              key={p.tag}
              href={to(p.href)}
              variants={reveal}
              className="group relative flex flex-col bg-black p-6"
            >
              <div className="flex items-center justify-between font-mono text-[10px] tracking-[0.18em] text-white/45 uppercase">
                <span>
                  {String(i + 1).padStart(2, "0")} / {p.tag}
                </span>
                <span className="transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5">
                  ↗
                </span>
              </div>
              <div className="relative my-8 h-48">
                <div
                  className="absolute inset-6 rounded-full opacity-20 blur-3xl transition-opacity duration-700 group-hover:opacity-60"
                  style={{ backgroundColor: p.glow }}
                />
                {p.images ? (
                  <ProductCycle images={p.images} alt={t.products[i].title} />
                ) : (
                  <Image
                    src={p.image}
                    alt={t.products[i].title}
                    fill
                    sizes="(min-width: 1024px) 25vw, 50vw"
                    className={`object-contain transition-transform duration-700 group-hover:scale-105 ${p.bright ? "brightness-150" : ""} ${p.mask ? "[mask-image:radial-gradient(closest-side,black_65%,transparent)]" : ""}`}
                  />
                )}
              </div>
              <h3 className="text-xl font-medium">{t.products[i].title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-white/55">
                {t.products[i].text}
              </p>
            </motion.a>
          ))}
        </div>
      </motion.section>

      <UseCases />

      <EffectViewer />

      {/* --- PROJECTS ----------------------------------------------------- */}
      <motion.section
        id="cases"
        className="mx-auto max-w-7xl px-6 py-28 lg:py-36"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.1 }}
        variants={stagger}
      >
        <SectionHeader eyebrow="Projects" title={t.projects.title} />
        <motion.div variants={reveal}>
          <Frame className="p-2">
            <div className="relative aspect-video overflow-hidden">
              <YouTubeLoop poster="/showcase-poster.jpg" />
              <div className="pointer-events-none absolute top-4 left-4 flex items-center gap-2 bg-black/60 px-2.5 py-1.5 font-mono text-[10px] tracking-[0.18em] text-white/85 uppercase backdrop-blur-sm">
                <span className="size-1.5 animate-pulse rounded-full bg-red-500" />
                Showcase reel
              </div>
            </div>
          </Frame>
        </motion.div>

        <div className="mt-16 grid grid-cols-2 gap-x-6 gap-y-12 lg:grid-cols-3">
          {project.slice(0, 9).map((p, i) => (
            <motion.div
              variants={reveal}
              key={`${p.title}-${i}`}
              className="group"
            >
              <div className="relative aspect-4/3 overflow-hidden rounded-xl border border-white/10">
                <Image
                  fill
                  src={p.image}
                  alt={p.title}
                  sizes="(min-width: 1024px) 33vw, 50vw"
                  className="object-cover opacity-80 grayscale-[35%] transition duration-700 group-hover:scale-105 group-hover:opacity-100 group-hover:grayscale-0"
                />
              </div>
              <div className="mt-4 flex items-center gap-3 font-mono text-[10px] tracking-[0.18em] text-white/40 uppercase">
                <span>{p.client}</span>
                <span className="h-px flex-1 bg-white/10" />
                <span>{p.date}</span>
              </div>
              <div className="mt-2 text-sm font-medium whitespace-pre-line text-white sm:text-lg">
                {p.title}
              </div>
            </motion.div>
          ))}
        </div>
      </motion.section>

      <Faq />

      {/* --- CONTACT ------------------------------------------------------ */}
      <motion.section
        id="contact"
        className="relative overflow-hidden border-t border-white/10"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        variants={stagger}
      >
        <div className="bg-brand-purple/25 pointer-events-none absolute top-0 left-1/2 h-[480px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[140px]" />
        <div className="relative mx-auto grid max-w-7xl gap-12 px-6 py-28 lg:grid-cols-12 lg:py-36">
          <div className="lg:col-span-5">
            <motion.div variants={reveal}>
              <Eyebrow>Contact</Eyebrow>
            </motion.div>
            <motion.h2
              variants={reveal}
              className="mt-6 text-4xl leading-[1.1] font-medium tracking-tight sm:text-5xl"
            >
              {t.contact.title}
              <br />
              <span className="text-white/45">{t.contact.muted}</span>
            </motion.h2>
            <motion.p variants={reveal} className="mt-6 max-w-md text-white/60">
              {t.contact.text}
            </motion.p>
          </div>
          <motion.div variants={reveal} className="lg:col-span-7">
            <ContactForm />
          </motion.div>
        </div>
      </motion.section>
    </main>
  );
}
