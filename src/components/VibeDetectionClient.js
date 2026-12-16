"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { Frame, Mono, PageHero, Section, SectionHeader, reveal } from "@/components/ui";
import { useCopy } from "@/i18n";

const APP_HIGHLIGHTS = [
  {
    title: "Device Connection and Event Calibration",
    bullets: [
      {
        title: "Scan device to connect via Bluetooth",
        description:
          "Connect your Livibe wristband via Bluetooth and sync it to your concert session in seconds. Once paired, your device is ready to capture every vibe and movement throughout the show.",
      },
      {
        title: "Tune the wristband for each concert",
        description:
          "Before the show begins, calibrate your wristband to optimize tracking for that specific concert. This ensures accurate data collection, tailored to the event, crowd energy, and your personal activity level.",
      },
    ],
    images: [
      "/vibe-detection-application/1.png",
      "/vibe-detection-application/2.png",
    ],
  },
  {
    title: "Live Vibe Tracking",
    bullets: [
      {
        title: "Real-time vibe score and activity data",
        description:
          "Vibe Score measures real-time concert engagement by combining “audience movement” and “HR response”",
      },
      {
        title: "Data collected by song",
        description:
          "Relive the concert song by song with detailed vibe breakdowns. Discover which track brought out your peak moment, and how your vibe shifted throughout the night.",
      },
    ],
    images: [
      "/vibe-detection-application/3.png",
      "/vibe-detection-application/4.png",
    ],
  },
  {
    title: "Concert Wrap with Social Media Sharing",
    bullets: [
      {
        title: "Concert activity wrap-up in a sociable format",
        description:
          "At the end of the show, unlock your personalized Concert Wrap\na beautifully designed recap of your vibe journey, top moments, and fan ranking, ready to revisit anytime.",
      },
      {
        title: "Social media sharing template",
        description:
          "Turn your concert energy into a shareable story. With ready-made social templates inspired by the Strava-style format, you can post your stats, fan ranking, and wildest moments directly to IG Stories.",
      },
    ],
    images: [
      "/vibe-detection-application/5.png",
      "/vibe-detection-application/6.png",
    ],
  },
  {
    title: "Concert Activity\nDeep Analytics",
    bullets: [
      {
        title: "In-depth activity analytics",
        description:
          "Dive deeper into your performance with detailed analytics across songs. Explore your Vibe Score trends, peak timestamps, heart rate zones, and movement intensity across the entire concert.",
      },
      {
        title: "HR, Movement, Calories in health-device grade",
        description:
          "Powered by precision-grade sensors, Livibe tracks heart rate, movement, and calories with health-device-level accuracy, ensuring reliable data even during high-intensity moments.",
      },
    ],
    images: [
      "/vibe-detection-application/7.png",
      "/vibe-detection-application/8.png",
    ],
  },
  {
    title: "Social Feed with\nLeaderboard & Badges",
    bullets: [
      {
        title: "Share your activities with friends on the feed",
        description:
          "Follow your friends, compare concert stats, and react to their vibe journey. See who went the wildest, who hit peak mode, and relive the night together through a shared feed.",
      },
      {
        title: "Leaderboard & Earn exclusive badges",
        description:
          "Compete with fellow fans and climb the leaderboard based on your Vibe Score. Unlock exclusive fan badges and prove you were among the most electrifying energy in the crowd.",
      },
    ],
    images: [
      "/vibe-detection-application/9.png",
      "/vibe-detection-application/10.png",
    ],
  },
];

const COLORS = ["#776AFF", "#46C7DE", "#CE56CF", "#21D285", "#FF6033"];

const SENSORS = [
  ["Motion", "Audience movement"],
  ["Heart rate", "HR response"],
  ["Vibe score", "Live engagement"],
  ["Link", "Bluetooth"],
];


