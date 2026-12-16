"use client";

import { useEffect, useRef } from "react";

// Brand light colors fired by the transmitters.
const COLORS = [
  "#46C7DE",
  "#A500FF",
  "#CE56CF",
  "#FF6033",
  "#21D285",
  "#776AFF",
];

// Stadium in world units (camera looks toward +Z, Y is up).
// Standing floor zone in front, curved seating tiers rising behind it.
const Z_NEAR = 1.3;
const FLOOR_END = 6.4;
const X_HALF = 8;
const TIER_Z0 = 7.4; // front edge of the first tier
const TIER_D = 0.55; // depth of one step
const TIER_RISE = 0.34; // height of one step
const TIER_Y0 = 0.35; // first tier above the floor
const TIERS = 11;
const TIER_X = 10.5; // half width of the stand
const BOWL = 1.4; // how far the stand curves toward the stage at its ends
const Z_MAX = TIER_Z0 + TIERS * TIER_D - 0.3;

// Distance into the stand, with the bowl curve removed.
const standDepth = (X, Z) => Z + BOWL * Math.pow(X / TIER_X, 2);

// Height of the surface (floor or tier step) at a ground position.
function surfaceY(X, Z) {
  const ze = standDepth(X, Z);
  if (ze < TIER_Z0) return 0;
  const k = Math.min(TIERS - 1, Math.floor((ze - TIER_Z0) / TIER_D));
  return TIER_Y0 + k * TIER_RISE;
}

// Pulse timing.
const TRAVEL = 0.55; // seconds for the IR packet to reach the crowd
const RING_SPEED = 4.2; // world units per second
const RING_MAX = 8;
const RING_BAND = 0.38;

function hexToRgb(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}

const RGB = Object.fromEntries(COLORS.map((c) => [c, hexToRgb(c)]));

/**
 * Full-bleed canvas: two IR transmitters on a truss fire light pulses into a
 * perspective crowd of wristbands. Pointer aims the beams; click fires.
 */
