"use client";

import { motion, useTransform } from "framer-motion";
import { useCopy } from "@/i18n";

// Isometric view of the plane the wristband lies in.
const TILT = 58;
const TURN = -38;

// Pod and strap footprint (px, in the wristband's own plane).
const POD_W = 150;
const POD_H = 200;
const STRAP_W = 68;
const STRAP_L = 560;

// Collapsed thickness between layers, and extra spacing when fully exploded.
const STACK = 7;
const SPREAD = 72;

// 3 LEDs on each side of the strap, 2 under the pod.
const LED_Y = [-232, -192, -152, -42, 42, 152, 192, 232];

const COPY = {
  en: {
    title: "Inside the wristband",
    layers: [
      "Base & strap",
      "AAA batteries",
      "IR receiver & controller",
      "8 RGB LEDs",
      "Diffuser cover",
    ],
  },
  th: {
    title: "ภายในริสแบนด์",
    layers: [
      "ฐานและสายรัด",
      "แบตเตอรี่ AAA",
      "ตัวรับสัญญาณ IR และชุดควบคุม",
      "หลอด RGB LED 8 จุด",
      "ฝาครอบกระจายแสง",
    ],
  },
};

function Led({ y, delay }) {
  return (
    <span
      className="animate-led absolute left-1/2 size-4 -translate-x-1/2 -translate-y-1/2 rounded-[4px]"
      style={{
        top: `calc(50% + ${y}px)`,
        animationDelay: `${delay}s`,
        background: "radial-gradient(circle, #fff 0%, currentColor 55%)",
        boxShadow: "0 0 16px 5px currentColor",
      }}
    />
  );
}

const BODIES = [
  // 0 · base & strap
  <div key="base">
    <div
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-white/30"
      style={{
        width: STRAP_W,
        height: STRAP_L,
        background: "linear-gradient(90deg,#9a9aa3,#e9e9ee 45%,#b9b9c2)",
      }}
    />
    <div
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[46px] border border-white/40"
      style={{
        width: POD_W,
        height: POD_H,
        background: "radial-gradient(120% 90% at 35% 30%,#f2f2f5,#a8a8b2)",
        boxShadow: "inset 0 0 24px rgba(0,0,0,.35)",
      }}
    />
  </div>,
  // 1 · batteries: two AAA cells side by side
  <div key="battery">
    {[-22, 22].map((x) => (
      <div
        key={x}
        className="absolute top-1/2 left-1/2 h-[150px] w-[34px] -translate-x-1/2 -translate-y-1/2 rounded-[6px] border border-white/40"
        style={{
          marginLeft: x,
          background:
            "linear-gradient(90deg,#4b4d55,#c9cbd2 40%,#f4f4f6 50%,#9a9ca4 75%,#4b4d55)",
        }}
      >
        {/* positive terminal + label band */}
        <span className="absolute -top-[7px] left-1/2 h-[7px] w-[12px] -translate-x-1/2 rounded-t-[3px] bg-neutral-300" />
        <span className="absolute inset-x-0 top-[22%] h-[38%] bg-emerald-500/70" />
        <span className="absolute inset-x-0 top-[33%] text-center font-mono text-[9px] font-bold text-white">
          AAA
        </span>
      </div>
    ))}
  </div>,
  // 2 · PCB with IR receiver and controller
  <div
    key="pcb"
    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-[38px] border border-emerald-300/50"
    style={{ width: POD_W - 18, height: POD_H - 18, background: "#0d2a20" }}
  >
    <svg
      viewBox="0 0 132 182"
      className="absolute inset-0 h-full w-full"
      aria-hidden
    >
      <g stroke="#3fd49a" strokeOpacity=".45" fill="none" strokeWidth="1">
        <path d="M66 40 V70 M66 112 V150 M40 91 H20 M92 91 H112 M44 70 L30 50 M88 112 L104 134" />
      </g>
    </svg>
    {/* controller chip */}
    <div className="absolute top-1/2 left-1/2 size-11 -translate-x-1/2 -translate-y-1/2 rounded-md border border-white/25 bg-neutral-900" />
    {/* IR receiver dome */}
    <div
      className="absolute top-5 left-1/2 h-6 w-9 -translate-x-1/2 rounded-full border border-white/30"
      style={{
        background: "radial-gradient(circle at 40% 35%,#6b5bd6,#1a1238)",
      }}
    />
  </div>,
  // 3 · LED flex strip along the strap
  <div key="leds">
    <div
      className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border border-amber-200/30"
      style={{ width: 26, height: STRAP_L - 40, background: "#3b2a12" }}
    />
    {LED_Y.map((y, k) => (
      <Led key={y} y={y} delay={-k * 0.35} />
    ))}
  </div>,
  // 4 · diffuser cover
  <div
    key="cover"
    className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-[46px] border border-white/60"
    style={{
      width: POD_W,
      height: POD_H,
      background:
        "radial-gradient(110% 80% at 35% 25%,rgba(255,255,255,.42),rgba(255,255,255,.12))",
      boxShadow: "inset 0 0 30px rgba(255,255,255,.25)",
    }}
  />,
];