const TH_HIGHLIGHTS = [
  {
    title: "การเชื่อมต่ออุปกรณ์และการปรับเทียบสำหรับงาน",
    bullets: [
      {
        title: "เชื่อมต่ออุปกรณ์ผ่าน Bluetooth",
        description:
          "ผู้ใช้สามารถเชื่อมต่อริสแบนด์ Livibe ผ่าน Bluetooth และเข้าร่วมเซสชันของคอนเสิร์ตได้ภายในไม่กี่วินาที เมื่อจับคู่เรียบร้อยแล้ว อุปกรณ์จะพร้อมบันทึกการเคลื่อนไหวและการมีส่วนร่วมตลอดการแสดง",
      },
      {
        title: "ปรับเทียบริสแบนด์ให้เหมาะกับแต่ละคอนเสิร์ต",
        description:
          "ก่อนเริ่มการแสดง ผู้ใช้สามารถปรับเทียบริสแบนด์เพื่อให้การตรวจจับมีความแม่นยำสูงสุดสำหรับคอนเสิร์ตนั้น ๆ ทำให้ได้ข้อมูลที่สอดคล้องกับลักษณะของงาน พลังของผู้ชม และระดับกิจกรรมของแต่ละบุคคล",
      },
    ],
  },
  {
    title: "ติดตามการมีส่วนร่วมแบบเรียลไทม์",
    bullets: [
      {
        title: "Vibe Score และข้อมูลกิจกรรมแบบเรียลไทม์",
        description:
          "Vibe Score เป็นตัวชี้วัดการมีส่วนร่วมในคอนเสิร์ตแบบเรียลไทม์ ซึ่งคำนวณจาก “การเคลื่อนไหวของผู้ชม” ร่วมกับ “การตอบสนองของอัตราการเต้นของหัวใจ”",
      },
      {
        title: "ข้อมูลแยกตามเพลง",
        description:
          "ผู้ใช้สามารถย้อนดูข้อมูลของคอนเสิร์ตได้ทีละเพลง เพื่อดูว่าเพลงใดสร้างช่วงเวลาที่มีส่วนร่วมสูงที่สุด และระดับการมีส่วนร่วมเปลี่ยนแปลงอย่างไรตลอดการแสดง",
      },
    ],
  },
  {
    title: "สรุปคอนเสิร์ตพร้อมแชร์ลงโซเชียลมีเดีย",
    bullets: [
      {
        title: "สรุปกิจกรรมคอนเสิร์ตในรูปแบบที่แชร์ได้",
        description:
          "เมื่อการแสดงจบลง ผู้ใช้จะได้รับ Concert Wrap ส่วนตัว\nซึ่งสรุปเส้นทางการมีส่วนร่วม ช่วงเวลาสำคัญ และอันดับในกลุ่มแฟนคลับ ในรูปแบบที่ออกแบบอย่างสวยงามและกลับมาดูได้ทุกเมื่อ",
      },
      {
        title: "เทมเพลตสำหรับแชร์ลงโซเชียลมีเดีย",
        description:
          "ผู้ใช้สามารถแชร์ประสบการณ์จากคอนเสิร์ตผ่านเทมเพลตสำเร็จรูปในรูปแบบเดียวกับ Strava ทั้งสถิติ อันดับในกลุ่มแฟนคลับ และช่วงเวลาที่น่าจดจำ ลงใน IG Stories ได้ทันที",
      },
    ],
  },
  {
    title: "การวิเคราะห์กิจกรรม\nคอนเสิร์ตเชิงลึก",
    bullets: [
      {
        title: "วิเคราะห์กิจกรรมอย่างละเอียด",
        description:
          "แสดงข้อมูลเชิงลึกของแต่ละเพลง ทั้งแนวโน้มของ Vibe Score ช่วงเวลาที่มีส่วนร่วมสูงสุด โซนอัตราการเต้นของหัวใจ และระดับความเข้มข้นของการเคลื่อนไหวตลอดทั้งคอนเสิร์ต",
      },
      {
        title: "อัตราการเต้นของหัวใจ การเคลื่อนไหว และการเผาผลาญพลังงาน ด้วยความแม่นยำระดับอุปกรณ์สุขภาพ",
        description:
          "ด้วยเซนเซอร์ที่มีความแม่นยำสูง Livibe สามารถติดตามอัตราการเต้นของหัวใจ การเคลื่อนไหว และการเผาผลาญพลังงานได้อย่างแม่นยำในระดับอุปกรณ์สุขภาพ แม้ในช่วงที่ผู้ชมมีกิจกรรมอย่างเข้มข้น",
      },
    ],
  },
  {
    title: "ฟีดโซเชียล\nอันดับและเหรียญรางวัล",
    bullets: [
      {
        title: "แบ่งปันกิจกรรมกับเพื่อนผ่านฟีด",
        description:
          "ผู้ใช้สามารถติดตามเพื่อน เปรียบเทียบสถิติจากคอนเสิร์ต และแสดงความรู้สึกต่อกิจกรรมของกันและกัน เพื่อร่วมย้อนรำลึกถึงประสบการณ์ในคืนนั้นไปด้วยกัน",
      },
      {
        title: "จัดอันดับและรับเหรียญรางวัลพิเศษ",
        description:
          "ผู้ใช้สามารถเปรียบเทียบอันดับกับแฟนเพลงคนอื่นตาม Vibe Score และปลดล็อกเหรียญรางวัลพิเศษ เพื่อแสดงถึงการมีส่วนร่วมที่โดดเด่นในงาน",
      },
    ],
  },
];

