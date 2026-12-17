"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useTransform,
} from "framer-motion";
import { Eyebrow, reveal, stagger } from "@/components/ui";
import Wristband3D from "@/components/home/Wristband3D";
import { useCopy } from "@/i18n";

const STEPS = [
  {
    key: "design",
    verb: "Design",
    product: "Livibe Console",
    text: "Lighting designers build cues and effects in Livibe Console, fully compatible with GrandMA.",
    color: "#21D285",
  },
  {
    key: "transmit",
    verb: "Transmit",
    product: "Signal Beam",
    text: "IR moving heads and broadcasters beam each cue across the venue, zone by zone.",
    color: "#776AFF",
  },
  {
    key: "light",
    verb: "Light up",
    product: "LED Wristbands",
    text: "Every wristband receives the same cue, so the whole audience lights up together.",
    color: "#46C7DE",
  },
];

// 0..1 position of v between a and b (clamped).
const ramp = (v, a, b) => Math.min(1, Math.max(0, (v - a) / (b - a)));

// Scroll progress where each step starts.
const STEP_AT = [0, 0.22, 0.44];

// Split-open: once step 3 reaches OPEN_AT the wristband finishes opening by
// itself (scrolling can only open it further, never close it). Anyone who
// reaches HOLD_AT, the end of the pinned view, before it has finished opening
// is paused right there until it has.
const OPEN_AT = 0.6;
const HOLD_AT = 0.95;
const OPEN_SECONDS = 1.4;

const COPY = {
  en: {
    title: "One signal.",
    muted: "Every wristband in sync.",
    text: "From the lighting desk to every wrist in the room, Livibe is a complete pipeline for crowd lighting, built and run by our own team.",
    steps: STEPS,
  },
  th: {
    title: "สัญญาณเดียว",
    muted: "ริสแบนด์ทุกชิ้นทำงานพร้อมกัน",
    text: "ตั้งแต่โต๊ะควบคุมแสงไปจนถึงข้อมือของผู้ชมทุกคน Livibe เป็นระบบแสงสำหรับผู้ชมแบบครบวงจร ที่ทีมงานของเราพัฒนาและดูแลเองทั้งหมด",
    steps: [
      {
        verb: "ออกแบบ",
        product: "Livibe Console",
        text: "นักออกแบบแสงสร้างคิวและเอฟเฟกต์ผ่าน Livibe Console ซึ่งรองรับการทำงานร่วมกับ GrandMA อย่างสมบูรณ์",
      },
      {
        verb: "ส่งสัญญาณ",
        product: "Signal Beam",
        text: "IR Moving Head และ Broadcaster ส่งคำสั่งของแต่ละคิวไปยังผู้ชมทั่วสถานที่จัดงาน และกำหนดได้เป็นรายโซน",
      },
      {
        verb: "แสดงผล",
        product: "ริสแบนด์ LED",
        text: "ริสแบนด์ทุกชิ้นได้รับคิวเดียวกัน ทำให้แสงของผู้ชมทั้งหมดเปลี่ยนไปพร้อมกัน",
      },
    ],
  },
};

function PlaneLabel({ index, title }) {
  return (
    <div className="absolute top-3 left-4 font-mono text-[10px] tracking-[0.18em] text-white/70 uppercase">
      {String(index + 1).padStart(2, "0")} · {title}
    </div>
  );
}

function SignalPlane() {
  return (
    <svg viewBox="0 0 400 300" className="absolute inset-0 h-full w-full">
      {[0, 1, 2, 3, 4].map((k) => (
        <path
          key={k}
          d={`M 20 ${150 + (k - 2) * 8} ${Array.from({ length: 19 }, (_, i) => {
            const x = 20 + (i + 1) * 20;
            const y =
              150 + (k - 2) * (8 + i * 3.2) + Math.sin(i * 1.2 + k) * (4 + i);
            return `L ${x} ${y.toFixed(1)}`;
          }).join(" ")}`}
          fill="none"
          stroke="#776AFF"
          strokeWidth="1.2"
          strokeDasharray="6 8"
          className="animate-signal"
          style={{ animationDelay: `${k * -0.3}s`, opacity: 0.5 + k * 0.1 }}
        />
      ))}
      <circle cx="20" cy="150" r="5" fill="#fff" />
      <circle
        cx="20"
        cy="150"
        r="14"
        fill="none"
        stroke="#fff"
        strokeOpacity="0.4"
      />
    </svg>
  );
}

