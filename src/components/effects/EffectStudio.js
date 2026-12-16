"use client";

import { useState } from "react";
import EffectSimulator, { SHOW } from "@/components/effects/EffectSimulator";
import { Frame } from "@/components/ui";
import { useCopy } from "@/i18n";

// "Show" is appended so the six effects keep their indexes.
export const EFFECT_IDS = ["Colouring", "Grouping", "Fading", "Twinkle", "Waving", "Symbol", "Interactive", "Show"];
export const SHOW_INDEX = EFFECT_IDS.indexOf("Show");
export const UPCOMING = new Set(["Waving", "Symbol", "Interactive"]);

const SWATCHES = ["#46C7DE", "#776AFF", "#A500FF", "#CE56CF", "#FF6033", "#21D285", "#FFFFFF", "rainbow"];

const COPY = {
  en: {
    sim: "Live simulator",
    nodes: "nodes",
    simulated: "Simulation",
    color: "Color",
    speed: "Speed",
    direction: "Direction",
    symbol: "Symbol",
    text: "Your text",
    groups: "Groups",
    heart: "Heart",
    star: "Star",
    custom: "Text",
    dirs: { lr: "Left → right", rl: "Right → left", fb: "Front → back", radial: "From stage" },
    upcoming: "Upcoming · preview",
    hintInteractive: "Move across the crowd to light it up",
    hint: "Change the settings. The IR transmitters fire a new cue.",
    rainbow: "Rainbow",
    prob: "Lit",
    show: "Live show",
    showHint: "One concert scene · every effect, cued like a song",
    setlist: "Cue list",
    cues: {
      intro: "Intro · Fading",
      verse: "Verse · Colouring",
      build: "Build-up · Waving",
      drop: "Drop · Grouping + strobe",
      chorus: "Chorus · Wave from stage",
      bridge: "Bridge · Twinkle",
      logo: "Logo · Symbol",
      ballad: "Ballad · Heart",
      finale: "Finale · Rainbow",
    },
  },
  th: {
    sim: "ตัวจำลองแบบเรียลไทม์",
    nodes: "จุด",
    simulated: "ภาพจำลอง",
    color: "สี",
    speed: "ความเร็ว",
    direction: "ทิศทาง",
    symbol: "สัญลักษณ์",
    text: "ข้อความของท่าน",
    groups: "จำนวนกลุ่ม",
    heart: "หัวใจ",
    star: "ดาว",
    custom: "ข้อความ",
    dirs: { lr: "ซ้ายไปขวา", rl: "ขวาไปซ้าย", fb: "หน้าไปหลัง", radial: "จากเวที" },
    upcoming: "เร็ว ๆ นี้ · ตัวอย่าง",
    hintInteractive: "เลื่อนเมาส์หรือนิ้วผ่านพื้นที่ผู้ชมเพื่อดูการตอบสนองของแสง",
    hint: "เมื่อปรับการตั้งค่า ตัวส่งสัญญาณ IR จะส่งคิวใหม่ทันที",
    rainbow: "สีรุ้ง",
    prob: "สัดส่วนที่ติด",
    show: "โชว์จำลอง",
    showHint: "ฉากคอนเสิร์ตเดียว รวมทุกเอฟเฟกต์ เรียงคิวตามเพลง",
    setlist: "ลำดับคิว",
    cues: {
      intro: "อินโทร · เฟดแสง",
      verse: "ท่อนร้อง · เปลี่ยนสี",
      build: "ช่วงเร่งอารมณ์ · คลื่นแสง",
      drop: "ช่วงดรอป · แบ่งกลุ่ม + สโตรบ",
      chorus: "ท่อนฮุก · คลื่นจากเวที",
      bridge: "ท่อนสะพาน · สุ่มกะพริบ",
      logo: "โลโก้ · สัญลักษณ์",
      ballad: "เพลงช้า · หัวใจ",
      finale: "ฟินาเล่ · สีรุ้ง",
    },
  },
};