const COPY = {
  en: {
    crumbs: "Products",
    title: "Strava for",
    muted: "concert activity.",
    text: "An advanced sensor-enabled wristband that tracks motion and physiological signals to empower real-time fan engagement and generate concert insights.",
    sensors: SENSORS,
    appTitle: "Track it live.",
    appMuted: "Relive it after the show.",
    highlights: APP_HIGHLIGHTS,
    screen: "app screen",
  },
  th: {
    crumbs: "สินค้า",
    title: "Strava สำหรับ",
    muted: "กิจกรรมคอนเสิร์ต",
    text: "ริสแบนด์ที่ติดตั้งเซนเซอร์ตรวจจับการเคลื่อนไหวและสัญญาณทางสรีรวิทยา เพื่อสร้างการมีส่วนร่วมของแฟนเพลงแบบเรียลไทม์ และสร้างข้อมูลเชิงลึกของคอนเสิร์ต",
    sensors: [
      ["การเคลื่อนไหว", "Audience movement"],
      ["อัตราการเต้นของหัวใจ", "HR response"],
      ["Vibe Score", "Live engagement"],
      ["การเชื่อมต่อ", "Bluetooth"],
    ],
    appTitle: "ติดตามได้ระหว่างการแสดง",
    appMuted: "และย้อนดูได้หลังจบงาน",
    highlights: APP_HIGHLIGHTS.map((item, i) => ({ ...item, ...TH_HIGHLIGHTS[i] })),
    screen: "หน้าจอแอป",
  },
};