function Layer({ index, progress, label, labelProgress }) {
  const z = useTransform(progress, (p) => index * (STACK + SPREAD * p));
  return (
    <motion.div
      className="absolute top-1/2 left-1/2 [transform-style:preserve-3d]"
      style={{ z, width: 0, height: 0 }}
    >
      <div className="absolute top-0 left-0" style={{ width: 0, height: 0 }}>
        <div
          className="absolute"
          style={{ left: -300, top: -300, width: 600, height: 600 }}
        >
          {BODIES[index]}
        </div>
      </div>
      {/* leader line in the layer plane + label facing the camera */}
      {/* (opacity sits on the leaves: on a 3D container it would flatten them) */}
      <div
        className="absolute [transform-style:preserve-3d]"
        style={{ left: POD_W / 2 + 6, top: -4 }}
      >
        <motion.div
          className="h-px w-[120px] bg-white/40"
          style={{ opacity: labelProgress }}
        />
        <div
          className="absolute top-0 left-[120px] origin-left whitespace-nowrap"
          style={{ transform: `rotateZ(${-TURN}deg) rotateX(${-TILT}deg)` }}
        >
          <motion.div
            className="-translate-y-1/2 pl-2 font-mono text-[11px] tracking-[0.14em] text-white/80 uppercase"
            style={{ opacity: labelProgress }}
          >
            <span className="text-white/40">
              {String(index + 1).padStart(2, "0")} ·{" "}
            </span>
            {label}
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
}

/**
 * Exploded view of the 8-LED wristband. `progress` (0..1) lifts the layers
 * apart so visitors can see what is inside.
 */
export default function WristbandExplode({ progress }) {
  const t = useCopy(COPY);
  const labelProgress = useTransform(progress, (p) =>
    Math.min(1, Math.max(0, (p - 0.45) / 0.55)),
  );
  return (
    <div className="absolute inset-0 [perspective:1600px]">
      <motion.div
        className="absolute bottom-2 left-4 font-mono text-[10px] tracking-[0.18em] text-white/60 uppercase"
        style={{ opacity: labelProgress }}
      >
        {t.title}
      </motion.div>
      <div
        className="absolute top-[56%] left-[42%] [transform-style:preserve-3d] max-sm:scale-[0.5] sm:max-lg:scale-[0.8]"
        style={{ transform: `rotateX(${TILT}deg) rotateZ(${TURN}deg)` }}
      >
        {BODIES.map((_, i) => (
          <Layer
            key={i}
            index={i}
            progress={progress}
            label={t.layers[i]}
            labelProgress={labelProgress}
          />
        ))}
      </div>
    </div>
  );
}
