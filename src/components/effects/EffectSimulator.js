"use client";

// Real-time LED crowd simulator. A stadium seen from the stage: a standing
// floor in front and curved seating tiers behind it. Every node is one
// wristband; each effect computes its color and brightness per frame.

import { useEffect, useRef } from "react";

const BRAND = [
  "#46C7DE",
  "#776AFF",
  "#A500FF",
  "#CE56CF",
  "#FF6033",
  "#21D285",
];

const hexToRgb = (hex) => {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
};

const hsl = (h, s, l) => {
  const a = s * Math.min(l, 1 - l);
  const f = (n) => {
    const k = (n + h * 12) % 12;
    return 255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1)));
  };
  return [f(0), f(8), f(4)];
};

const mix = (a, b, t) => [
  a[0] + (b[0] - a[0]) * t,
  a[1] + (b[1] - a[1]) * t,
  a[2] + (b[2] - a[2]) * t,
];
const frac = (x) => x - Math.floor(x);

// "Live show": one concert scene that runs through every effect as a set
// of cues, the way a lighting designer would program a song.
export const SHOW = [
  { id: "intro", fx: "Fading", p: { color: "#776AFF", speed: 0.8 }, dur: 5 },
  { id: "verse", fx: "Colouring", p: { color: "#46C7DE", speed: 1 }, dur: 5 },
  {
    id: "build",
    fx: "Waving",
    p: { color: "rainbow", direction: "lr", speed: 1.6 },
    dur: 5,
  },
  {
    id: "drop",
    fx: "Grouping",
    p: { color: "#FFFFFF", groups: 4, speed: 2.6 },
    dur: 4,
    strobe: true,
  },
  {
    id: "chorus",
    fx: "Waving",
    p: { color: "#CE56CF", direction: "radial", speed: 1.3 },
    dur: 5,
  },
  {
    id: "bridge",
    fx: "Twinkle",
    p: { color: "#FFFFFF", prob: 0.35, speed: 1.2 },
    dur: 4,
  },
  {
    id: "logo",
    fx: "Symbol",
    p: { symbol: "text", text: "LIVIBE", color: "#46C7DE", speed: 1 },
    dur: 5,
  },
  {
    id: "ballad",
    fx: "Symbol",
    p: { symbol: "heart", color: "#CE56CF", speed: 0.8 },
    dur: 5,
  },
  {
    id: "finale",
    fx: "Colouring",
    p: { color: "rainbow", speed: 2 },
    dur: 6,
    strobe: true,
  },
];
const SHOW_TOTAL = SHOW.reduce((sum, c) => sum + c.dur, 0);
const SHOW_XFADE = 0.6;

const paletteFor = (p) => {
  const base =
    p.color && p.color !== "rainbow" ? hexToRgb(p.color) : hexToRgb(BRAND[0]);
  return [base, [base, ...BRAND.filter((c) => c !== p.color).map(hexToRgb)]];
};

// Symbol shapes drawn into an offscreen mask that the crowd samples.
function drawSymbol(ctx, w, h, symbol, text) {
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "#fff";
  const cx = w / 2;
  const cy = h / 2;
  const s = Math.min(w, h * 1.6) * 0.42;
  if (symbol === "heart") {
    const k = s * 0.55;
    ctx.beginPath();
    ctx.moveTo(cx, cy + k * 1.05);
    ctx.bezierCurveTo(
      cx - k * 2.1,
      cy - k * 0.2,
      cx - k * 0.9,
      cy - k * 1.6,
      cx,
      cy - k * 0.55,
    );
    ctx.bezierCurveTo(
      cx + k * 0.9,
      cy - k * 1.6,
      cx + k * 2.1,
      cy - k * 0.2,
      cx,
      cy + k * 1.05,
    );
    ctx.fill();
  } else if (symbol === "star") {
    const R = s * 0.75;
    ctx.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? R * 0.42 : R;
      const a = -Math.PI / 2 + (i * Math.PI) / 5;
      ctx.lineTo(cx + Math.cos(a) * r * 1.35, cy + Math.sin(a) * r);
    }
    ctx.fill();
  } else {
    const label = (text || "LIVIBE").slice(0, 8);
    let size = h * 0.62;
    ctx.font = `700 ${size}px Poppins, Prompt, sans-serif`;
    const width = ctx.measureText(label).width;
    if (width > w * 0.86) {
      size *= (w * 0.86) / width;
      ctx.font = `700 ${size}px Poppins, Prompt, sans-serif`;
    }
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(label, cx, cy + size * 0.04);
  }
}