// Simulator with effect-specific controls. `active` is controlled by the parent.
export default function EffectStudio({ active, compact = false, aspect = "aspect-[4/3] sm:aspect-[16/9]" }) {
  const t = useCopy(COPY);
  const effect = EFFECT_IDS[active] ?? EFFECT_IDS[0];
  const [color, setColor] = useState(SWATCHES[0]);
  const [speed, setSpeed] = useState(1);
  const [direction, setDirection] = useState("lr");
  const [symbol, setSymbol] = useState("heart");
  const [text, setText] = useState("LIVIBE");
  const [groups, setGroups] = useState(3);
  const [prob, setProb] = useState(0.5);
  const [stats, setStats] = useState({ nodes: 0 });
  const [cue, setCue] = useState(0);
  const isShow = effect === "Show";
  const label = isShow ? t.show : effect;

  const params = { color, speed, direction, symbol, text, groups, prob };

  return (
    <div>
      <Frame className="p-2">
        <div className={`relative ${aspect} overflow-hidden bg-black`}>
          <EffectSimulator effect={effect} params={params} onStats={setStats} onShowCue={setCue} />
          <div className="pointer-events-none absolute left-4 top-4 flex items-center gap-2 font-mono text-[10px] uppercase tracking-[0.18em] text-white/80">
            <span className="size-1.5 animate-pulse rounded-full bg-brand-green" />
            {isShow ? (
              <>
                {t.sim} · {t.show} · <span className="text-white">{t.cues[SHOW[cue].id]}</span>
              </>
            ) : (
              <>
                {t.sim} · FX-{String(active + 1).padStart(2, "0")} {label}
              </>
            )}
          </div>
          {UPCOMING.has(effect) && (
            <div className="pointer-events-none absolute right-4 top-4 border border-brand-orange/40 bg-brand-orange/10 px-2 py-0.5 font-mono text-[9px] uppercase tracking-[0.16em] text-brand-orange">
              {t.upcoming}
            </div>
          )}
          <div className="pointer-events-none absolute bottom-3 left-4 right-4 flex justify-between font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">
            <span>{isShow ? t.showHint : effect === "Interactive" ? t.hintInteractive : t.hint}</span>
            <span className="hidden sm:inline">
              {stats.nodes.toLocaleString()} {t.nodes} · {t.simulated}
            </span>
          </div>
        </div>
      </Frame>

      {isShow && <CueList cue={cue} label={t.setlist} names={t.cues} />}

      <div
        className={`mt-4 flex flex-wrap items-center gap-x-8 gap-y-4 ${compact ? "text-sm" : ""} ${isShow ? "hidden" : ""}`}
      >
        <Control label={t.color}>
          <div className="flex flex-wrap gap-1.5">
            {SWATCHES.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setColor(c)}
                aria-label={c === "rainbow" ? t.rainbow : c}
                aria-pressed={color === c}
                className={`size-6 rounded-full border-2 transition-transform hover:scale-110 ${color === c ? "border-white" : "border-transparent"}`}
                style={{
                  background:
                    c === "rainbow"
                      ? "conic-gradient(#ff4d4d,#ffd84d,#4dff88,#4dd2ff,#a64dff,#ff4dd2,#ff4d4d)"
                      : c,
                  boxShadow: color === c ? `0 0 12px ${c === "rainbow" ? "#fff" : c}` : "none",
                }}
              />
            ))}
          </div>
        </Control>

        <Control label={t.speed}>
          <Segmented
            value={speed}
            onChange={setSpeed}
            options={[
              [0.5, "0.5×"],
              [1, "1×"],
              [2, "2×"],
            ]}
          />
        </Control>

        {effect === "Waving" && (
          <Control label={t.direction}>
            <Segmented
              value={direction}
              onChange={setDirection}
              options={Object.entries(t.dirs)}
            />
          </Control>
        )}

        {effect === "Symbol" && (
          <Control label={t.symbol}>
            <div className="flex flex-wrap items-center gap-2">
              <Segmented
                value={symbol}
                onChange={setSymbol}
                options={[
                  ["heart", t.heart],
                  ["star", t.star],
                  ["text", t.custom],
                ]}
              />
              {symbol === "text" && (
                <input
                  value={text}
                  maxLength={8}
                  onChange={(e) => setText(e.target.value.toUpperCase())}
                  aria-label={t.text}
                  placeholder={t.text}
                  className="w-32 border border-white/15 bg-white/[0.03] px-3 py-1.5 font-mono text-xs uppercase tracking-widest text-white outline-hidden focus:border-brand-cyan/60"
                />
              )}
            </div>
          </Control>
        )}

        {effect === "Twinkle" && (
          <Control label={t.prob}>
            <Segmented
              value={prob}
              onChange={setProb}
              options={[
                [0.2, "20%"],
                [0.5, "50%"],
                [0.8, "80%"],
              ]}
            />
          </Control>
        )}

        {effect === "Grouping" && (
          <Control label={t.groups}>
            <Segmented
              value={groups}
              onChange={setGroups}
              options={[
                [2, "2"],
                [3, "3"],
                [4, "4"],
              ]}
            />
          </Control>
        )}
      </div>
    </div>
  );
}

// The show's cues; the current one is highlighted with a progress bar that
// runs for the cue's duration.
function CueList({ cue, label, names }) {
  return (
    <div className="mt-4">
      <div className="mb-2 font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">{label}</div>
      <ol className="grid grid-cols-2 gap-px border border-white/10 bg-white/10 sm:grid-cols-3">
        {SHOW.map((c, i) => (
          <li key={c.id} className="relative bg-black px-3 py-2.5">
            <div
              className={`font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${i === cue ? "text-white" : "text-white/35"}`}
            >
              <span className="text-white/30">{String(i + 1).padStart(2, "0")} </span>
              {names[c.id]}
            </div>
            {i === cue && (
              <span
                key={`${c.id}-${cue}`}
                className="absolute inset-x-0 bottom-0 h-px origin-left bg-brand-cyan shadow-[0_0_8px_#46C7DE]"
                style={{ animation: `cue-progress ${c.dur}s linear forwards` }}
              />
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

function Control({ label, children }) {
  return (
    <div className="flex items-center gap-3">
      <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/40">{label}</span>
      {children}
    </div>
  );
}

function Segmented({ value, onChange, options }) {
  return (
    <div className="flex flex-wrap border border-white/15">
      {options.map(([v, label]) => (
        <button
          key={String(v)}
          type="button"
          onClick={() => onChange(v)}
          aria-pressed={value === v}
          className={`px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors ${
            value === v ? "bg-white text-black" : "text-white/60 hover:text-white"
          }`}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