function CrowdPlane() {
  const cols = 16;
  const rows = 10;
  const colors = ["#46C7DE", "#776AFF", "#A500FF", "#CE56CF"];
  return (
    <>
      <div
        className="absolute inset-x-6 top-10 bottom-6 grid place-items-center opacity-60"
        style={{ gridTemplateColumns: `repeat(${cols}, 1fr)` }}
      >
        {Array.from({ length: cols * rows }, (_, i) => {
          const c = i % cols;
          const r = Math.floor(i / cols);
          return (
            <span
              key={i}
              className="animate-crowd size-1.5 rounded-full"
              style={{
                backgroundColor: colors[(c + r) % colors.length],
                animationDelay: `${(c * 0.09 + r * 0.05).toFixed(2)}s`,
              }}
            />
          );
        })}
      </div>
      <div className="bg-brand-cyan/30 absolute top-1/2 left-1/2 size-40 -translate-x-1/2 -translate-y-1/2 rounded-full blur-3xl" />
      <Image
        src="/products/Wristband LED 8 LED.png"
        alt="Livibe LED wristband"
        fill
        sizes="420px"
        className="object-contain p-12 drop-shadow-[0_0_30px_rgba(70,199,222,0.45)]"
      />
    </>
  );
}

const PLANES = [
  {
    title: "Console",
    body: (
      <Image
        src="/products/Simulator_1.png"
        alt="Livibe Console venue simulator"
        fill
        sizes="420px"
        className="object-cover opacity-90"
      />
    ),
  },
  { title: "IR signal", body: <SignalPlane /> },
  { title: "Crowd · LED wristbands", body: <CrowdPlane /> },
];