export default function VibeDetectionClient() {
  const t = useCopy(COPY);
  return (
    <main className="w-full text-white">
      <PageHero
        crumbs={[{ label: t.crumbs, href: "/products" }, { label: "Vibe Detection" }]}
        eyebrow="Vibe Detection Wristband"
        title={t.title}
        muted={t.muted}
        aside={<WristbandHero />}
      >
        {t.text}
      </PageHero>

      <div className="border-b border-white/10">
        <div className="mx-auto grid max-w-7xl grid-cols-2 md:grid-cols-4">
          {t.sensors.map(([k, v], i) => (
            <div
              key={k}
              className={`border-white/10 px-6 py-8 ${i % 2 ? "" : "border-r"} ${i < 2 ? "border-b md:border-b-0" : ""} md:border-r md:last:border-r-0`}
            >
              <Mono>{String(i + 1).padStart(2, "0")} / {v}</Mono>
              <div className="mt-3 text-xl font-medium sm:text-2xl">{k}</div>
            </div>
          ))}
        </div>
      </div>

      <Section>
        <SectionHeader
          eyebrow="App experience"
          title={t.appTitle}
          muted={t.appMuted}
        />
        <div className="space-y-24 lg:space-y-32">
          {t.highlights.map((item, index) => {
            const color = COLORS[index % COLORS.length];
            return (
              <motion.div
                key={item.images[0]}
                variants={reveal}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, amount: 0.2 }}
                className="grid items-center gap-12 lg:grid-cols-12"
              >
                <div className={`lg:col-span-6 ${index % 2 ? "lg:order-2" : ""}`}>
                  <Mono>
                    {String(index + 1).padStart(2, "0")} / {String(APP_HIGHLIGHTS.length).padStart(2, "0")}
                  </Mono>
                  <h3 className="mt-4 whitespace-pre-line text-3xl font-medium leading-tight tracking-tight sm:text-4xl">
                    {item.title}
                  </h3>
                  <div className="mt-10 divide-y divide-white/10 border-y border-white/10">
                    {item.bullets.map((b) => (
                      <div key={b.title} className="flex gap-4 py-6">
                        <span
                          className="mt-2 size-1.5 shrink-0 rotate-45"
                          style={{ backgroundColor: color, boxShadow: `0 0 8px ${color}` }}
                        />
                        <div>
                          <div className="text-lg text-white">{b.title}</div>
                          <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-white/55 sm:text-base">
                            {b.description}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className={`lg:col-span-6 ${index % 2 ? "lg:order-1" : ""}`}>
                  <Frame className="relative overflow-hidden px-4 py-10 sm:px-10">
                    <div
                      className="pointer-events-none absolute left-1/2 top-1/2 size-80 -translate-x-1/2 -translate-y-1/2 rounded-full opacity-30 blur-[100px]"
                      style={{ backgroundColor: color }}
                    />
                    <div
                      className="pointer-events-none absolute inset-0 opacity-[0.06]"
                      style={{
                        backgroundImage:
                          "linear-gradient(#fff 1px, transparent 1px), linear-gradient(90deg, #fff 1px, transparent 1px)",
                        backgroundSize: "36px 36px",
                      }}
                    />
                    <div className="relative flex items-end justify-center gap-3 sm:gap-6">
                      {item.images.map((src, i) => (
                        <div
                          key={src}
                          className={`relative h-[300px] w-[42%] max-w-[200px] sm:h-[420px] ${i === 1 ? "sm:-translate-y-6" : ""}`}
                        >
                          <Image
                            fill
                            src={src}
                            alt={`${item.title.replace("\n", " ")} ${t.screen} ${i + 1}`}
                            sizes="200px"
                            className="object-contain drop-shadow-2xl"
                          />
                        </div>
                      ))}
                    </div>
                  </Frame>
                </div>
              </motion.div>
            );
          })}
        </div>
      </Section>

    </main>
  );
}

function WristbandHero() {
  return (
    <div className="relative h-[300px] sm:h-[380px] lg:h-[420px]">
      <div className="pointer-events-none absolute left-1/2 top-1/2 size-72 -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-pink/30 blur-[90px]" />
      <motion.div
        className="absolute inset-0"
        animate={{ y: [0, -10, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      >
        <Image
          fill
          priority
          src="/products/Vibe-Detection-FrontBack.png"
          alt="Vibe Detection Wristband, front and back"
          sizes="(min-width: 1024px) 40vw, 100vw"
          className="object-contain"
        />
      </motion.div>
      <div className="absolute bottom-2 left-0 flex items-center gap-2">
        <span className="size-1.5 animate-pulse rounded-full bg-brand-pink" />
        <Mono className="text-white/60">Sensing · motion + HR</Mono>
      </div>
    </div>
  );
}
