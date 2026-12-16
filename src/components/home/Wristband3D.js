"use client";

// Real-time 3D model (three.js / WebGL) of the 8-LED wristband that splits
// into its layers as `progress` (a framer-motion MotionValue, 0..1) grows.
// three.js is loaded only when the section comes near the viewport.

import { useEffect, useRef, useState } from "react";
import WristbandExplode from "@/components/home/WristbandExplode";
import { useCopy } from "@/i18n";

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

// Model units. Proportions follow the product: pod ~1.4 : 1, strap width
// ~0.42 of the pod width, AAA cells (44.5 x 10.5 mm) sized to the pod.
const R = 3; // strap radius
const STRAP_T = 0.2; // strap thickness
const STRAP_W = 0.84; // strap width
const ARC = (220 * Math.PI) / 180; // open bracelet, gap at the bottom
const POD_L = 2.8;
const POD_W = 2.0;
const SPREAD = 0.78; // extra gap between layers when fully exploded
const STRAP_LED_DEG = [38, 52, 66]; // each side of the pod

const clamp01 = (v) => Math.min(1, Math.max(0, v));

export default function Wristband3D({ progress, visible }) {
  const t = useCopy(COPY);
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const labelRefs = useRef([]);
  const titleRef = useRef(null);
  const [fallback, setFallback] = useState(false);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    let disposed = false;
    let cleanup = () => {};

    const init = async () => {
      const THREE = await import("three");
      const { RoundedBoxGeometry } =
        await import("three/addons/geometries/RoundedBoxGeometry.js");
      const { RoomEnvironment } =
        await import("three/addons/environments/RoomEnvironment.js");
      if (disposed) return;

      let renderer;
      try {
        renderer = new THREE.WebGLRenderer({
          canvas,
          antialias: true,
          alpha: true,
        });
      } catch {
        setFallback(true);
        return;
      }
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.05;

      const scene = new THREE.Scene();
      const pmrem = new THREE.PMREMGenerator(renderer);
      const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
      scene.environment = envTex;

      const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
      const key = new THREE.DirectionalLight(0xffffff, 1.6);
      key.position.set(5, 9, 7);
      scene.add(key, new THREE.HemisphereLight(0xbfd8ff, 0x1a1030, 0.5));
      const rim = new THREE.DirectionalLight(0x9f8cff, 1.1);
      rim.position.set(-6, 4, -6);
      scene.add(rim);

      // --- materials -------------------------------------------------------
      const silicone = new THREE.MeshPhysicalMaterial({
        color: 0xe6e6ec,
        roughness: 0.55,
        clearcoat: 0.25,
        clearcoatRoughness: 0.5,
        sheen: 0.4,
        sheenColor: 0xffffff,
      });
      const shell = new THREE.MeshPhysicalMaterial({
        color: 0xd6d6de,
        roughness: 0.5,
        clearcoat: 0.3,
      });
      // frosted diffuser: milky and see-through (no transmission, which
      // would refract the black page and turn grey)
      const cover = new THREE.MeshPhysicalMaterial({
        color: 0xffffff,
        emissive: 0x9a9aa6,
        roughness: 0.28,
        clearcoat: 0.6,
        transparent: true,
        opacity: 0.62,
        depthWrite: false,
      });
      const pcb = new THREE.MeshStandardMaterial({
        color: 0x0e3b2a,
        roughness: 0.45,
        metalness: 0.15,
      });
      const copper = new THREE.MeshStandardMaterial({
        color: 0xc58b3c,
        roughness: 0.35,
        metalness: 0.9,
      });
      const chip = new THREE.MeshStandardMaterial({
        color: 0x141418,
        roughness: 0.3,
        metalness: 0.3,
      });
      const irDome = new THREE.MeshPhysicalMaterial({
        color: 0x3b2a8a,
        roughness: 0.12,
        clearcoat: 1,
        transmission: 0.3,
        transparent: true,
      });
      const steel = new THREE.MeshStandardMaterial({
        color: 0xd2d5dc,
        roughness: 0.25,
        metalness: 0.95,
      });
      const sleeve = new THREE.MeshStandardMaterial({
        color: 0x1fae78,
        roughness: 0.4,
        metalness: 0.2,
      });
      const flex = new THREE.MeshStandardMaterial({
        color: 0x8a5a1c,
        roughness: 0.4,
        metalness: 0.5,
      });

      // soft round glow for LEDs
      const glowCanvas = document.createElement("canvas");
      glowCanvas.width = glowCanvas.height = 64;
      const g = glowCanvas.getContext("2d");
      const grad = g.createRadialGradient(32, 32, 0, 32, 32, 32);
      grad.addColorStop(0, "rgba(255,255,255,1)");
      grad.addColorStop(0.25, "rgba(255,255,255,0.55)");
      grad.addColorStop(1, "rgba(255,255,255,0)");
      g.fillStyle = grad;
      g.fillRect(0, 0, 64, 64);
      const glowTex = new THREE.CanvasTexture(glowCanvas);

      // --- geometry helpers -------------------------------------------------
      // Rounded-rectangle cross-section revolved into a strap arc around Z,
      // centred on the top of the circle.
      const strapArc = (radius, thick, width, arc, round) => {
        const pts = [];
        const hx = thick / 2;
        const hy = width / 2;
        const r = Math.min(round, hx, hy);
        const corners = [
          [radius + hx - r, hy - r, 0],
          [radius - hx + r, hy - r, Math.PI / 2],
          [radius - hx + r, -hy + r, Math.PI],
          [radius + hx - r, -hy + r, (3 * Math.PI) / 2],
        ];
        corners.forEach(([cx, cy, a0]) => {
          for (let k = 0; k <= 4; k += 1) {
            const a = a0 + (k / 4) * (Math.PI / 2);
            pts.push(
              new THREE.Vector2(cx + Math.cos(a) * r, cy + Math.sin(a) * r),
            );
          }
        });
        pts.push(pts[0].clone());
        const geo = new THREE.LatheGeometry(pts, 96, Math.PI - arc / 2, arc);
        geo.rotateX(Math.PI / 2); // circle in the XY plane, top at +Y
        return geo;
      };
      const onArc = (deg, radius) => {
        const a = (deg * Math.PI) / 180;
        return new THREE.Vector3(Math.sin(a) * radius, Math.cos(a) * radius, 0);
      };

      const meshes = [];
      const add = (parent, geo, mat, pos = [0, 0, 0], rot = [0, 0, 0]) => {
        const m = new THREE.Mesh(geo, mat);
        m.position.set(...pos);
        m.rotation.set(...rot);
        parent.add(m);
        meshes.push(m);
        return m;
      };

      const root = new THREE.Group();
      scene.add(root);
      const layers = Array.from({ length: 5 }, () => {
        const l = new THREE.Group();
        root.add(l);
        return l;
      });
      const top = R + STRAP_T / 2;

      // 0 · strap + base shell
      add(layers[0], strapArc(R, STRAP_T, STRAP_W, ARC, 0.08), silicone);
      for (const side of [-1, 1]) {
        const end = onArc((side * ARC * 90) / Math.PI, R);
        const cap = add(
          layers[0],
          new RoundedBoxGeometry(0.16, STRAP_T, STRAP_W, 3, 0.07),
          silicone,
          [end.x, end.y, 0],
        );
        cap.rotation.z = -((side * ARC) / 2);
      }
      add(
        layers[0],
        new RoundedBoxGeometry(POD_L, 0.42, POD_W, 5, 0.18),
        shell,
        [0, top + 0.02, 0],
      );

      // 1 · two AAA cells along the pod
      for (const z of [-0.32, 0.32]) {
        const cell = new THREE.Group();
        cell.position.set(0, top + 0.43, z);
        cell.rotation.z = Math.PI / 2;
        layers[1].add(cell);
        add(cell, new THREE.CylinderGeometry(0.19, 0.19, 1.85, 32), steel);
        add(
          cell,
          new THREE.CylinderGeometry(0.195, 0.195, 1.3, 32),
          sleeve,
          [0, -0.12, 0],
        );
        add(
          cell,
          new THREE.CylinderGeometry(0.07, 0.07, 0.07, 16),
          steel,
          [0, 0.96, 0],
        );
      }

      // 2 · PCB with controller chip and IR receiver
      const pcbY = top + 0.72;
      add(layers[2], new RoundedBoxGeometry(2.45, 0.06, 1.7, 2, 0.028), pcb, [
        0,
        pcbY,
        0,
      ]);
      add(layers[2], new RoundedBoxGeometry(0.55, 0.09, 0.55, 2, 0.02), chip, [
        0.15,
        pcbY + 0.07,
        0,
      ]);
      add(
        layers[2],
        new THREE.SphereGeometry(0.17, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2),
        irDome,
        [-0.85, pcbY + 0.03, 0],
      );
      [
        [0.75, 0.45],
        [0.8, -0.4],
        [-0.35, 0.5],
        [-0.4, -0.5],
        [0.95, 0.05],
      ].forEach(([x, z]) =>
        add(layers[2], new THREE.BoxGeometry(0.16, 0.05, 0.1), copper, [
          x,
          pcbY + 0.05,
          z,
        ]),
      );

      // 3 · LEDs: flex strip along the strap + 2 under the pod
      const ledY = top + 0.86;
      const leds = [];
      const addLed = (parent, pos, rotZ = 0) => {
        const mat = new THREE.MeshStandardMaterial({
          color: 0xffffff,
          emissive: 0x46c7de,
          emissiveIntensity: 2.4,
          roughness: 0.3,
        });
        const m = add(
          parent,
          new RoundedBoxGeometry(0.22, 0.07, 0.22, 2, 0.02),
          mat,
          [pos.x, pos.y, pos.z],
          [0, 0, rotZ],
        );
        const glow = new THREE.Sprite(
          new THREE.SpriteMaterial({
            map: glowTex,
            color: 0x46c7de,
            blending: THREE.AdditiveBlending,
            depthWrite: false,
            transparent: true,
          }),
        );
        glow.scale.setScalar(0.95);
        glow.position.copy(m.position);
        parent.add(glow);
        leds.push({ mat, glow });
      };
      add(layers[3], new RoundedBoxGeometry(1.7, 0.03, 0.42, 2, 0.012), flex, [
        0,
        ledY - 0.04,
        0,
      ]);
      addLed(layers[3], new THREE.Vector3(-0.55, ledY, 0));
      addLed(layers[3], new THREE.Vector3(0.55, ledY, 0));
      // strip follows the strap, lifted with this layer
      add(
        layers[3],
        strapArc(
          R + STRAP_T / 2 + 0.02,
          0.03,
          0.32,
          (150 * Math.PI) / 180,
          0.012,
        ),
        flex,
      );
      for (const side of [-1, 1]) {
        for (const deg of STRAP_LED_DEG) {
          const p = onArc(side * deg, R + STRAP_T / 2 + 0.06);
          addLed(layers[3], p, (-side * deg * Math.PI) / 180);
        }
      }

      // 4 · frosted diffuser cover
      add(
        layers[4],
        new RoundedBoxGeometry(POD_L, 0.56, POD_W, 6, 0.26),
        cover,
        [0, top + 1.08, 0],
      );

      // label anchors (right side of each layer, in layer space)
      const anchors = [
        new THREE.Vector3(POD_L / 2, top + 0.02, POD_W / 2),
        new THREE.Vector3(0.95, top + 0.43, 0.55),
        new THREE.Vector3(1.22, pcbY, 0.85),
        new THREE.Vector3(1.05, ledY, 0.3),
        new THREE.Vector3(POD_L / 2, top + 1.08, POD_W / 2),
      ];

      // --- render loop ----------------------------------------------------------
      const reduce = window.matchMedia(
        "(prefers-reduced-motion: reduce)",
      ).matches;
      const target = new THREE.Vector3();
      const tmp = new THREE.Vector3();
      const ledColor = new THREE.Color();
      let w = 1;
      let h = 1;
      const resize = () => {
        const r = wrap.getBoundingClientRect();
        w = Math.max(1, r.width);
        h = Math.max(1, r.height);
        renderer.setSize(w, h, false);
        camera.aspect = w / h;
        camera.updateProjectionMatrix();
      };
      resize();
      const ro = new ResizeObserver(resize);
      ro.observe(wrap);

      const start = performance.now();
      let raf = 0;
      let inView = false;
      const frame = (now) => {
        raf = requestAnimationFrame(frame);
        if (!inView || (visible && visible.get() < 0.01)) return;
        const time = (now - start) / 1000;
        const e = clamp01(progress.get());
        const ease = e * e * (3 - 2 * e);

        layers.forEach((l, i) => {
          l.position.y = i * SPREAD * ease;
        });
        root.rotation.y =
          -0.55 + (reduce ? 0 : Math.sin(time * 0.35) * 0.22) + ease * 0.35;
        root.rotation.x = 0.1;

        // camera eases back as the layers separate
        const narrow = w < 640;
        target.set(narrow ? 0.4 : 1.1, 1.7 + ease * 1.9, 0);
        const dist = (narrow ? 18 : 15.5) + ease * 5;
        camera.position.set(
          target.x + dist * 0.42,
          target.y + dist * 0.34,
          dist * 0.84,
        );
        camera.lookAt(target);

        leds.forEach((led, k) => {
          ledColor.setHSL((time * 0.07 + k * 0.045) % 1, 0.85, 0.6);
          led.mat.emissive.copy(ledColor);
          led.glow.material.color.copy(ledColor);
        });

        renderer.render(scene, camera);

        // labels follow their layer
        const fade = clamp01((ease - 0.4) / 0.5);
        root.updateMatrixWorld();
        anchors.forEach((a, i) => {
          const el = labelRefs.current[i];
          if (!el) return;
          tmp.copy(a).applyMatrix4(layers[i].matrixWorld).project(camera);
          const x = ((tmp.x + 1) / 2) * w;
          const y = ((1 - tmp.y) / 2) * h;
          el.style.transform = `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) translateY(-50%)`;
          el.style.opacity = fade.toFixed(3);
        });
        if (titleRef.current) titleRef.current.style.opacity = fade.toFixed(3);
      };
      raf = requestAnimationFrame(frame);

      const io = new IntersectionObserver(([entry]) => {
        inView = entry.isIntersecting;
      });
      io.observe(wrap);

      cleanup = () => {
        cancelAnimationFrame(raf);
        ro.disconnect();
        io.disconnect();
        scene.traverse((o) => {
          o.geometry?.dispose();
          if (o.material) o.material.dispose();
        });
        glowTex.dispose();
        envTex.dispose();
        pmrem.dispose();
        renderer.dispose();
      };
    };

    // Load three.js only when the section is close to the viewport.
    const near = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        near.disconnect();
        init().catch(() => setFallback(true));
      },
      { rootMargin: "800px 0px" },
    );
    near.observe(wrap);

    return () => {
      disposed = true;
      near.disconnect();
      cleanup();
    };
  }, [progress, visible]);

  if (fallback) return <WristbandExplode progress={progress} />;

  return (
    <div ref={wrapRef} className="absolute inset-0">
      <canvas ref={canvasRef} className="block h-full w-full" />
      <div
        ref={titleRef}
        className="absolute bottom-2 left-4 font-mono text-[10px] tracking-[0.18em] text-white/60 uppercase opacity-0"
      >
        {t.title}
      </div>
      {t.layers.map((label, i) => (
        <div
          key={label}
          ref={(el) => {
            labelRefs.current[i] = el;
          }}
          className="pointer-events-none absolute top-0 left-0 flex items-center gap-2 whitespace-nowrap opacity-0"
        >
          <span className="size-1.5 -translate-x-1/2 rounded-full bg-white shadow-[0_0_8px_#fff]" />
          <span className="h-px w-6 bg-white/40 sm:w-10" />
          <span className="-translate-y-px font-mono text-[9px] tracking-[0.14em] text-white/85 uppercase sm:text-[11px]">
            <span className="text-white/40">
              {String(i + 1).padStart(2, "0")} ·{" "}
            </span>
            {label}
          </span>
        </div>
      ))}
    </div>
  );
}