export default function SystemLayers() {
  const t = useCopy(COPY);
  const sectionRef = useRef(null);
  const [active, setActive] = useState(0);

  // The section is pinned (sticky) while the page scrolls through it.
  // Steps 1 and 2 take a quarter of the scroll each; step 3 takes the rest,
  // during which the wristband splits open to show what is inside. Then the
  // page continues to the following section.
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start start", "end end"],
  });
  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setActive(v < STEP_AT[1] ? 0 : v < STEP_AT[2] ? 1 : 2);
  });
  // Function transforms on purpose: framer-motion would otherwise hand the
  // opacity to the browser's ScrollTimeline, which mis-measures this sticky
  // section.
  const stackOpacity = useTransform(
    scrollYProgress,
    (v) => 1 - ramp(v, 0.5, 0.6),
  );
  const stackScale = useTransform(
    scrollYProgress,
    (v) => 1 - 0.1 * ramp(v, 0.5, 0.6),
  );
  const explodeOpacity = useTransform(scrollYProgress, (v) =>
    ramp(v, 0.52, 0.62),
  );
  // Split-open amount: the larger of the scroll position and `auto`, which
  // plays the opening by itself once step 3 is reached.
  const auto = useMotionValue(0);
  const explode = useTransform([scrollYProgress, auto], ([v, a]) =>
    Math.max(ramp(v, 0.62, 0.9), a),
  );

  useEffect(() => {
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const stop = (e) => e.preventDefault();
    const stopKeys = (e) => {
      if ([" ", "PageDown", "ArrowDown", "End"].includes(e.key))
        e.preventDefault();
    };
    let lastY = window.scrollY;
    let started = false;
    let locked = false;
    let holdY = 0;
    let timer = 0;
    let anim = null;

    const unlock = () => {
      locked = false;
      window.clearTimeout(timer);
      window.removeEventListener("wheel", stop);
      window.removeEventListener("touchmove", stop);
      window.removeEventListener("keydown", stopKeys);
    };

    const onScroll = () => {
      const el = sectionRef.current;
      if (!el) return;
      const y = window.scrollY;
      if (locked) {
        // momentum that slips through (e.g. iOS) stays at the hold point
        if (y > holdY + 2) window.scrollTo({ top: holdY, behavior: "instant" });
        lastY = window.scrollY;
        return;
      }
      const dy = y - lastY;
      lastY = y;
      const top = el.getBoundingClientRect().top + y;
      const run = el.offsetHeight - window.innerHeight;
      if (run <= 0) return;
      const v = (y - top) / run;

      if (v < 0.5) {
        // back on the layer stack: close it for the next pass down
        started = false;
        anim?.stop();
        auto.set(0);
        return;
      }
      if (!started && v >= OPEN_AT) {
        started = true;
        // carry on from wherever the scroll already has it
        const from = Math.max(ramp(v, 0.62, 0.9), auto.get());
        auto.set(from);
        anim = animate(auto, 1, {
          duration: reduce ? 0 : 0.2 + OPEN_SECONDS * (1 - from),
          ease: [0.4, 0, 0.2, 1],
          onComplete: unlock,
        });
      }

      // Reached the end of the pinned view before it finished opening: pause
      // here (no jump back, the view is pinned) until it has.
      if (
        reduce ||
        auto.get() >= 1 ||
        dy <= 0 ||
        v < HOLD_AT ||
        v > 1.6 ||
        dy > window.innerHeight * 1.5
      )
        return;
      locked = true;
      holdY = Math.min(y, top + run * HOLD_AT);
      if (y > holdY) window.scrollTo({ top: holdY, behavior: "instant" });
      lastY = window.scrollY;
      // Blocked with events, not overflow: changing overflow would un-pin the
      // sticky view (the body has overflow-x: hidden).
      window.addEventListener("wheel", stop, { passive: false });
      window.addEventListener("touchmove", stop, { passive: false });
      window.addEventListener("keydown", stopKeys);
      timer = window.setTimeout(unlock, (OPEN_SECONDS + 0.5) * 1000);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.removeEventListener("scroll", onScroll);
      anim?.stop();
      unlock();
    };
  }, [auto]);
  const fill = useTransform(scrollYProgress, (v) => `${(v * 100).toFixed(2)}%`);

  const { scrollYProgress: enter } = useScroll({
    target: sectionRef,
    offset: ["start end", "start start"],
  });
  const gap = useTransform(enter, [0.2, 1], [90, 180]);
  const z0 = useTransform(gap, (g) => -g);
  const z1 = useTransform(gap, () => 0);
  const z2 = useTransform(gap, (g) => g);
  const zs = [z0, z1, z2];

  const goTo = (i) => {
    const el = sectionRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const run = el.offsetHeight - window.innerHeight;
    window.scrollTo({
      top: top + run * (STEP_AT[i] + 0.1),
      behavior: "smooth",
    });
  };

  return (
    <section ref={sectionRef} id="system" className="relative h-[420svh]">
      <div className="sticky top-0 flex h-svh items-center overflow-hidden pt-16">
        <div className="mx-auto grid w-full max-w-7xl items-center gap-6 px-6 sm:gap-12 lg:grid-cols-12">
          <motion.div
            className="lg:col-span-5"
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, amount: 0.3 }}
            variants={stagger}
          >
            <motion.div variants={reveal}>
              <Eyebrow>The system</Eyebrow>
            </motion.div>
            <motion.h2
              variants={reveal}
              className="mt-6 text-4xl leading-[1.1] font-medium tracking-tight sm:text-5xl"
            >
              {t.title}
              <br />
              <span className="text-white/45">{t.muted}</span>
            </motion.h2>
            <motion.p
              variants={reveal}
              className="mt-6 max-w-md text-white/60 max-sm:hidden"
            >
              {t.text}
            </motion.p>

            <motion.ol
              variants={reveal}
              className="relative mt-6 border-l border-white/10 sm:mt-10"
            >
              <motion.span
                aria-hidden
                className="absolute top-0 -left-px w-px bg-white/25"
                style={{ height: fill }}
              />
              {STEPS.map((s, i) => {
                const on = i === active;
                return (
                  <li key={s.key}>
                    <button
                      type="button"
                      onClick={() => goTo(i)}
                      aria-current={on ? "step" : undefined}
                      className="relative block w-full py-3 pl-6 text-left sm:py-4"
                    >
                      <span
                        className="absolute top-0 -left-px z-10 h-full w-px transition-colors duration-500"
                        style={{
                          backgroundColor: on ? s.color : "transparent",
                        }}
                      />
                      <span className="flex items-baseline gap-4">
                        <span className="font-mono text-[11px] text-white/40">
                          {String(i + 1).padStart(2, "0")}
                        </span>
                        <span
                          className={`text-lg transition-colors ${on ? "text-white" : "text-white/40"}`}
                        >
                          {t.steps[i].verb}
                          <span className="text-white/40">
                            {" "}
                            · {t.steps[i].product}
                          </span>
                        </span>
                      </span>
                      <span
                        className={`grid transition-all duration-500 ${on ? "mt-2 grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"}`}
                      >
                        <span className="overflow-hidden pl-9 text-sm leading-relaxed text-white/55">
                          {t.steps[i].text}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </motion.ol>
          </motion.div>

          {/* 3D layer stack */}
          <div className="relative h-[300px] sm:h-[520px] lg:col-span-7">
            {/* Step 3, scrolled further: the wristband splits open */}
            <motion.div
              className="pointer-events-none absolute inset-0"
              style={{ opacity: explodeOpacity }}
            >
              <Wristband3D progress={explode} visible={explodeOpacity} />
            </motion.div>
            <motion.div
              className="absolute inset-0 [perspective:1800px]"
              style={{ opacity: stackOpacity, scale: stackScale }}
            >
              <div className="absolute inset-0 grid [transform:rotateX(16deg)_rotateY(-42deg)] place-items-center [transform-style:preserve-3d] max-sm:scale-[0.58]">
                {PLANES.map((p, i) => {
                  const on = i === active;
                  return (
                    <motion.div
                      key={p.title}
                      style={{ z: zs[i] }}
                      className="absolute"
                    >
                      <div
                        className={`relative h-[300px] w-[400px] overflow-hidden rounded-3xl border bg-black/70 backdrop-blur-[2px] transition-all duration-700 ${on ? "border-white/70 opacity-100" : "border-white/20 opacity-45"}`}
                        style={{
                          boxShadow: on
                            ? `0 0 60px -10px ${STEPS[i].color}`
                            : "none",
                        }}
                      >
                        {p.body}
                        <PlaneLabel index={i} title={p.title} />
                      </div>
                    </motion.div>
                  );
                })}
              </div>
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  );
}
