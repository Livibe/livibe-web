"use client";

// Shared building blocks for the site's dark "signal" design language.

import Link from "next/link";
import { motion } from "framer-motion";
import { useCopy, useHref } from "@/i18n";

export const reveal = {
  hidden: { opacity: 0, y: 24 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] },
  },
};

export const stagger = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.08 } },
};

export function Eyebrow({ children, className = "", color = "#46C7DE" }) {
  return (
    <div
      className={`flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.2em] text-white/55 ${className}`}
    >
      <span
        className="size-1.5 rotate-45"
        style={{ backgroundColor: color, boxShadow: `0 0 10px ${color}` }}
      />
      {children}
    </div>
  );
}

// Thin wireframe box with corner brackets.
export function Frame({ children, className = "" }) {
  const corner = "pointer-events-none absolute z-10 size-3 border-white/60";
  return (
    <div className={`relative ${className}`}>
      <span className={`${corner} -left-px -top-px border-l border-t`} />
      <span className={`${corner} -right-px -top-px border-r border-t`} />
      <span className={`${corner} -bottom-px -left-px border-b border-l`} />
      <span className={`${corner} -bottom-px -right-px border-b border-r`} />
      {children}
    </div>
  );
}

export function ArrowLink({ href, children, className = "" }) {
  const to = useHref();
  return (
    <Link
      href={to(href)}
      className={`group inline-flex items-center gap-2 text-sm text-white/80 transition-colors hover:text-white ${className}`}
    >
      {children}
      <span className="transition-transform group-hover:translate-x-1">›</span>
    </Link>
  );
}

export function PrimaryButton({ href, children, className = "" }) {
  const to = useHref();
  return (
    <Link
      href={to(href)}
      className={`inline-flex rounded-full bg-white px-6 py-3 text-sm font-medium text-black transition hover:bg-white/85 ${className}`}
    >
      {children}
    </Link>
  );
}

// Mono label used for indexes, specs and meta data.
export function Mono({ children, className = "" }) {
  return (
    <span
      className={`font-mono text-[10px] uppercase tracking-[0.18em] text-white/45 ${className}`}
    >
      {children}
    </span>
  );
}

export function SectionHeader({ eyebrow, title, muted, action, as = "h2" }) {
  const Heading = motion[as];
  return (
    <motion.div
      variants={stagger}
      className="mb-14 flex flex-col justify-between gap-6 md:flex-row md:items-end"
    >
      <div>
        <motion.div variants={reveal}>
          <Eyebrow>{eyebrow}</Eyebrow>
        </motion.div>
        <Heading
          variants={reveal}
          className="mt-6 whitespace-pre-line text-4xl font-medium leading-[1.1] tracking-tight sm:text-5xl"
        >
          {title}
          {muted && (
            <>
              <br />
              <span className="text-white/45">{muted}</span>
            </>
          )}
        </Heading>
      </div>
      {action && <motion.div variants={reveal}>{action}</motion.div>}
    </motion.div>
  );
}

// Section wrapper that reveals its children as it scrolls into view.
export function Section({ id, className = "", children, amount = 0.15 }) {
  return (
    <motion.section
      id={id}
      className={`mx-auto max-w-7xl px-6 py-24 lg:py-32 ${className}`}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount }}
      variants={stagger}
    >
      {children}
    </motion.section>
  );
}

