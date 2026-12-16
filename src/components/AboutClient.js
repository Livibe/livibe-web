"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { CtaBand, Frame, Mono, PageHero, Section, SectionHeader, reveal } from "@/components/ui";
import { useCopy } from "@/i18n";

const TEAM = [
  {
    name: "Apicha (Japan) Junyathanakron",
    role: "CEO & Co-Founder",
    summary:
      "Experience in hardware development, software and firmware engineering for IoT connectivity and infrared communication",
    imageProfile: "/team/japan.png",

    accent: "from-[#776AFF] to-[#46C7DE]",
    orbFrom: "#776AFF",
    orbTo: "#46C7DE",
    initials: "AJ",
    linkedinUrl: "https://www.linkedin.com/in/apicha-junyatanakron-3b76a3207",
  },
  {
    name: "Trong (Muan) Longsomboon",
    role: "Chairman & Co-Founder",
    summary:
      "Experience in business transformation and corporate innovation, including worked in Venture Builder & Venture Capital",
    imageProfile: "/team/muan.jpg",
    accent: "from-[#FF6033] to-[#CE56CF]",
    orbFrom: "#FF6033",
    orbTo: "#CE56CF",
    initials: "TL",
    linkedinUrl: "https://www.linkedin.com/in/trong-muan-longsomboon",
  },
  {
    name: "Tonkla (Kla) Wongpinijwardom",
    role: "Head of Sales",
    summary: "Experience in sales and business development in service industries, specializing in client relations and strategic growth",
    imageProfile: "/team/tonkla.jpg",
    accent: "from-[#7FD161] to-[#6DC095]",
    orbFrom: "#7FD161",
    orbTo: "#6DC095",
    initials: "TK",
    linkedinUrl:
      "https://www.linkedin.com/in/tonkla-wongpinijwarodom-34815528a",
  },
  {
    name: "Shinarach (Teo) Jirabovonvisut",
    role: "Head of Operations",
    // summary: "Experienced in large-scale live event operations and technical production, specializing in lighting systems and immersive effects. Directed on-site execution and managed large crew teams, ensuring seamless and high-quality audience experiences.",
    summary: "Experience in large-scale live event operations, technical production, lighting systems, immersive effects, and crew management",
    imageProfile: "/team/teo.jpg",
    accent: "from-[#EE5B67] to-[#EE5B67]",
    orbFrom: "#EE5B67",
    orbTo: "#6DC095",
    initials: "SJ",
  },
];

const PILLARS = [
  {
    title: "Immersive hardware",
    text: "Wearables, transmitters and control software we design and build ourselves.",
    color: "#46C7DE",
  },
  {
    title: "Active audiences",
    text: "Fans don't just watch the show. They take part in it, in real time.",
    color: "#776AFF",
  },
  {
    title: "Shared moments",
    text: "Movement, emotion and energy synchronized across the whole crowd.",
    color: "#CE56CF",
  },
];

const COPY = {
  en: {
    hero: ["We build immersive", "live event experiences.", "We shape the future of live event experiences through immersive hardware technology."],
    what: ["The crowd", "is the canvas."],
    whatText: "Our platform empowers audiences to actively engage in live performances, synchronizing movement, emotion, and energy to transform events into unforgettable shared moments.",
    pillars: PILLARS,
    team: ["The people", "behind the lights."],
    summaries: TEAM.map((m) => m.summary),
  },
  th: {
    hero: ["เราสร้างประสบการณ์", "อีเวนต์แบบ Immersive", "เรามุ่งพัฒนาอนาคตของประสบการณ์ในงานแสดงสด ด้วยเทคโนโลยีฮาร์ดแวร์แบบ Immersive"],
    what: ["ผู้ชม", "คือผืนผ้าใบของการแสดง"],
    whatText: "แพลตฟอร์มของเราช่วยให้ผู้ชมมีส่วนร่วมกับการแสดงสดได้อย่างแท้จริง ด้วยการเชื่อมโยงการเคลื่อนไหว อารมณ์ และพลังของผู้ชมเข้าด้วยกัน เพื่อเปลี่ยนงานแต่ละครั้งให้เป็นช่วงเวลาที่ทุกคนจดจำร่วมกัน",
    pillars: [
      { title: "ฮาร์ดแวร์แบบ Immersive", text: "อุปกรณ์สวมใส่ ตัวส่งสัญญาณ และซอฟต์แวร์ควบคุม ที่ทีมของเราออกแบบและพัฒนาขึ้นเอง" },
      { title: "ผู้ชมที่มีส่วนร่วม", text: "ผู้ชมไม่ได้เป็นเพียงผู้รับชม แต่เป็นส่วนหนึ่งของการแสดงแบบเรียลไทม์" },
      { title: "ช่วงเวลาที่จดจำร่วมกัน", text: "การเคลื่อนไหว อารมณ์ และพลังของผู้ชมที่ประสานกันทั่วทั้งสถานที่จัดงาน" },
    ],
    team: ["ทีมงาน", "ผู้อยู่เบื้องหลังแสง"],
    summaries: [
      "มีประสบการณ์ด้านการพัฒนาฮาร์ดแวร์ ซอฟต์แวร์ และเฟิร์มแวร์ สำหรับการเชื่อมต่อ IoT และการสื่อสารด้วยสัญญาณอินฟราเรด",
      "มีประสบการณ์ด้านการปรับเปลี่ยนองค์กรและนวัตกรรมองค์กร รวมถึงการทำงานในธุรกิจ Venture Builder และ Venture Capital",
      "มีประสบการณ์ด้านการขายและการพัฒนาธุรกิจในอุตสาหกรรมบริการ โดยเชี่ยวชาญด้านการดูแลลูกค้าและการเติบโตเชิงกลยุทธ์",
      "มีประสบการณ์ด้านการบริหารงานอีเวนต์ขนาดใหญ่ งานโปรดักชันด้านเทคนิค ระบบแสง เอฟเฟกต์แบบ Immersive และการบริหารทีมงาน",
    ],
  },
};