export default function EffectSimulator({
  effect = "Colouring",
  params,
  onStats,
  onShowCue,
  className = "",
}) {
  const canvasRef = useRef(null);
  const paramsRef = useRef(params);
  const effectRef = useRef(effect);
  const cueCb = useRef(onShowCue);
  const api = useRef({});

  useEffect(() => {
    cueCb.current = onShowCue;
  }, [onShowCue]);

  useEffect(() => {
    paramsRef.current = params;
    effectRef.current = effect;
    api.current.onChange?.();
  }, [params, effect]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const reduce = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const mask = document.createElement("canvas");
    const mctx = mask.getContext("2d", { willReadFrequently: true });

    let w = 0;
    let h = 0;
    let dpr = 1;
    let nodes = [];
    let emitters = [];
    let washFixture = { x: 0, y: 0 };
    let bbox = { x0: 0, y0: 0, x1: 1, y1: 1 };
    const masks = new Map(); // symbol/text -> alpha data
    const litCache = new Map(); // symbol/text -> nodes inside the symbol
    let raf = 0;
    let running = false;
    let inView = true;
    let start = performance.now();
    let cueAt = -10;
    let cueColor = [255, 255, 255];
    let lastKey = "";
    let symbolAt = 0;
    const pointer = { x: -1, y: -1, at: -10 };
    const ripples = [];

    function build() {
      const rect = canvas.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const mobile = w < 640;
      const step = mobile ? 0.42 : 0.3;
      const camZ = -8;
      const camH = 3;
      const f = Math.min(w, h * 1.75) * 0.95;
      const cx = w / 2;
      const cy = h * 0.36;
      const project = (x, y, z) => {
        const d = z - camZ;
        return { sx: cx + (x * f) / d, sy: cy - ((y - camH) * f) / d, d };
      };

      const list = [];
      // Standing floor.
      for (let z = 2; z <= 7.2; z += step) {
        const half = 2.6 + (z - 2) * 0.55;
        for (let x = -half; x <= half + 1e-6; x += step) {
          list.push({
            x: x + (Math.random() - 0.5) * step * 0.35,
            y: 0,
            z: z + (Math.random() - 0.5) * step * 0.3,
            floor: true,
          });
        }
      }
      // Curved seating tiers.
      for (let R = 8.2; R <= 13.6; R += step * 1.05) {
        const y = (R - 7.6) * 0.75;
        const span = 1.0;
        const n = Math.ceil((2 * span * R) / step);
        for (let i = 0; i <= n; i++) {
          const a = -span + (2 * span * i) / n;
          list.push({
            x: Math.sin(a) * R * 0.95,
            y,
            z: Math.cos(a) * R,
            floor: false,
            a,
          });
        }
      }

      let maxX = 0;
      nodes = [];
      for (const n of list) {
        const p = project(n.x, n.y, n.z);
        if (p.sx < -20 || p.sx > w + 20 || p.sy < -20 || p.sy > h + 20)
          continue;
        maxX = Math.max(maxX, Math.abs(n.x));
        nodes.push({
          ...n,
          ...p,
          r: Math.max(0.7, (0.05 * f) / p.d),
          rnd: Math.random(),
        });
      }
      nodes.sort((a, b) => b.d - a.d);
      nodes.forEach((n, i) => {
        n.idx = i;
      });

      let x0 = Infinity;
      let y0 = Infinity;
      let x1 = -Infinity;
      let y1 = -Infinity;
      for (const n of nodes) {
        x0 = Math.min(x0, n.sx);
        y0 = Math.min(y0, n.sy);
        x1 = Math.max(x1, n.sx);
        y1 = Math.max(y1, n.sy);
      }
      bbox = { x0, y0, x1, y1 };
      const zMin = 2;
      const zMax = 13.6;
      for (const n of nodes) {
        n.u = n.x / maxX; // -1 left … 1 right
        n.v = (n.z - zMin) / (zMax - zMin); // 0 front … 1 back
        n.mx = (n.sx - x0) / (x1 - x0 || 1);
        n.my = (n.sy - y0) / (y1 - y0 || 1);
        n.dist = Math.hypot(n.u * 0.8, n.v);
      }

      const trussY = Math.max(h * 0.1, 52);
      // Moving heads on the truss, with the wash light in the middle.
      const xs = mobile ? [0.22, 0.78] : [0.2, 0.4, 0.6, 0.8];
      emitters = xs.map((fx, k) => ({
        x: w * fx,
        y: trussY,
        ax: w * fx,
        ay: (y0 + y1) / 2,
        rx: 10,
        ry: 5,
        on: 0,
        k,
      }));
      washFixture = { x: w * 0.5, y: trussY };

      const mw = 260;
      const mh = Math.max(40, Math.round((mw * (y1 - y0)) / (x1 - x0 || 1)));
      mask.width = mw;
      mask.height = mh;
      masks.clear();
      litCache.clear();
      onStats?.({ nodes: nodes.length });
    }

    function getMask(p) {
      const key = `${p.symbol}|${p.text}`;
      if (!masks.has(key)) {
        drawSymbol(mctx, mask.width, mask.height, p.symbol, p.text);
        masks.set(key, mctx.getImageData(0, 0, mask.width, mask.height).data);
      }
      return masks.get(key);
    }

    const sampleMask = (maskData, n) => {
      if (!maskData) return 0;
      const x = Math.min(
        mask.width - 1,
        Math.max(0, Math.round(n.mx * (mask.width - 1))),
      );
      const y = Math.min(
        mask.height - 1,
        Math.max(0, Math.round(n.my * (mask.height - 1))),
      );
      return maskData[(y * mask.width + x) * 4 + 3] / 255;
    };

    function colorFor(n, t, fx, p, base, palette) {
      const speed = p.speed ?? 1;
      const rainbow = p.color === "rainbow";
      const pick = (offset) =>
        rainbow ? hsl(frac(t * 0.08 * speed + offset), 0.85, 0.6) : base;

      switch (fx) {
        case "Colouring": {
          const beat = t * 2 * speed - n.rnd * 0.06;
          const pulse = 0.45 + 0.55 * Math.exp(-frac(beat) * 3.5);
          const c = rainbow
            ? hsl(frac(Math.floor(beat) * 0.17 + n.u * 0.05), 0.85, 0.6)
            : base;
          return [c, pulse];
        }
        case "Waving": {
          const dir = p.direction || "lr";
          const coord =
            dir === "lr"
              ? (n.u + 1) / 2
              : dir === "rl"
                ? (1 - n.u) / 2
                : dir === "fb"
                  ? n.v
                  : n.dist;
          const s =
            0.5 +
            0.5 * Math.sin(2 * Math.PI * (coord * 1.4 - t * 0.45 * speed));
          const crest = Math.pow(s, 4);
          const c = mix(
            palette[1],
            pick(coord * 0.5),
            Math.min(1, crest * 1.3),
          );
          return [c, 0.12 + crest * 0.88];
        }
        case "Symbol": {
          const data = getMask(p);
          const reveal = Math.min(1, (t - (p.since ?? symbolAt)) * 0.9 * speed);
          const m = n.mx < reveal * 1.1 ? sampleMask(data, n) : 0;
          const shimmer = 0.85 + 0.15 * Math.sin(t * 4 * speed + n.rnd * 6);
          if (m > 0.4) return [pick(n.mx * 0.3), shimmer];
          return [palette[1], 0.07 + 0.04 * Math.sin(t * 2 + n.rnd * 9)];
        }
        case "Grouping": {
          const groups = p.groups || 3;
          const zone = Math.min(
            groups - 1,
            Math.floor(((n.u + 1) / 2) * groups),
          );
          const activeZone = Math.floor(t * 1.4 * speed) % groups;
          const c = zone === 0 ? pick(0) : palette[(zone + 1) % palette.length];
          return [c, zone === activeZone ? 1 : 0.32];
        }
        case "Fading": {
          const s = 0.5 + 0.5 * Math.sin(t * 0.9 * speed - n.v * 1.2);
          const eased = s * s * (3 - 2 * s);
          const c = mix(
            pick(0),
            palette[2],
            0.5 + 0.5 * Math.sin(t * 0.25 * speed),
          );
          return [c, 0.05 + eased * 0.9];
        }
        case "Twinkle": {
          // Every wristband rolls a random on/off each beat with probability
          // `prob`, fading softly in and out.
          const prob = p.prob ?? 0.5;
          const ph = t * 1.6 * speed + n.rnd * 7.3;
          const slot = Math.floor(ph);
          const roll = frac(
            Math.sin(n.idx * 12.9898 + slot * 78.233) * 43758.5453,
          );
          if (roll >= prob) return [base, 0.04];
          const env = Math.pow(Math.sin(Math.PI * frac(ph)), 0.6);
          const c = rainbow
            ? hsl(frac(roll * 3.7 + t * 0.05), 0.85, 0.62)
            : base;
          return [c, 0.15 + 0.85 * env];
        }
        case "Interactive": {
          let i = 0.06;
          for (const r of ripples) {
            const age = t - r.t;
            const dd = Math.hypot(n.sx - r.x, (n.sy - r.y) * 1.6);
            const radius = age * 260 * speed;
            const band =
              Math.exp(-Math.pow((dd - radius) / 28, 2)) *
              Math.max(0, 1 - age / 1.8);
            i = Math.max(i, band);
          }
          if (t - pointer.at < 0.25) {
            const dd = Math.hypot(n.sx - pointer.x, (n.sy - pointer.y) * 1.4);
            i = Math.max(i, Math.exp(-Math.pow(dd / 55, 2)));
          }
          return [pick(n.rnd * 0.2), i];
        }
        default:
          return [base, 0.5];
      }
    }

    let showStart = 0;
    let showCue = -1;

    function draw(now) {
      const t = (now - start) / 1000;
      const isShow = effectRef.current === "Show";

      // Cue beams fire when the effect or its settings change.
      const raw = paramsRef.current || {};
      const key = isShow
        ? "Show"
        : `${effectRef.current}|${raw.color}|${raw.direction}|${raw.symbol}|${raw.text}|${raw.groups}|${raw.prob}`;
      if (key !== lastKey) {
        lastKey = key;
        cueAt = t;
        cueColor =
          raw.color === "rainbow" || isShow
            ? [255, 255, 255]
            : paletteFor(raw)[0];
        symbolAt = t;
        showStart = t;
        showCue = -1;
      }

      // Live show: pick the current cue (and the previous one to crossfade).
      let fx = effectRef.current;
      let p = raw;
      let prev = null;
      let xfade = 1;
      let strobe = 0;
      if (isShow) {
        // the first still frame is drawn ahead of real time; restart from now
        if (t < showStart) {
          showStart = t;
          showCue = -1;
        }
        const st = (t - showStart) % SHOW_TOTAL;
        const loopStart = t - st;
        let acc = 0;
        let idx = 0;
        while (idx < SHOW.length - 1 && st >= acc + SHOW[idx].dur)
          acc += SHOW[idx++].dur;
        const cue = SHOW[idx];
        const local = st - acc;
        fx = cue.fx;
        p = { ...cue.p, since: loopStart + acc };
        if (idx !== showCue) {
          showCue = idx;
          cueAt = t;
          cueColor =
            cue.p.color === "rainbow" ? [255, 255, 255] : paletteFor(cue.p)[0];
          cueCb.current?.(idx);
        }
        if (local < SHOW_XFADE) {
          const pi = (idx + SHOW.length - 1) % SHOW.length;
          const pc = SHOW[pi];
          const pStart =
            idx === 0 ? loopStart - pc.dur : loopStart + acc - pc.dur;
          prev = { fx: pc.fx, p: { ...pc.p, since: pStart } };
          xfade = Math.max(0, Math.min(1, local / SHOW_XFADE));
        }
        if (cue.strobe) strobe = Math.exp(-frac(t * 2) * 10);
      }
      const [base, palette] = paletteFor(p);
      const prevPal = prev ? paletteFor(prev.p) : null;

      // Wash light blinks a wide broadcast on every effect / colour change.
      if (t < cueAt) cueAt = t;
      const since = t - cueAt;
      const wash =
        since < 0.08 ? since / 0.08 : Math.exp(-(since - 0.08) / 0.32);

      // Interactive preview: idle ripples when nobody is pointing.
      if (fx === "Interactive") {
        if (
          t - pointer.at > 2 &&
          (!ripples.length || t - ripples[ripples.length - 1].t > 1.1)
        ) {
          const n = nodes[Math.floor(Math.random() * nodes.length)];
          if (n) ripples.push({ x: n.sx, y: n.sy, t });
        }
        while (ripples.length && t - ripples[0].t > 2) ripples.shift();
      }

      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#020203";
      ctx.fillRect(0, 0, w, h);

      // Ambient spill from the crowd.
      const amb = ctx.createRadialGradient(
        w / 2,
        h * 0.6,
        0,
        w / 2,
        h * 0.6,
        w * 0.6,
      );
      amb.addColorStop(0, `rgba(${base[0]},${base[1]},${base[2]},0.10)`);
      amb.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = amb;
      ctx.fillRect(0, 0, w, h);

      // Wide wash cone over the whole crowd.
      // IR is invisible to the audience: beams are only a faint hint of where
      // the signal goes (fainter still during the live show).
      const irLevel = isShow ? 0.12 : 0.3;
      if (wash > 0.01) drawWashCone(wash * irLevel);

      // Moving heads follow Waving, Symbol and Interactive; off otherwise.
      const beamRgb = p.color === "rainbow" ? [235, 235, 255] : base;
      drawHeads(t, fx, p, beamRgb, irLevel);

      ctx.globalCompositeOperation = "lighter";
      for (const n of nodes) {
        let [c, level] = colorFor(n, t, fx, p, base, palette);
        if (prev) {
          const [pc, pl] = colorFor(
            n,
            t,
            prev.fx,
            prev.p,
            prevPal[0],
            prevPal[1],
          );
          c = mix(pc, c, xfade);
          level = pl + (level - pl) * xfade;
        }
        if (strobe) level = Math.min(1, level + strobe * 0.45);
        if (wash > 0.01) {
          c = mix(c, cueColor, wash * 0.6);
          level = Math.min(1, level + wash * 0.4);
        }
        const i = Math.max(
          0,
          Math.min(1, level * (0.92 + 0.08 * Math.sin(t * 7 + n.rnd * 20))),
        );
        const r = n.r;
        if (i > 0.3) {
          ctx.fillStyle = `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${0.1 * i})`;
          ctx.beginPath();
          ctx.arc(n.sx, n.sy, r * 3.4, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.fillStyle = `rgba(${c[0] | 0},${c[1] | 0},${c[2] | 0},${0.18 + 0.82 * i})`;
        ctx.beginPath();
        ctx.arc(n.sx, n.sy, r * (0.75 + 0.35 * i), 0, Math.PI * 2);
        ctx.fill();
      }

      if (strobe > 0.05) {
        ctx.globalCompositeOperation = "lighter";
        ctx.fillStyle = `rgba(255,255,255,${0.07 * strobe})`;
        ctx.fillRect(0, 0, w, h);
      }

      // Truss, moving-head bodies and the wash fixture.
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = "rgba(255,255,255,0.12)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(w * 0.12, washFixture.y - 9);
      ctx.lineTo(w * 0.88, washFixture.y - 9);
      ctx.stroke();

      for (const e of emitters) {
        ctx.save();
        ctx.translate(e.x, e.y);
        ctx.rotate(Math.atan2(e.ay - e.y, e.ax - e.x) - Math.PI / 2);
        ctx.fillStyle = "#111";
        ctx.strokeStyle = `rgba(255,255,255,${0.25 + 0.3 * e.on})`;
        ctx.beginPath();
        ctx.roundRect(-7, -6, 14, 12, 3);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = `rgba(255,255,255,${0.15 + 0.75 * e.on})`;
        ctx.beginPath();
        ctx.arc(0, 5, 2.4, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      const { x: wx, y: wy } = washFixture;
      ctx.fillStyle = "#111";
      ctx.strokeStyle = "rgba(255,255,255,0.5)";
      ctx.beginPath();
      ctx.roundRect(wx - 13, wy - 6, 26, 11, 3);
      ctx.fill();
      ctx.stroke();
      const [cr, cg, cb] = cueColor;
      ctx.fillStyle = `rgba(${cr},${cg},${cb},${0.2 + 0.8 * wash})`;
      ctx.beginPath();
      ctx.roundRect(wx - 10, wy + 2, 20, 3, 1.5);
      ctx.fill();
      if (wash > 0.01) {
        ctx.globalCompositeOperation = "lighter";
        const glow = ctx.createRadialGradient(wx, wy + 4, 0, wx, wy + 4, 34);
        glow.addColorStop(0, `rgba(${cr},${cg},${cb},${0.55 * wash})`);
        glow.addColorStop(1, `rgba(${cr},${cg},${cb},0)`);
        ctx.fillStyle = glow;
        ctx.fillRect(wx - 34, wy - 30, 68, 68);
      }
      ctx.globalCompositeOperation = "source-over";
    }

    function drawWashCone(level) {
      const [r, g, b] = cueColor;
      const { x, y } = washFixture;
      const pad = (bbox.x1 - bbox.x0) * 0.06;
      ctx.globalCompositeOperation = "lighter";
      const grad = ctx.createLinearGradient(0, y, 0, bbox.y1);
      grad.addColorStop(0, `rgba(${r},${g},${b},${0.3 * level})`);
      grad.addColorStop(1, `rgba(${r},${g},${b},${0.06 * level})`);
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(x - 10, y + 4);
      ctx.lineTo(x + 10, y + 4);
      ctx.lineTo(bbox.x1 + pad, bbox.y1);
      ctx.lineTo(bbox.x0 - pad, bbox.y1);
      ctx.closePath();
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";
    }

    // Screen position of the crowd node closest to (u, v).
    const nodeAt = (u, v) => {
      let best = nodes[0];
      let bd = Infinity;
      for (const n of nodes) {
        const d = (n.u - u) ** 2 + ((n.v - v) * 1.3) ** 2;
        if (d < bd) {
          bd = d;
          best = n;
        }
      }
      return best ? { x: best.sx, y: best.sy } : { x: w / 2, y: h / 2 };
    };

    const litNodes = (p) => {
      const key = `${p.symbol}|${p.text}`;
      if (!litCache.has(key)) {
        const data = getMask(p);
        litCache.set(
          key,
          nodes
            .filter((n) => sampleMask(data, n) > 0.4)
            .sort((a, b) => a.mx - b.mx),
        );
      }
      return litCache.get(key);
    };

    // Screen bounds of a symbol's lit wristbands.
    const litBounds = (lit) => {
      if (lit.bounds) return lit.bounds;
      let x0 = Infinity;
      let y0 = Infinity;
      let x1 = -Infinity;
      let y1 = -Infinity;
      for (const n of lit) {
        x0 = Math.min(x0, n.sx);
        y0 = Math.min(y0, n.sy);
        x1 = Math.max(x1, n.sx);
        y1 = Math.max(y1, n.sy);
      }
      lit.bounds = { x0, y0, x1, y1 };
      return lit.bounds;
    };

    // Which heads are on, and where each one lands ({x, y, rx, ry} or null).
    // Waving: one head per wave crest. Symbol: one wide head over the whole
    // shape. Interactive: one head on the pointer. Anything else: all off.
    function headPlan(t, fx, p) {
      const H = emitters.length;
      const plan = new Array(H).fill(null);
      if (!H) return plan;
      const speed = p.speed ?? 1;
      const bw = bbox.x1 - bbox.x0;
      const bh = bbox.y1 - bbox.y0;
      const centre = Math.floor((H - 1) / 2);
      switch (fx) {
        case "Waving": {
          // crest n sits at coord = (0.25 + n + t·0.45·speed) / 1.4
          const dir = p.direction || "lr";
          const L = 1 / 1.4;
          const c0 = (0.25 + t * 0.45 * speed) / 1.4;
          const cMax = dir === "radial" ? 1.15 : 1;
          for (let n = Math.ceil(-c0 / L); c0 + n * L <= cMax; n++) {
            const c = c0 + n * L;
            if (c < 0) continue;
            let pt;
            let rx;
            let ry;
            if (dir === "lr" || dir === "rl") {
              pt = nodeAt(dir === "lr" ? 2 * c - 1 : 1 - 2 * c, 0.5);
              rx = bw * 0.05;
              ry = bh * 0.42;
            } else {
              pt = nodeAt(0, Math.min(1, c));
              rx = bw * (0.22 + 0.18 * Math.min(1, c));
              ry = bh * 0.07;
            }
            plan[((n % H) + H) % H] = { x: pt.x, y: pt.y, rx, ry };
          }
          break;
        }
        case "Symbol": {
          const lit = litNodes(p);
          if (!lit.length) break;
          const bd = litBounds(lit);
          // the beam widens with the drawing until it covers the whole logo
          const reveal =
            Math.min(1, (t - (p.since ?? symbolAt)) * 0.9 * speed) * 1.1;
          const xr = Math.max(
            bd.x0 + 12,
            Math.min(bd.x1, bbox.x0 + reveal * bw),
          );
          const pad = 14;
          plan[centre] = {
            x: (bd.x0 + xr) / 2,
            y: (bd.y0 + bd.y1) / 2,
            rx: (xr - bd.x0) / 2 + pad,
            ry: (bd.y1 - bd.y0) / 2 + pad,
          };
          break;
        }
        case "Interactive": {
          const rp = ripples[ripples.length - 1];
          const pt = t - pointer.at < 1.5 ? pointer : rp;
          if (pt)
            plan[centre] = { x: pt.x, y: pt.y, rx: bw * 0.06, ry: bw * 0.025 };
          break;
        }
        default:
          break;
      }
      return plan;
    }

    let lastT = 0;
    function drawHeads(t, fx, p, rgb, strength) {
      const dt = Math.min(0.1, Math.max(0, t - lastT));
      lastT = t;
      const ease = 1 - Math.exp(-dt * 7);
      const fade = 1 - Math.exp(-dt * 5);
      const [r, g, b] = rgb;
      const plan = headPlan(t, fx, p);
      const y0 = emitters[0]?.y ?? 50;
      const anyOn = emitters.reduce((m, e) => Math.max(m, e.on), 0);
      ctx.globalCompositeOperation = "lighter";
      if (anyOn > 0.01) {
        const haze = ctx.createLinearGradient(0, y0, 0, bbox.y1);
        haze.addColorStop(0, `rgba(${r},${g},${b},${0.04 * strength * anyOn})`);
        haze.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = haze;
        ctx.fillRect(0, y0, w, bbox.y1 - y0);
      }
      emitters.forEach((e, i) => {
        const tg = plan[i];
        if (tg) {
          // a head that was dark snaps to its first target before fading in
          const k = e.on < 0.05 ? 1 : ease;
          e.ax += (tg.x - e.ax) * k;
          e.ay += (tg.y - e.ay) * k;
          e.rx += (tg.rx - e.rx) * k;
          e.ry += (tg.ry - e.ry) * k;
        }
        e.on += ((tg ? 1 : 0) - e.on) * fade;
        const a = e.on * strength;
        if (a < 0.01) return;
        const grad = ctx.createLinearGradient(e.x, e.y, e.ax, e.ay);
        grad.addColorStop(0, `rgba(${r},${g},${b},${0.26 * a})`);
        grad.addColorStop(1, `rgba(${r},${g},${b},${0.08 * a})`);
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.moveTo(e.x - 2.5, e.y + 4);
        ctx.lineTo(e.x + 2.5, e.y + 4);
        ctx.lineTo(e.ax + e.rx, e.ay);
        ctx.lineTo(e.ax - e.rx, e.ay);
        ctx.closePath();
        ctx.fill();
        // spot where the beam lands
        const R = Math.max(e.rx, e.ry);
        ctx.save();
        ctx.translate(e.ax, e.ay);
        ctx.scale(e.rx / R, e.ry / R);
        const spot = ctx.createRadialGradient(0, 0, 0, 0, 0, R);
        spot.addColorStop(0, `rgba(${r},${g},${b},${0.3 * a})`);
        spot.addColorStop(0.8, `rgba(${r},${g},${b},${0.22 * a})`);
        spot.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.fillStyle = spot;
        ctx.beginPath();
        ctx.arc(0, 0, R, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      });
      ctx.globalCompositeOperation = "source-over";
    }

    function loop(now) {
      draw(now);
      raf = requestAnimationFrame(loop);
    }
    function play() {
      if (running || reduce || !inView || document.hidden) return;
      running = true;
      raf = requestAnimationFrame(loop);
    }
    function pause() {
      running = false;
      cancelAnimationFrame(raf);
    }

    // With reduced motion, redraw a still frame whenever settings change.
    api.current.onChange = () => {
      if (reduce) draw(start + 4000);
    };

    const onMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      const t = (performance.now() - start) / 1000;
      if (effectRef.current === "Interactive" && t - pointer.at > 0.12) {
        ripples.push({ x: pointer.x, y: pointer.y, t });
      }
      pointer.at = t;
    };

    build();
    draw(start + 4000);
    play();

    const ro = new ResizeObserver(() => {
      build();
      if (!running) draw(performance.now());
    });
    ro.observe(canvas);
    const io = new IntersectionObserver(([entry]) => {
      inView = entry.isIntersecting;
      if (inView) play();
      else pause();
    });
    io.observe(canvas);
    const onVis = () => (document.hidden ? pause() : play());
    document.addEventListener("visibilitychange", onVis);
    canvas.addEventListener("pointermove", onMove);
    canvas.addEventListener("pointerdown", onMove);

    return () => {
      pause();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      canvas.removeEventListener("pointermove", onMove);
      canvas.removeEventListener("pointerdown", onMove);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <canvas
      ref={canvasRef}
      className={`block h-full w-full touch-pan-y ${className}`}
    />
  );
}