// Animated infrared "signal field": an emitter in the top corner sends
// dashed beams down onto a perspective floor of crowd nodes.
export function SignalBackdrop({ className = "" }) {
  const VX = 600;
  const HORIZON = 330;
  const BOTTOM = 640;
  const rows = 9;
  const rowY = (i) => HORIZON + (BOTTOM - HORIZON) * Math.pow(i / (rows - 1), 1.8);

  const nodes = [];
  for (let r = 1; r < rows; r++) {
    const y = rowY(r);
    const t = (y - HORIZON) / (BOTTOM - HORIZON);
    const spread = 160 + t * 1100;
    const count = 8 + r * 3;
    for (let c = 0; c <= count; c++) {
      const x = VX - spread + (2 * spread * c) / count;
      if (x < -20 || x > 1220) continue;
      nodes.push({ x, y, r: 1 + t * 2.2, d: ((x * 7 + y * 3) % 240) / 100 });
    }
  }

  const emitter = { x: 1010, y: 150 };
  const beams = [
    { x: 470, y: 520, c: "#776AFF" },
    { x: 690, y: 450, c: "#46C7DE" },
    { x: 880, y: 600, c: "#CE56CF" },
  ];

  return (
    <div
      aria-hidden
      className={`pointer-events-none absolute inset-0 overflow-hidden ${className}`}
    >
      <svg
        viewBox="0 0 1200 640"
        preserveAspectRatio="xMidYMid slice"
        className="h-full w-full"
      >
        <defs>
          <radialGradient id="sb-glow" cx="0.84" cy="0.23" r="0.6">
            <stop offset="0" stopColor="#776AFF" stopOpacity="0.35" />
            <stop offset="1" stopColor="#776AFF" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="sb-fade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity="0" />
            <stop offset="0.55" stopColor="#fff" stopOpacity="1" />
          </linearGradient>
          <mask id="sb-floor">
            <rect width="1200" height="640" fill="url(#sb-fade)" />
          </mask>
        </defs>

        <rect width="1200" height="640" fill="url(#sb-glow)" />

        <g mask="url(#sb-floor)" stroke="#fff" strokeOpacity="0.08" strokeWidth="1">
          {Array.from({ length: rows }, (_, i) => (
            <line key={`h${i}`} x1="0" x2="1200" y1={rowY(i)} y2={rowY(i)} />
          ))}
          {Array.from({ length: 25 }, (_, i) => {
            const x = -1800 + i * 300;
            return <line key={`v${i}`} x1={VX} y1={HORIZON} x2={x} y2={BOTTOM} />;
          })}
        </g>

        <g>
          {nodes.map((n, i) => (
            <circle
              key={i}
              cx={n.x}
              cy={n.y}
              r={n.r}
              fill={i % 5 === 0 ? "#CE56CF" : i % 3 === 0 ? "#776AFF" : "#46C7DE"}
              className="animate-crowd"
              style={{
                animationDelay: `${n.d}s`,
                transformBox: "fill-box",
                transformOrigin: "center",
              }}
            />
          ))}
        </g>

        <line x1="760" x2="1200" y1="142" y2="142" stroke="#fff" strokeOpacity="0.15" />
        {beams.map((b) => (
          <g key={b.c}>
            <line
              x1={emitter.x}
              y1={emitter.y}
              x2={b.x}
              y2={b.y}
              stroke={b.c}
              strokeOpacity="0.12"
              strokeWidth="10"
            />
            <line
              x1={emitter.x}
              y1={emitter.y}
              x2={b.x}
              y2={b.y}
              stroke={b.c}
              strokeOpacity="0.8"
              strokeWidth="1.2"
              strokeDasharray="10 18"
              className="animate-signal"
            />
            <ellipse
              cx={b.x}
              cy={b.y}
              rx="46"
              ry="9"
              fill="none"
              stroke={b.c}
              strokeOpacity="0.5"
            />
          </g>
        ))}
        <rect x={emitter.x - 14} y={emitter.y - 8} width="28" height="16" fill="#111" stroke="#fff" strokeOpacity="0.5" />
        <circle cx={emitter.x} cy={emitter.y + 2} r="3" fill="#fff" />
        <text
          x={emitter.x + 22}
          y={emitter.y - 14}
          fill="#fff"
          fillOpacity="0.45"
          fontSize="10"
          fontFamily="ui-monospace, monospace"
          letterSpacing="2"
        >
          TX-01 · IR
        </text>
      </svg>
      <div className="absolute inset-0 bg-linear-to-r from-black via-black/70 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 h-32 bg-linear-to-t from-black to-transparent" />
    </div>
  );
}