export default function AboutClient() {
  const t = useCopy(COPY);
  return (
    <main className="w-full text-white">
      <PageHero eyebrow="About us" title={t.hero[0]} muted={t.hero[1]}>
        {t.hero[2]}
      </PageHero>

      <Section>
        <div className="grid gap-12 lg:grid-cols-12">
          <motion.div variants={reveal} className="lg:col-span-5">
            <SectionHeader eyebrow="What we do" title={t.what[0]} muted={t.what[1]} />
          </motion.div>
          <motion.p
            variants={reveal}
            className="text-xl leading-relaxed text-white/75 sm:text-2xl lg:col-span-7 lg:pb-14 lg:pt-14"
          >
            {t.whatText}
          </motion.p>
        </div>
        <motion.div
          variants={reveal}
          className="grid gap-px overflow-hidden border border-white/10 bg-white/10 md:grid-cols-3"
        >
          {t.pillars.map((p, i) => (
            <div key={p.title} className="bg-black p-8">
              <div className="flex items-center gap-3">
                <Mono>{String(i + 1).padStart(2, "0")}</Mono>
                <span
                  className="size-1.5 rotate-45"
                  style={{ backgroundColor: PILLARS[i].color, boxShadow: `0 0 10px ${PILLARS[i].color}` }}
                />
              </div>
              <h3 className="mt-8 text-xl font-medium">{p.title}</h3>
              <p className="mt-3 text-sm leading-relaxed text-white/55">{p.text}</p>
            </div>
          ))}
        </motion.div>
      </Section>

      <Section className="border-t border-white/10">
        <SectionHeader eyebrow="Team" title={t.team[0]} muted={t.team[1]} />
        <div className="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-4">
          {TEAM.map((m, i) => (
            <motion.div key={m.name} variants={reveal} className="group">
              <Frame className="p-1.5">
                <div className="relative aspect-4/5 overflow-hidden bg-white/5">
                  <Image
                    fill
                    src={m.imageProfile}
                    alt={m.name}
                    sizes="(min-width: 1024px) 25vw, (min-width: 640px) 50vw, 100vw"
                    className="object-cover transition duration-700 group-hover:scale-105"
                  />
                  <div
                    className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 opacity-0 mix-blend-screen transition-opacity duration-700 group-hover:opacity-50"
                    style={{ background: `linear-gradient(to top, ${m.orbFrom}, transparent)` }}
                  />
                  <div className="absolute left-3 top-3">
                    <Mono className="text-white/70">{String(i + 1).padStart(2, "0")}</Mono>
                  </div>
                </div>
              </Frame>
              <Mono className="mt-6 block">{m.role}</Mono>
              <h3 className="mt-2 text-lg font-medium">{m.name}</h3>
              <p className="mt-3 text-sm leading-relaxed text-white/55">{t.summaries[i]}</p>
              {m.linkedinUrl && (
                <a
                  href={m.linkedinUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-4 inline-flex items-center gap-2 text-sm text-white/60 transition-colors hover:text-white"
                >
                  <LinkedInIcon />
                  LinkedIn
                </a>
              )}
            </motion.div>
          ))}
        </div>
      </Section>

      <CtaBand />
    </main>
  );
}

function LinkedInIcon() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="currentColor"
      xmlns="http://www.w3.org/2000/svg"
      className="text-current"
    >
      <path d="M4.98 3.5C4.98 4.88 3.87 6 2.5 6S0 4.88 0 3.5 1.12 1 2.5 1 4.98 2.12 4.98 3.5zM0.5 24h4V7.98h-4V24zM8 7.98h3.8v2.19h.05c.53-1 1.82-2.19 3.74-2.19C19.6 7.98 24 10.17 24 16.03V24h-4v-7.05c0-1.68-.03-3.84-2.34-3.84-2.34 0-2.7 1.83-2.7 3.72V24H8V7.98z" />
    </svg>
  );
}
