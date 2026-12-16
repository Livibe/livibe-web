"use client";

// Real-time LED crowd simulator. A stadium seen from the stage: a standing
// floor in front and curved seating tiers behind it. Every node is one
// wristband; each effect computes its color and brightness per frame.

import { useEffect, useRef } from "react";

const BRAND = ["#46C7DE", "#776AFF", "#A500FF", "#CE56CF", "#FF6033", "#21D285"];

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

const mix = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];
const frac = (x) => x - Math.floor(x);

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
    ctx.bezierCurveTo(cx - k * 2.1, cy - k * 0.2, cx - k * 0.9, cy - k * 1.6, cx, cy - k * 0.55);
    ctx.bezierCurveTo(cx + k * 0.9, cy - k * 1.6, cx + k * 2.1, cy - k * 0.2, cx, cy + k * 1.05);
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

export default function EffectSimulator({ effect = "Colouring", params, onStats, className = "" }) {
  const canvasRef = useRef(null);
  const paramsRef = useRef(params);
  const effectRef = useRef(effect);
  const api = useRef({});

  useEffect(() => {
    paramsRef.current = params;
    effectRef.current = effect;
    api.current.onChange?.();
  }, [params, effect]);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const mask = document.createElement("canvas");
    const mctx = mask.getContext("2d", { willReadFrequently: true });

    let w = 0;
    let h = 0;
    let dpr = 1;
    let nodes = [];
    let emitters = [];
    let bbox = { x0: 0, y0: 0, x1: 1, y1: 1 };
    let maskData = null;
    let maskKey = "";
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
          list.push({ x: x + (Math.random() - 0.5) * step * 0.35, y: 0, z: z + (Math.random() - 0.5) * step * 0.3, floor: true });
        }
      }
      // Curved seating tiers.
      for (let R = 8.2; R <= 13.6; R += step * 1.05) {
        const y = (R - 7.6) * 0.75;
        const span = 1.0;
        const n = Math.ceil((2 * span * R) / step);
        for (let i = 0; i <= n; i++) {
          const a = -span + (2 * span * i) / n;
          list.push({ x: Math.sin(a) * R * 0.95, y, z: Math.cos(a) * R, floor: false, a });
        }
      }

      let maxX = 0;
      nodes = [];
      for (const n of list) {
        const p = project(n.x, n.y, n.z);
        if (p.sx < -20 || p.sx > w + 20 || p.sy < -20 || p.sy > h + 20) continue;
        maxX = Math.max(maxX, Math.abs(n.x));
        nodes.push({ ...n, ...p, r: Math.max(0.7, (0.05 * f) / p.d), rnd: Math.random() });
      }
      nodes.sort((a, b) => b.d - a.d);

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
      emitters = mobile
        ? [{ x: w * 0.25, y: trussY }, { x: w * 0.75, y: trussY }]
        : [{ x: w * 0.3, y: trussY }, { x: w * 0.5, y: trussY }, { x: w * 0.7, y: trussY }];

      const mw = 260;
      const mh = Math.max(40, Math.round((mw * (y1 - y0)) / (x1 - x0 || 1)));
      mask.width = mw;
      mask.height = mh;
      maskKey = "";
      onStats?.({ nodes: nodes.length });
    }

    function ensureMask(p) {
      const key = `${p.symbol}|${p.text}|${mask.width}x${mask.height}`;
      if (key === maskKey) return;
      maskKey = key;
      drawSymbol(mctx, mask.width, mask.height, p.symbol, p.text);
      maskData = mctx.getImageData(0, 0, mask.width, mask.height).data;
    }

    const sampleMask = (n) => {
      if (!maskData) return 0;
      const x = Math.min(mask.width - 1, Math.max(0, Math.round(n.mx * (mask.width - 1))));
      const y = Math.min(mask.height - 1, Math.max(0, Math.round(n.my * (mask.height - 1))));
      return maskData[(y * mask.width + x) * 4 + 3] / 255;
    };

    function colorFor(n, t, fx, p, base, palette) {
      const speed = p.speed ?? 1;
      const rainbow = p.color === "rainbow";
      const pick = (offset) => (rainbow ? hsl(frac(t * 0.08 * speed + offset), 0.85, 0.6) : base);

      switch (fx) {
        case "Colouring": {
          const beat = t * 2 * speed - n.rnd * 0.06;
          const pulse = 0.45 + 0.55 * Math.exp(-frac(beat) * 3.5);
          const c = rainbow ? hsl(frac(Math.floor(beat) * 0.17 + n.u * 0.05), 0.85, 0.6) : base;
          return [c, pulse];
        }
        case "Waving": {
          const dir = p.direction || "lr";
          const coord =
            dir === "lr" ? (n.u + 1) / 2 : dir === "rl" ? (1 - n.u) / 2 : dir === "fb" ? n.v : n.dist;
          const s = 0.5 + 0.5 * Math.sin(2 * Math.PI * (coord * 1.4 - t * 0.45 * speed));
          const crest = Math.pow(s, 4);
          const c = mix(palette[1], pick(coord * 0.5), Math.min(1, crest * 1.3));
          return [c, 0.12 + crest * 0.88];
        }
        case "Symbol": {
          ensureMask(p);
          const reveal = Math.min(1, (t - symbolAt) * 0.9 * speed);
          const m = n.mx < reveal * 1.1 ? sampleMask(n) : 0;
          const shimmer = 0.85 + 0.15 * Math.sin(t * 4 * speed + n.rnd * 6);
          if (m > 0.4) return [pick(n.mx * 0.3), shimmer];
          return [palette[1], 0.07 + 0.04 * Math.sin(t * 2 + n.rnd * 9)];
        }
        case "Grouping": {
          const groups = p.groups || 3;
          const zone = Math.min(groups - 1, Math.floor(((n.u + 1) / 2) * groups));
          const activeZone = Math.floor(t * 1.4 * speed) % groups;
          const c = zone === 0 ? pick(0) : palette[(zone + 1) % palette.length];
          return [c, zone === activeZone ? 1 : 0.32];
        }
        case "Fading": {
          const s = 0.5 + 0.5 * Math.sin(t * 0.9 * speed - n.v * 1.2);
          const eased = s * s * (3 - 2 * s);
          const c = mix(pick(0), palette[2], 0.5 + 0.5 * Math.sin(t * 0.25 * speed));
          return [c, 0.05 + eased * 0.9];
        }
        case "Interactive": {
          let i = 0.06;
          for (const r of ripples) {
            const age = t - r.t;
            const dd = Math.hypot(n.sx - r.x, (n.sy - r.y) * 1.6);
            const radius = age * 260 * speed;
            const band = Math.exp(-Math.pow((dd - radius) / 28, 2)) * Math.max(0, 1 - age / 1.8);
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

    function draw(now) {
      const t = (now - start) / 1000;
      const p = paramsRef.current || {};
      const fx = effectRef.current;
      const base = p.color && p.color !== "rainbow" ? hexToRgb(p.color) : hexToRgb(BRAND[0]);
      const palette = [base, ...BRAND.filter((c) => c !== p.color).map(hexToRgb)];

      // Cue beams fire when the effect or its settings change.
      const key = `${fx}|${p.color}|${p.direction}|${p.symbol}|${p.text}|${p.groups}`;
      if (key !== lastKey) {
        lastKey = key;
        cueAt = t;
        cueColor = p.color === "rainbow" ? [255, 255, 255] : base;
        symbolAt = t;
      }

      // Interactive preview: idle ripples when nobody is pointing.
      if (fx === "Interactive") {
        if (t - pointer.at > 2 && (!ripples.length || t - ripples[ripples.length - 1].t > 1.1)) {
          const n = nodes[Math.floor(Math.random() * nodes.length)];
          if (n) ripples.push({ x: n.sx, y: n.sy, t });
        }
        while (ripples.length && t - ripples[0].t > 2) ripples.shift();
      }

      ctx.globalCompositeOperation = "source-over";
      ctx.fillStyle = "#020203";
      ctx.fillRect(0, 0, w, h);

      // Ambient spill from the crowd.
      const amb = ctx.createRadialGradient(w / 2, h * 0.6, 0, w / 2, h * 0.6, w * 0.6);
      amb.addColorStop(0, `rgba(${base[0]},${base[1]},${base[2]},0.10)`);
      amb.addColorStop(1, "rgba(0,0,0,0)");
      ctx.fillStyle = amb;
      ctx.fillRect(0, 0, w, h);

      ctx.globalCompositeOperation = "lighter";
      for (const n of nodes) {
        const [c, raw] = colorFor(n, t, fx, p, base, palette);
        const i = Math.max(0, Math.min(1, raw * (0.92 + 0.08 * Math.sin(t * 7 + n.rnd * 20))));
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

      // Truss + IR emitters, with beams on each new cue.
      ctx.globalCompositeOperation = "source-over";
      ctx.strokeStyle = "rgba(255,255,255,0.12)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(w * 0.15, emitters[0]?.y - 6);
      ctx.lineTo(w * 0.85, emitters[0]?.y - 6);
      ctx.stroke();

      const beam = Math.max(0, 1 - (t - cueAt) / 0.9);
      ctx.globalCompositeOperation = "lighter";
      for (const e of emitters) {
        if (beam > 0) {
          const tx = (bbox.x0 + bbox.x1) / 2 + (e.x - w / 2) * 0.6;
          const ty = (bbox.y0 + bbox.y1) / 2;
          const g = ctx.createLinearGradient(e.x, e.y, tx, ty);
          g.addColorStop(0, `rgba(${cueColor[0]},${cueColor[1]},${cueColor[2]},${0.5 * beam})`);
          g.addColorStop(1, `rgba(${cueColor[0]},${cueColor[1]},${cueColor[2]},0)`);
          ctx.strokeStyle = g;
          ctx.lineWidth = 2;
          ctx.setLineDash([8, 10]);
          ctx.lineDashOffset = -t * 60;
          ctx.beginPath();
          ctx.moveTo(e.x, e.y);
          ctx.lineTo(tx, ty);
          ctx.stroke();
          ctx.setLineDash([]);
        }
        ctx.fillStyle = "#111";
        ctx.strokeStyle = "rgba(255,255,255,0.45)";
        ctx.globalCompositeOperation = "source-over";
        ctx.fillRect(e.x - 9, e.y - 6, 18, 11);
        ctx.strokeRect(e.x - 9, e.y - 6, 18, 11);
        ctx.fillStyle = beam > 0 ? `rgba(255,255,255,${0.5 + 0.5 * beam})` : "rgba(255,255,255,0.5)";
        ctx.beginPath();
        ctx.arc(e.x, e.y + 1, 2, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalCompositeOperation = "lighter";
      }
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

  return <canvas ref={canvasRef} className={`block h-full w-full touch-pan-y ${className}`} />;
}
