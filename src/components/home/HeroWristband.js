"use client";

import { useEffect, useRef } from "react";
import Image from "next/image";
import { useCopy } from "@/i18n";

const COPY = {
  en: {
    name: "LED Wristband",
    idle: "Waiting for cue",
    cue: "Cue received",
    solid: "Wash · solid",
    fade: "Wash · fade",
  },
  th: {
    name: "ริสแบนด์ LED",
    idle: "รอรับคิว",
    cue: "ได้รับคิวแล้ว",
    solid: "Wash · สีคงที่",
    fade: "Wash · เฟดแสง",
  },
};

const IDLE = 0.18;

// LED positions on "/products/Wristband LED 8 LED.png" (percent of the image):
// 3 on the upper strap, 2 in the pod, 3 on the lower strap.
const LEDS = [
  [64, 5.5, 7],
  [60.5, 9.5, 7],
  [56, 15.5, 7.5],
  [46, 29, 12],
  [40.5, 40, 12],
  [35, 61.5, 7.5],
  [32, 71, 7.5],
  [31, 79, 7.5],
];

// LED brightness (0..1) over time for each kind of cue.
const CURVES = {
  // moving-head pulse: quick flash, then decay
  pulse: (u) => (u < 0.2 ? 1 : 1 - (1 - IDLE) * ((u - 0.2) / 0.8)),
  // wash solid: snap on, hold, release
  solid: (u) =>
    u < 0.08 ? u / 0.08 : u < 0.7 ? 1 : 1 - (1 - IDLE) * ((u - 0.7) / 0.3),
  // wash fade: smooth rise and fall
  fade: (u) => IDLE + (1 - IDLE) * Math.sin(Math.PI * u),
};

/**
 * The real 8-LED wristband photo, its LEDs lit in the colour of each cue the hero lights
 * deliver. IRBeamCanvas dispatches "livibe:cue" with { color, mode, duration }.
 */
export default function HeroWristband() {
  const t = useCopy(COPY);
  const rootRef = useRef(null);
  const statusRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    let raf = 0;
    let washUntil = 0;
    const onCue = (e) => {
      const { color, mode = "pulse", duration = 820 } = e.detail || {};
      if (!color) return;
      // a wash holds the band; pulses wait until it releases
      const now = performance.now();
      if (mode === "pulse" && now < washUntil) return;
      if (mode !== "pulse") washUntil = now + duration;
      root.style.setProperty("--cue", color);
      if (statusRef.current) {
        const label = mode === "pulse" ? t.cue : t[mode];
        statusRef.current.textContent = `${label} · ${color}`;
      }
      cancelAnimationFrame(raf);
      const curve = CURVES[mode] || CURVES.pulse;
      const start = performance.now();
      const tick = (now) => {
        const u = Math.min(1, (now - start) / duration);
        root.style.setProperty("--led", curve(u).toFixed(3));
        if (u < 1) raf = requestAnimationFrame(tick);
      };
      raf = requestAnimationFrame(tick);
    };
    window.addEventListener("livibe:cue", onCue);
    return () => {
      window.removeEventListener("livibe:cue", onCue);
      cancelAnimationFrame(raf);
    };
  }, [t]);

  return (
    <div
      ref={rootRef}
      className="flex items-center gap-1"
      style={{ "--cue": "#46C7DE", "--led": IDLE }}
    >
      <div className="relative size-24 shrink-0 sm:size-32 lg:size-36">
        {/* colour glow behind the band, follows the LEDs */}
        <div
          className="absolute inset-[22%] rounded-full blur-3xl"
          style={{
            backgroundColor: "var(--cue)",
            opacity: "calc(var(--led) * 0.7)",
          }}
        />
        <Image
          src="/products/Wristband LED 8 LED.png"
          alt="Livibe 8-LED wristband"
          fill
          priority
          sizes="(min-width: 1024px) 144px, 128px"
          className="object-contain"
          style={{ filter: "brightness(calc(0.62 + var(--led) * 0.3))" }}
        />
        {/* each LED re-coloured by the cue: colour wash + white-hot core */}
        <div className="absolute inset-0" style={{ opacity: "var(--led)" }}>
          {LEDS.map(([x, y, size]) => (
            <span
              key={`${x}-${y}`}
              className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full mix-blend-plus-lighter"
              style={{
                left: `${x}%`,
                top: `${y}%`,
                width: `${size * 1.6}%`,
                height: `${size * 1.6}%`,
                background:
                  "radial-gradient(circle, #fff 0%, var(--cue) 30%, color-mix(in srgb, var(--cue) 40%, transparent) 55%, transparent 72%)",
              }}
            />
          ))}
        </div>
      </div>
      <div className="font-mono text-[10px] tracking-[0.18em] uppercase">
        <div className="text-white/80">Livibe {t.name}</div>
        <div className="mt-1.5 flex items-center gap-2 text-white/45">
          <span
            className="size-1.5 rounded-full"
            style={{
              backgroundColor: "var(--cue)",
              boxShadow: "0 0 8px var(--cue)",
            }}
          />
          <span ref={statusRef}>{t.idle}</span>
        </div>
      </div>
    </div>
  );
}