export default function IRBeamCanvas({ className = "" }) {
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const hudAimRef = useRef(null);
  const hudNodesRef = useRef(null);
  const hudPulseRef = useRef(null);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    const reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;

    let w = 0;
    let h = 0;
    let horizon = 0;
    let focal = 0;
    let camH = 0;
    let cx = 0;
    let emitters = [];
    let washFixture = null;
    let points = [];
    let isMobile = false;
    let standTop = 0;

    const project = (X, Z, Y = 0) => ({
      x: cx + (focal * X) / Z,
      y: horizon + (focal * (camH - Y)) / Z,
    });
    const projectSurface = (X, Z) => project(X, Z, surfaceY(X, Z));

    // Screen point -> ground position on the floor or the stand steps.
    const unproject = (sx, sy) => {
      const clampX = (Z) =>
        Math.max(-X_HALF, Math.min(X_HALF, ((sx - cx) * Z) / focal));
      const screenY = (Z) => projectSurface(clampX(Z), Z).y;
      let lo = Z_NEAR + 0.4;
      let hi = Z_MAX;
      if (sy >= screenY(lo)) hi = lo;
      else if (sy <= screenY(hi)) lo = hi;
      for (let n = 0; n < 24 && hi - lo > 0.01; n += 1) {
        const mid = (lo + hi) / 2;
        if (screenY(mid) > sy) lo = mid;
        else hi = mid;
      }
      const Z = (lo + hi) / 2;
      return { X: clampX(Z), Z };
    };

    const addPoint = (X, Z, Y) => {
      const p = project(X, Z, Y);
      if (p.x < -20 || p.x > w + 20 || p.y > h + 20 || p.y < -20) return;
      points.push({
        X,
        Z,
        sx: p.x,
        sy: p.y,
        r: Math.max(0.7, Math.min(3.4, (focal * 0.018) / Z)),
        i: 0,
        color: COLORS[0],
        seed: Math.random() * Math.PI * 2,
      });
    };

    const buildCrowd = () => {
      points = [];
      // Standing floor: loose crowd, denser toward the back.
      const cols = isMobile ? 34 : 58;
      const rows = isMobile ? 16 : 20;
      for (let r = 0; r < rows; r += 1) {
        const t = r / (rows - 1);
        const Z = Z_NEAR + (FLOOR_END - Z_NEAR) * Math.pow(t, 1.25);
        for (let c = 0; c < cols; c += 1) {
          const X =
            -X_HALF +
            (2 * X_HALF * c) / (cols - 1) +
            (Math.random() - 0.5) * ((2 * X_HALF) / cols) * 0.9;
          addPoint(X, Z + (Math.random() - 0.5) * 0.12, 0);
        }
      }
      // Seating tiers: one orderly row of seats per step, following the bowl.
      const seats = isMobile ? 46 : 78;
      for (let k = 0; k < TIERS; k += 1) {
        const ze = TIER_Z0 + (k + 0.5) * TIER_D;
        const Y = TIER_Y0 + k * TIER_RISE + 0.12;
        const offset = k % 2 ? 0.5 : 0;
        for (let c = 0; c < seats; c += 1) {
          const X = -TIER_X + (2 * TIER_X * (c + offset)) / seats;
          addPoint(X, ze - BOWL * Math.pow(X / TIER_X, 2), Y);
        }
      }
    };

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      w = rect.width;
      h = rect.height;
      isMobile = w < 768;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      canvas.style.width = `${w}px`;
      canvas.style.height = `${h}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      horizon = h * (isMobile ? 0.36 : 0.42);
      focal = isMobile ? w * 0.9 : w * 0.5;
      camH = ((h * 1.04 - horizon) * Z_NEAR) / focal;
      cx = isMobile ? w * 0.5 : w * 0.64;

      const trussY = isMobile ? h * 0.14 : h * 0.16;
      emitters = isMobile
        ? [
            { x: w * 0.18, y: trussY, label: "TX-01" },
            { x: w * 0.82, y: trussY, label: "TX-02" },
          ]
        : [
            { x: w * 0.44, y: trussY, label: "TX-01" },
            { x: w * 0.9, y: trussY, label: "TX-02" },
          ];
      washFixture = {
        x: isMobile ? w * 0.5 : w * 0.67,
        y: trussY,
        label: "WASH-01",
      };
      standTop = projectSurface(0, Z_MAX).y - 12;
      buildCrowd();
    };

    // --- state -----------------------------------------------------------
    const aim = { X: 0, Z: 5 };
    const pointer = { x: 0, y: 0, last: -Infinity };
    let pulses = [];
    let nextAutoFire = 0.6;
    let autoEmitter = 0;
    let colorIndex = 0;
    let start = performance.now();
    let lastFrame = start;
    let lastHud = 0;
    let raf = 0;
    let running = false;

    // Wash / par light: one wide IR broadcast over the whole crowd,
    // alternating a solid look and a fade look.
    let wash = null;
    let nextWash = 3.2;
    let washCount = 0;
    const WASH = { solid: 2.2, fade: 2.8 };
    const fireWash = (t) => {
      const mode = washCount % 2 === 0 ? "solid" : "fade";
      washCount += 1;
      const color = COLORS[(colorIndex + 2) % COLORS.length];
      wash = { born: t, mode, color, dur: WASH[mode] };
      // the wash takes over: drop moving-head pulses still in flight
      pulses = [];
      window.dispatchEvent(
        new CustomEvent("livibe:cue", {
          detail: { color, mode, duration: WASH[mode] * 1000 },
        }),
      );
      // let the wash read clearly: moving heads wait until it releases
      nextAutoFire = Math.max(nextAutoFire, t + WASH[mode] * 0.85);
      nextWash = t + 7.5;
    };
    const washLevel = (t) => {
      if (!wash) return 0;
      const u = (t - wash.born) / wash.dur;
      if (u >= 1) {
        wash = null;
        return 0;
      }
      if (wash.mode === "fade") return Math.sin(Math.PI * u);
      if (u < 0.06) return u / 0.06;
      if (u < 0.65) return 1;
      return 1 - (u - 0.65) / 0.35;
    };

    const fire = (t, emitterIndex, strong = false) => {
      const color = COLORS[colorIndex % COLORS.length];
      pulses.push({
        e: emitterIndex,
        born: t,
        X: aim.X + (Math.random() - 0.5) * 0.6,
        Z: aim.Z + (Math.random() - 0.5) * 0.6,
        color,
        strength: strong ? 1 : 0.85,
      });
      if (pulses.length > 10) pulses.shift();
    };

    // --- drawing helpers ---------------------------------------------------
    const drawFloorGrid = () => {
      ctx.lineWidth = 1;
      ctx.strokeStyle = "rgba(255,255,255,0.045)";
      ctx.beginPath();
      for (let X = -X_HALF; X <= X_HALF; X += 2) {
        const a = project(X, Z_NEAR);
        const b = project(X, FLOOR_END + 0.4);
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
      }
      for (let Z = 2; Z <= FLOOR_END; Z += 1.5) {
        const a = project(-X_HALF, Z);
        const b = project(X_HALF, Z);
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
      }
      ctx.stroke();

      // Stand: riser and tread edge of every step, curved like a bowl.
      const curve = (ze, Y) => {
        ctx.beginPath();
        for (let s = 0; s <= 40; s += 1) {
          const X = -TIER_X + (2 * TIER_X * s) / 40;
          const q = project(X, ze - BOWL * Math.pow(X / TIER_X, 2), Y);
          if (s === 0) ctx.moveTo(q.x, q.y);
          else ctx.lineTo(q.x, q.y);
        }
        ctx.stroke();
      };
      for (let k = 0; k <= TIERS; k += 1) {
        const ze = TIER_Z0 + k * TIER_D;
        const below = k === 0 ? 0 : TIER_Y0 + (k - 1) * TIER_RISE;
        const top = TIER_Y0 + Math.min(k, TIERS - 1) * TIER_RISE;
        ctx.strokeStyle = `rgba(255,255,255,${k === 0 ? 0.11 : 0.05})`;
        curve(ze, below);
        if (k < TIERS) curve(ze, top);
      }

      // Horizon haze
      const g = ctx.createLinearGradient(0, horizon - 60, 0, horizon + 40);
      g.addColorStop(0, "rgba(119,106,255,0)");
      g.addColorStop(0.6, "rgba(119,106,255,0.07)");
      g.addColorStop(1, "rgba(119,106,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, horizon - 60, w, 100);
    };

    const drawTruss = () => {
      const y = emitters[0].y - 26;
      const x0 = isMobile ? 0 : w * 0.34;
      const x1 = w;
      ctx.strokeStyle = "rgba(255,255,255,0.22)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(x0, y);
      ctx.lineTo(x1, y);
      ctx.moveTo(x0, y - 10);
      ctx.lineTo(x1, y - 10);
      for (let x = x0, k = 0; x < x1; x += 14, k += 1) {
        ctx.moveTo(x, k % 2 ? y : y - 10);
        ctx.lineTo(x + 14, k % 2 ? y - 10 : y);
      }
      ctx.stroke();
    };

    const drawEmitter = (em, target, heat) => {
      const ang = Math.atan2(target.y - em.y, target.x - em.x);
      ctx.save();
      ctx.translate(em.x, em.y);

      // Hanging bracket
      ctx.strokeStyle = "rgba(255,255,255,0.35)";
      ctx.beginPath();
      ctx.moveTo(-9, -26);
      ctx.lineTo(-9, -6);
      ctx.moveTo(9, -26);
      ctx.lineTo(9, -6);
      ctx.stroke();

      ctx.rotate(ang);
      // Head body
      ctx.strokeStyle = "rgba(255,255,255,0.75)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(-14, -11, 26, 22, 4);
      ctx.stroke();
      // Lens
      ctx.beginPath();
      ctx.ellipse(13, 0, 3, 9, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.globalCompositeOperation = "lighter";
      const glow = ctx.createRadialGradient(14, 0, 0, 14, 0, 26);
      glow.addColorStop(0, `rgba(255,255,255,${0.25 + heat * 0.6})`);
      glow.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(14, 0, 26, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";
      ctx.restore();

      ctx.fillStyle = "rgba(255,255,255,0.45)";
      ctx.font = "10px var(--next-font-mono), ui-monospace, monospace";
      ctx.fillText(em.label, em.x + 20, em.y - 14);
    };

    const drawWashCone = (level, rgb) => {
      if (level <= 0.01) return;
      const [r, g, b] = rgb;
      const f = washFixture;
      const spread = isMobile ? w * 0.75 : w * 0.45;
      const grad = ctx.createLinearGradient(0, f.y, 0, h);
      grad.addColorStop(0, `rgba(${r},${g},${b},${0.32 * level})`);
      grad.addColorStop(0.35, `rgba(${r},${g},${b},${0.12 * level})`);
      grad.addColorStop(1, `rgba(${r},${g},${b},${0.03 * level})`);
      ctx.globalCompositeOperation = "lighter";
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(f.x - 9, f.y + 10);
      ctx.lineTo(f.x + 9, f.y + 10);
      ctx.lineTo(cx + spread, h);
      ctx.lineTo(cx - spread, h);
      ctx.closePath();
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";
    };

    const drawWashFixture = (level, rgb) => {
      const f = washFixture;
      const [r, g, b] = rgb;
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.strokeStyle = "rgba(255,255,255,0.35)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(-12, -26);
      ctx.lineTo(-12, -4);
      ctx.moveTo(12, -26);
      ctx.lineTo(12, -4);
      ctx.stroke();
      // can body, lens facing the crowd
      ctx.strokeStyle = "rgba(255,255,255,0.75)";
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      ctx.roundRect(-15, -12, 30, 20, 5);
      ctx.stroke();
      ctx.beginPath();
      ctx.ellipse(0, 9, 14, 3.5, 0, 0, Math.PI * 2);
      ctx.stroke();
      if (level > 0.01) {
        ctx.globalCompositeOperation = "lighter";
        const glow = ctx.createRadialGradient(0, 10, 0, 0, 10, 34);
        glow.addColorStop(0, `rgba(${r},${g},${b},${0.85 * level})`);
        glow.addColorStop(1, `rgba(${r},${g},${b},0)`);
        ctx.fillStyle = glow;
        ctx.beginPath();
        ctx.arc(0, 10, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.globalCompositeOperation = "source-over";
      }
      ctx.restore();
      ctx.fillStyle = "rgba(255,255,255,0.45)";
      ctx.font = "10px var(--next-font-mono), ui-monospace, monospace";
      ctx.fillText(f.label, f.x + 22, f.y - 14);
    };

    const drawBeam = (em, target, t, heat, rgb) => {
      const dx = target.x - em.x;
      const dy = target.y - em.y;
      const len = Math.hypot(dx, dy) || 1;
      const nx = -dy / len;
      const ny = dx / len;
      const [r, g, b] = rgb;

      // Cone edges (dashed)
      ctx.setLineDash([3, 6]);
      ctx.lineWidth = 1;
      ctx.strokeStyle = `rgba(255,255,255,${0.12 + heat * 0.15})`;
      ctx.beginPath();
      const spread = Math.min(70, len * 0.12);
      ctx.moveTo(em.x, em.y);
      ctx.lineTo(target.x + nx * spread, target.y + ny * spread);
      ctx.moveTo(em.x, em.y);
      ctx.lineTo(target.x - nx * spread, target.y - ny * spread);
      ctx.stroke();
      ctx.setLineDash([]);

      // IR wave lines
      ctx.globalCompositeOperation = "lighter";
      const grad = ctx.createLinearGradient(em.x, em.y, target.x, target.y);
      grad.addColorStop(0, `rgba(${r},${g},${b},${0.05 + heat * 0.4})`);
      grad.addColorStop(1, `rgba(${r},${g},${b},${0.15 + heat * 0.5})`);
      ctx.strokeStyle = grad;
      ctx.lineWidth = 1.1;
      const lines = 4;
      const steps = 70;
      for (let k = 0; k < lines; k += 1) {
        ctx.beginPath();
        for (let s = 0; s <= steps; s += 1) {
          const u = s / steps;
          const offset =
            Math.sin(u * 26 - t * 9 + k * 1.6) * (3 + 7 * u) +
            (k - (lines - 1) / 2) * spread * 0.42 * u;
          const x = em.x + dx * u + nx * offset;
          const y = em.y + dy * u + ny * offset;
          if (s === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.stroke();
      }
      ctx.globalCompositeOperation = "source-over";
    };

    const drawPacket = (em, target, u, rgb) => {
      const [r, g, b] = rgb;
      const x = em.x + (target.x - em.x) * u;
      const y = em.y + (target.y - em.y) * u;
      ctx.globalCompositeOperation = "lighter";
      const glow = ctx.createRadialGradient(x, y, 0, x, y, 22);
      glow.addColorStop(0, `rgba(${r},${g},${b},0.9)`);
      glow.addColorStop(1, `rgba(${r},${g},${b},0)`);
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(x, y, 22, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = "rgba(255,255,255,0.95)";
      ctx.beginPath();
      ctx.arc(x, y, 2, 0, Math.PI * 2);
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";
    };

    const drawRing = (p, R, alpha) => {
      const [r, g, b] = RGB[p.color];
      ctx.strokeStyle = `rgba(${r},${g},${b},${alpha})`;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      let started = false;
      for (let s = 0; s <= 64; s += 1) {
        const a = (s / 64) * Math.PI * 2;
        const Z = p.Z + Math.sin(a) * R;
        if (Z < Z_NEAR * 0.8) {
          started = false;
          continue;
        }
        const X = p.X + Math.cos(a) * R;
        const q = projectSurface(X, Z);
        if (!started) {
          ctx.moveTo(q.x, q.y);
          started = true;
        } else ctx.lineTo(q.x, q.y);
      }
      ctx.stroke();
    };

    // --- frame ---------------------------------------------------------------
    const frame = (now) => {
      const t = (now - start) / 1000;
      const dt = Math.min(0.05, (now - lastFrame) / 1000);
      lastFrame = now;

      // Aim: follow the pointer when active, otherwise sweep the crowd.
      let target;
      if (t - pointer.last < 2.5 && pointer.y > standTop) {
        target = unproject(pointer.x, pointer.y);
      } else {
        target = {
          X: Math.sin(t * 0.21) * 4.2,
          Z: 5.4 + Math.sin(t * 0.33 + 1.2) * 3.6,
        };
      }
      const k = 1 - Math.exp(-dt * 5);
      aim.X += (target.X - aim.X) * k;
      aim.Z += (target.Z - aim.Z) * k;

      if (t >= nextWash) fireWash(t);
      const wl = washLevel(t);

      if (t >= nextAutoFire) {
        fire(t, autoEmitter);
        autoEmitter = (autoEmitter + 1) % emitters.length;
        if (autoEmitter === 0) colorIndex += 1;
        nextAutoFire = t + 0.85;
      }

      // Light up wristbands hit by expanding rings.
      const decay = Math.exp(-dt * 1.9);
      for (const pt of points) pt.i *= decay;
      if (wl > 0) {
        // the wash reaches every wristband at once
        const v = wl * 0.85;
        for (const pt of points) {
          if (v >= pt.i) {
            pt.i = v;
            pt.color = wash.color;
          }
        }
      }
      pulses = pulses.filter(
        (p) => t - p.born < TRAVEL + RING_MAX / RING_SPEED,
      );
      // Tell the page when a cue reaches the crowd (hero wristband reacts).
      for (const p of pulses) {
        if (!p.landed && t - p.born >= TRAVEL) {
          p.landed = true;
          window.dispatchEvent(
            new CustomEvent("livibe:cue", { detail: { color: p.color } }),
          );
        }
      }
      for (const p of pulses) {
        const age = t - p.born - TRAVEL;
        if (age < 0) continue;
        const R = age * RING_SPEED;
        const falloff = 1 - R / RING_MAX;
        for (const pt of points) {
          const d = Math.hypot(pt.X - p.X, pt.Z - p.Z);
          if (Math.abs(d - R) < RING_BAND) {
            const v = p.strength * (0.35 + 0.65 * falloff);
            if (v > pt.i) {
              pt.i = v;
              pt.color = p.color;
            }
          }
        }
      }

      // --- render ---
      ctx.fillStyle = "#000";
      ctx.fillRect(0, 0, w, h);
      drawFloorGrid();

      // Crowd
      let lit = 0;
      for (const pt of points) {
        const twinkle = 0.5 + 0.5 * Math.sin(t * 1.3 + pt.seed);
        ctx.fillStyle = `rgba(255,255,255,${0.1 + twinkle * 0.08})`;
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, pt.r * 0.8, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = "lighter";
      for (const pt of points) {
        if (pt.i < 0.04) continue;
        if (pt.i > 0.2) lit += 1;
        const [r, g, b] = RGB[pt.color];
        ctx.fillStyle = `rgba(${r},${g},${b},${pt.i * 0.22})`;
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, pt.r * 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.fillStyle = `rgba(${r},${g},${b},${Math.min(1, pt.i * 1.2)})`;
        ctx.beginPath();
        ctx.arc(pt.sx, pt.sy, pt.r * 1.25, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalCompositeOperation = "source-over";

      // Rings
      for (const p of pulses) {
        const age = t - p.born - TRAVEL;
        if (age < 0) continue;
        const R = age * RING_SPEED;
        drawRing(p, R, Math.max(0, 0.55 * (1 - R / RING_MAX)));
      }

      // Wash, beams, packets, emitters
      drawTruss();
      const washRgb = RGB[wash ? wash.color : COLORS[0]];
      drawWashCone(wl, washRgb);
      drawWashFixture(wl, washRgb);
      const aimScreen = projectSurface(aim.X, aim.Z);
      emitters.forEach((em, idx) => {
        let heat = 0;
        let color = COLORS[colorIndex % COLORS.length];
        for (const p of pulses) {
          if (p.e !== idx) continue;
          const u = (t - p.born) / TRAVEL;
          if (u >= 0 && u <= 1) {
            heat = Math.max(heat, 1 - u * 0.5);
            color = p.color;
          }
        }
        drawBeam(em, aimScreen, t, heat, RGB[color]);
      });
      for (const p of pulses) {
        const u = (t - p.born) / TRAVEL;
        if (u >= 0 && u <= 1) {
          drawPacket(emitters[p.e], projectSurface(p.X, p.Z), u, RGB[p.color]);
        }
      }
      emitters.forEach((em, idx) => {
        const recent = pulses.some(
          (p) => p.e === idx && t - p.born < TRAVEL * 0.6,
        );
        drawEmitter(em, aimScreen, recent ? 1 : 0);
      });

      // Aim reticle
      ctx.strokeStyle = "rgba(255,255,255,0.6)";
      ctx.lineWidth = 1;
      ctx.beginPath();
      const s = 7;
      ctx.moveTo(aimScreen.x - s * 2, aimScreen.y);
      ctx.lineTo(aimScreen.x - s, aimScreen.y);
      ctx.moveTo(aimScreen.x + s, aimScreen.y);
      ctx.lineTo(aimScreen.x + s * 2, aimScreen.y);
      ctx.moveTo(aimScreen.x, aimScreen.y - s * 2);
      ctx.lineTo(aimScreen.x, aimScreen.y - s);
      ctx.moveTo(aimScreen.x, aimScreen.y + s);
      ctx.lineTo(aimScreen.x, aimScreen.y + s * 2);
      ctx.stroke();

      // HUD text (throttled, written straight to the DOM)
      if (now - lastHud > 120) {
        lastHud = now;
        if (hudAimRef.current)
          hudAimRef.current.textContent = `X ${aim.X >= 0 ? "+" : ""}${aim.X.toFixed(2)}  Z ${aim.Z.toFixed(2)}`;
        if (hudNodesRef.current)
          hudNodesRef.current.textContent = `${String(lit).padStart(4, "0")} / ${points.length}`;
        if (hudPulseRef.current)
          hudPulseRef.current.textContent =
            pulses[pulses.length - 1]?.color ?? "—";
      }
    };

    const loop = (now) => {
      frame(now);
      raf = requestAnimationFrame(loop);
    };

    const startLoop = () => {
      if (running || reduceMotion) return;
      running = true;
      lastFrame = performance.now();
      raf = requestAnimationFrame(loop);
    };
    const stopLoop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    // --- events ----------------------------------------------------------------
    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (x < 0 || y < 0 || x > rect.width || y > rect.height) return;
      pointer.x = x;
      pointer.y = y;
      pointer.last = (performance.now() - start) / 1000;
    };
    const onPointerDown = (e) => {
      if (e.target.closest("a, button, input, textarea")) return;
      onPointerMove(e);
      const t = (performance.now() - start) / 1000;
      colorIndex += 1;
      emitters.forEach((_, idx) => fire(t + idx * 0.08, idx, true));
      nextAutoFire = t + 1.2;
    };

    resize();
    if (reduceMotion) {
      // Static frame with a few lit rings.
      for (let n = 0; n < 3; n += 1) fire(0, n % 2);
      frame(start + 1400);
    }

    const ro = new ResizeObserver(() => {
      resize();
      if (reduceMotion) frame(start + 1400);
    });
    ro.observe(wrap);

    let inView = false;
    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView && !document.hidden) startLoop();
        else stopLoop();
      },
      { threshold: 0 },
    );
    io.observe(wrap);

    const onVisibility = () => {
      if (document.hidden) stopLoop();
      else if (inView) startLoop();
    };
    document.addEventListener("visibilitychange", onVisibility);

    const section = wrap.parentElement;
    section.addEventListener("pointermove", onPointerMove);
    section.addEventListener("pointerdown", onPointerDown);

    return () => {
      stopLoop();
      ro.disconnect();
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
      section.removeEventListener("pointermove", onPointerMove);
      section.removeEventListener("pointerdown", onPointerDown);
    };
  }, []);

  return (
    <div ref={wrapRef} className={className} aria-hidden="true">
      <canvas ref={canvasRef} className="block h-full w-full" />

      {/* HUD */}
      <div className="pointer-events-none absolute right-6 bottom-6 hidden flex-col items-end gap-1 font-mono text-[10px] tracking-[0.18em] text-white/45 uppercase md:flex">
        <span>IR link · simulated</span>
        <span>
          Aim <span ref={hudAimRef} className="text-white/80" />
        </span>
        <span>
          Nodes lit <span ref={hudNodesRef} className="text-white/80" />
        </span>
        <span>
          Last cue <span ref={hudPulseRef} className="text-white/80" />
        </span>
      </div>
    </div>
  );
}