// Page header used by every inner page.
export function PageHero({ eyebrow, title, muted, children, aside, crumbs }) {
  const to = useHref();
  return (
    <section className="relative overflow-hidden border-b border-white/10">
      <SignalBackdrop />
      <motion.div
        initial="hidden"
        animate="visible"
        variants={{
          hidden: {},
          visible: { transition: { staggerChildren: 0.1, delayChildren: 0.1 } },
        }}
        className="relative mx-auto grid max-w-7xl gap-10 px-6 pb-20 pt-36 lg:grid-cols-12 lg:items-end lg:pb-28 lg:pt-44"
      >
        <div className={aside ? "lg:col-span-7" : "lg:col-span-9"}>
          {crumbs && (
            <motion.div variants={reveal} className="mb-8 flex items-center gap-3">
              {crumbs.map((c, i) => (
                <span key={c.label} className="flex items-center gap-3">
                  {i > 0 && <Mono className="text-white/25">/</Mono>}
                  {c.href ? (
                    <Link href={to(c.href)} className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/45 hover:text-white">
                      {c.label}
                    </Link>
                  ) : (
                    <Mono className="text-white/80">{c.label}</Mono>
                  )}
                </span>
              ))}
            </motion.div>
          )}
          <motion.div variants={reveal}>
            <Eyebrow>{eyebrow}</Eyebrow>
          </motion.div>
          <motion.h1
            variants={reveal}
            className="mt-6 text-5xl font-medium leading-[1.05] tracking-tight sm:text-7xl"
          >
            {title}
            {muted && (
              <>
                <br />
                <span className="text-white/45">{muted}</span>
              </>
            )}
          </motion.h1>
          {children && (
            <motion.div
              variants={reveal}
              className="mt-6 max-w-xl text-base leading-relaxed text-white/65 sm:text-lg"
            >
              {children}
            </motion.div>
          )}
        </div>
        {aside && (
          <motion.div variants={reveal} className="lg:col-span-5">
            {aside}
          </motion.div>
        )}
      </motion.div>
    </section>
  );
}

// Closing call-to-action band for inner pages.
const CTA_COPY = {
  en: {
    title: "Let's light up",
    muted: "your next show.",
    primary: "Plan your show",
    secondary: "See our projects",
  },
  th: {
    title: "ให้เราร่วมสร้างสรรค์",
    muted: "งานครั้งต่อไปของท่าน",
    primary: "ปรึกษาการจัดงาน",
    secondary: "ดูผลงานของเรา",
  },
};

export function CtaBand({ title, muted }) {
  const t = useCopy(CTA_COPY);
  return (
    <motion.section
      className="relative overflow-hidden border-t border-white/10"
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.3 }}
      variants={stagger}
    >
      <div className="pointer-events-none absolute left-1/2 top-0 h-[420px] w-[900px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-purple/25 blur-[140px]" />
      <div className="relative mx-auto flex max-w-7xl flex-col justify-between gap-10 px-6 py-24 md:flex-row md:items-end lg:py-32">
        <div>
          <motion.div variants={reveal}>
            <Eyebrow>Contact</Eyebrow>
          </motion.div>
          <motion.h2
            variants={reveal}
            className="mt-6 text-4xl font-medium leading-[1.1] tracking-tight sm:text-5xl"
          >
            {title ?? t.title}
            <br />
            <span className="text-white/45">{muted ?? t.muted}</span>
          </motion.h2>
        </div>
        <motion.div variants={reveal} className="flex flex-wrap items-center gap-6">
          <PrimaryButton href="/#contact">{t.primary}</PrimaryButton>
          <ArrowLink href="/projects">{t.secondary}</ArrowLink>
        </motion.div>
      </div>
    </motion.section>
  );
}

// Checklist of features in mono style.
export function SpecList({ items, color = "#46C7DE", className = "" }) {
  return (
    <ul className={`grid gap-px overflow-hidden border border-white/10 bg-white/10 sm:grid-cols-2 ${className}`}>
      {items.map((item, i) => (
        <li key={item} className="flex items-center gap-4 bg-black px-4 py-3.5">
          <span className="font-mono text-[10px] text-white/35">
            {String(i + 1).padStart(2, "0")}
          </span>
          <span className="size-1.5 rotate-45" style={{ backgroundColor: color }} />
          <span className="text-sm text-white/85">{item}</span>
        </li>
      ))}
    </ul>
  );
}
