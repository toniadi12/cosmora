"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { gsap } from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

/* Faithful port of "Cosmora Cinematic Hero": 400vh sticky Three.js scene
   (floating course cards, knowledge nodes, connections, particles) driven by
   a GSAP ScrollTrigger timeline — camera dolly + reveal + text A→B crossfade. */
function buildScene(refs: {
  canvas: HTMLCanvasElement;
  sticky: HTMLElement;
  hero: HTMLElement;
  textA: HTMLElement;
  textB: HTMLElement;
  scroll: HTMLElement;
}) {
  gsap.registerPlugin(ScrollTrigger);
  const { canvas, sticky, hero, textA, textB, scroll } = refs;

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.25;

  const scene = new THREE.Scene();
  scene.background = new THREE.Color(0x2d3630);
  scene.fog = new THREE.FogExp2(0x2d3630, 0.03);

  const camera = new THREE.PerspectiveCamera(55, 1, 0.1, 80);
  camera.position.set(0, 0.4, 7.5);

  let W = sticky.offsetWidth || window.innerWidth;
  let H = sticky.offsetHeight || window.innerHeight;
  const applySize = () => {
    W = sticky.offsetWidth || window.innerWidth;
    H = sticky.offsetHeight || window.innerHeight;
    renderer.setSize(W, H);
    camera.aspect = W / H;
    camera.updateProjectionMatrix();
  };
  applySize();
  const onResize = () => applySize();
  window.addEventListener("resize", onResize, { passive: true });
  // ResizeObserver menangkap perubahan ukuran container yang tidak memicu event window
  const sizeObserver = new ResizeObserver(onResize);
  sizeObserver.observe(sticky);

  scene.add(new THREE.AmbientLight(0x2d3630, 2.5));
  const sun = new THREE.DirectionalLight(0xa0a6a3, 2.8);
  sun.position.set(5, 8, 4);
  scene.add(sun);
  const goldPt = new THREE.PointLight(0x868b86, 5, 20);
  goldPt.position.set(-5, 5, 2);
  scene.add(goldPt);
  const rimL = new THREE.PointLight(0x3a4840, 2.5, 14);
  rimL.position.set(6, -4, -2);
  scene.add(rimL);

  // ── Card textures (canvas 2D drawn onto plane meshes) ──────────
  const BAR = (g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, c: string) => {
    if (w > 0.5) { g.fillStyle = c; g.fillRect(x, y, w, h); }
  };
  const TXT = (g: CanvasRenderingContext2D, c: string, f: string, s: string, x: number, y: number) => {
    g.fillStyle = c; g.font = f; g.fillText(s, x, y);
  };
  const mkTex = (fn: (g: CanvasRenderingContext2D) => void) => {
    const cv = document.createElement("canvas"); cv.width = 512; cv.height = 320;
    const g = cv.getContext("2d")!;
    g.fillStyle = "#3a4840"; g.fillRect(0, 0, 512, 320);
    g.strokeStyle = "rgba(160,166,163,0.20)"; g.lineWidth = 1; g.strokeRect(1, 1, 510, 318);
    g.fillStyle = "rgba(160,166,163,0.055)"; g.fillRect(0, 0, 512, 64);
    g.fillStyle = "rgba(255,255,255,0.03)"; g.fillRect(0, 64, 512, 1);
    fn(g);
    return new THREE.CanvasTexture(cv);
  };

  const textures = [
    mkTex((g) => {
      TXT(g, "#A0A6A3", "500 9px system-ui", "LEARNING MODULE", 22, 26);
      TXT(g, "#FDFEFD", "bold 14px system-ui", "Cybersecurity Fundamentals", 22, 50);
      BAR(g, 22, 78, 468, 4, "rgba(160,166,163,0.14)");
      BAR(g, 22, 78, 468 * 0.72, 4, "#A0A6A3");
      TXT(g, "#A0A6A3", "10px system-ui", "72% complete · 8 of 11 modules", 22, 100);
      ["Phishing Awareness", "Network Security Basics", "Data Protection & GDPR"].forEach((s, i) => {
        g.beginPath(); g.arc(26, 124 + i * 30, 3, 0, Math.PI * 2); g.fillStyle = "rgba(160,166,163,0.65)"; g.fill();
        TXT(g, "#7a9a88", "11px system-ui", s, 40, 128 + i * 30);
      });
    }),
    mkTex((g) => {
      TXT(g, "#868B86", "500 9px system-ui", "CERTIFICATE OF COMPLETION", 22, 26);
      const cx = 256, cy = 148;
      [50, 40, 30].forEach((r, i) => { g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.strokeStyle = `rgba(160,166,163,${0.35 - i * 0.08})`; g.lineWidth = 1; g.stroke(); });
      g.beginPath(); g.moveTo(cx - 16, cy + 2); g.lineTo(cx - 3, cy + 15); g.lineTo(cx + 20, cy - 14);
      g.strokeStyle = "#868B86"; g.lineWidth = 2.5; g.lineCap = "round"; g.lineJoin = "round"; g.stroke();
      g.textAlign = "center";
      TXT(g, "#FDFEFD", "bold 12px system-ui", "Data Privacy Essentials", cx, 220);
      TXT(g, "#868B86", "10px system-ui", "June 2026 · Score: 96%", cx, 238);
      g.textAlign = "left";
    }),
    mkTex((g) => {
      TXT(g, "#A0A6A3", "500 9px system-ui", "EMPLOYEE PROFILE", 22, 26);
      g.beginPath(); g.arc(46, 44, 22, 0, Math.PI * 2); g.fillStyle = "rgba(160,166,163,0.18)"; g.fill();
      g.strokeStyle = "rgba(160,166,163,0.45)"; g.lineWidth = 1; g.stroke();
      g.textAlign = "center"; TXT(g, "#A0A6A3", "bold 12px system-ui", "RD", 46, 49); g.textAlign = "left";
      TXT(g, "#FDFEFD", "bold 12px system-ui", "Reza Dermawan", 76, 38);
      TXT(g, "#A0A6A3", "9.5px system-ui", "Engineering · Senior", 76, 54);
      g.beginPath(); g.arc(490, 44, 5, 0, Math.PI * 2); g.fillStyle = "rgba(160,166,163,0.8)"; g.fill();
      ([["Cybersecurity", 0.88], ["Leadership", 0.62], ["Data Analysis", 0.76]] as [string, number][]).forEach(([s, v], i) => {
        TXT(g, "#A0A6A3", "10px system-ui", s, 22, 92 + i * 38);
        BAR(g, 22, 97 + i * 38, 468, 5, "rgba(160,166,163,0.12)");
        BAR(g, 22, 97 + i * 38, 468 * v, 5, "#A0A6A3");
      });
    }),
    mkTex((g) => {
      TXT(g, "#A0A6A3", "500 9px system-ui", "LEARNING ANALYTICS", 22, 26);
      TXT(g, "#FDFEFD", "bold 24px system-ui", "2.1M", 22, 56);
      TXT(g, "#A0A6A3", "8.5px system-ui", "ACTIVE LEARNERS", 22, 72);
      TXT(g, "#FDFEFD", "bold 24px system-ui", "98%", 264, 56);
      TXT(g, "#868B86", "8.5px system-ui", "COMPLETION RATE", 264, 72);
      const pts = [0.82, 0.65, 0.74, 0.48, 0.56, 0.32, 0.42, 0.18];
      const cx = 22, cy = 105, cw = 468, ch = 90;
      [0.33, 0.66, 1].forEach((v) => { g.strokeStyle = "rgba(160,166,163,0.08)"; g.lineWidth = 1; g.beginPath(); g.moveTo(cx, cy + v * ch); g.lineTo(cx + cw, cy + v * ch); g.stroke(); });
      g.beginPath();
      pts.forEach((v, i) => { const px = cx + (i / (pts.length - 1)) * cw, py = cy + v * ch; i === 0 ? g.moveTo(px, py) : g.lineTo(px, py); });
      g.strokeStyle = "rgba(160,166,163,0.72)"; g.lineWidth = 2; g.lineJoin = "round"; g.lineCap = "round"; g.stroke();
      pts.forEach((v, i) => { g.beginPath(); g.arc(cx + (i / (pts.length - 1)) * cw, cy + v * ch, 3, 0, Math.PI * 2); g.fillStyle = "#A0A6A3"; g.fill(); });
    }),
    mkTex((g) => {
      TXT(g, "#868B86", "500 9px system-ui", "DEPARTMENT MAP", 22, 26);
      const ns: [number, number][] = [[256, 60], [130, 130], [256, 130], [382, 130], [130, 210], [256, 210], [382, 210]];
      const es: [number, number][] = [[0, 1], [0, 2], [0, 3], [1, 4], [2, 5], [3, 6]];
      g.strokeStyle = "rgba(160,166,163,0.28)"; g.lineWidth = 1;
      es.forEach(([a, b]) => { g.beginPath(); g.moveTo(ns[a][0], ns[a][1]); g.lineTo(ns[b][0], ns[b][1]); g.stroke(); });
      ns.forEach(([x, y], i) => {
        g.beginPath(); g.arc(x, y, i === 0 ? 14 : 10, 0, Math.PI * 2);
        g.fillStyle = i === 0 ? "rgba(160,166,163,0.38)" : "rgba(160,166,163,0.18)"; g.fill();
        g.strokeStyle = "rgba(160,166,163,0.55)"; g.lineWidth = 1; g.stroke();
      });
      ["Engineering", "Product", "Design"].forEach((s, i) => {
        g.textAlign = "center"; TXT(g, "#868B86", "9px system-ui", s, ns[i + 4][0], ns[i + 4][1] + 24); g.textAlign = "left";
      });
    }),
    mkTex((g) => {
      TXT(g, "#A0A6A3", "500 9px system-ui", "SKILLS MATRIX", 22, 26);
      const skills = ["React", "Python", "Lead", "Comm", "Data", "Security", "Design", "Agile"];
      const vals = [0.9, 0.7, 0.8, 0.85, 0.6, 0.95, 0.5, 0.75];
      const cs = 54, gap = 4, sx = 22, sy = 76;
      skills.forEach((s, i) => {
        const col = i % 4, row = Math.floor(i / 4), x = sx + col * (cs + gap), y = sy + row * 92;
        BAR(g, x, y, cs, 50, "rgba(160,166,163,0.07)");
        BAR(g, x, y + 50 - 50 * vals[i], cs, 50 * vals[i], `rgba(160,166,163,${0.22 + vals[i] * 0.45})`);
        g.textAlign = "center"; TXT(g, "#A0A6A3", "9px system-ui", s, x + cs / 2, y + 62); g.textAlign = "left";
      });
    }),
    mkTex((g) => {
      TXT(g, "#868B86", "500 9px system-ui", "LEARNING PATH", 22, 26);
      const steps = ["Onboard", "Core", "Advanced", "Lead", "Expert"], y = 120, x0 = 44, sW = 106;
      g.strokeStyle = "rgba(160,166,163,0.18)"; g.lineWidth = 2; g.setLineDash([5, 5]);
      g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + sW * 4, y); g.stroke(); g.setLineDash([]);
      g.strokeStyle = "rgba(160,166,163,0.65)"; g.lineWidth = 2;
      g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + sW * 2, y); g.stroke();
      steps.forEach((s, i) => {
        const x = x0 + sW * i;
        g.beginPath(); g.arc(x, y, i <= 2 ? 12 : 8, 0, Math.PI * 2);
        g.fillStyle = i <= 2 ? "rgba(160,166,163,0.4)" : "rgba(255,255,255,0.05)"; g.fill();
        g.strokeStyle = i <= 2 ? "rgba(160,166,163,0.75)" : "rgba(255,255,255,0.1)"; g.lineWidth = 1.5; g.stroke();
        if (i <= 2) { g.textAlign = "center"; TXT(g, "#868B86", "bold 9px system-ui", String(i + 1), x, y + 4); g.textAlign = "left"; }
        g.textAlign = "center"; TXT(g, "#868B86", "9px system-ui", s, x, y + 26); g.textAlign = "left";
      });
    }),
    mkTex((g) => {
      TXT(g, "#A0A6A3", "500 9px system-ui", "LEARNING STREAK", 22, 26);
      TXT(g, "#FDFEFD", "bold 32px system-ui", "42", 22, 58);
      TXT(g, "#A0A6A3", "10px system-ui", "day streak", 90, 48);
      TXT(g, "#A0A6A3", "9px system-ui", "Best: 67 days", 90, 64);
      const cs = 18, gap = 3, sx = 22, sy = 80;
      for (let r = 0; r < 5; r++) for (let c = 0; c < 22; c++) {
        const v = Math.random();
        BAR(g, sx + c * (cs + gap), sy + r * (cs + gap), cs, cs, v > 0.5 ? `rgba(160,166,163,${0.15 + v * 0.6})` : "rgba(160,166,163,0.04)");
      }
      TXT(g, "#A0A6A3", "9px system-ui", "Last 110 days of activity", 22, 208);
    }),
  ];

  // ── Card meshes ────────────────────────────────────────────────
  const plGeo = new THREE.PlaneGeometry(2.4, 1.5);
  const cardData: { p: [number, number, number]; r: [number, number, number] }[] = [
    { p: [-3.2, 0.7, 1.0], r: [-0.06, 0.32, 0.04] },
    { p: [2.8, -0.5, 1.6], r: [0.09, -0.26, -0.03] },
    { p: [-1.7, -1.6, -0.1], r: [0.11, 0.2, 0.04] },
    { p: [2.1, 1.7, -1.0], r: [-0.05, -0.16, 0.02] },
    { p: [-0.7, 2.1, -1.8], r: [0.05, 0.11, -0.05] },
    { p: [3.1, -2.0, -0.5], r: [-0.09, -0.21, 0.03] },
    { p: [-3.0, -0.7, 2.2], r: [0.06, 0.27, -0.04] },
    { p: [0.7, -2.7, 0.6], r: [0.08, 0.15, 0.05] },
  ];
  const cards = cardData.map(({ p, r }, i) => {
    const mat = new THREE.MeshStandardMaterial({
      map: textures[i], transparent: true, opacity: 0, roughness: 0.9, metalness: 0.03,
      emissive: new THREE.Color(i % 2 === 0 ? 0x091a10 : 0x140e02), emissiveIntensity: 0.25,
    });
    const mesh = new THREE.Mesh(plGeo, mat);
    mesh.position.set(...p); mesh.rotation.set(...r);
    scene.add(mesh);
    return { mesh, mat, bp: [...p] as number[], br: [...r] as number[], ph: Math.random() * Math.PI * 2 };
  });

  // ── Knowledge nodes ────────────────────────────────────────────
  const nPos: [number, number, number][] = [
    [-1.5, 0.3, 0.7], [0.7, 0.7, 1.1], [1.7, 0.1, 0.4], [-1.8, -0.8, 0.6], [1.2, -1.0, 0.9],
    [0.0, 1.1, 0.3], [-0.4, -0.2, 0.1], [1.5, 0.9, -0.4], [-1.1, 0.8, -0.6], [0.4, -0.6, -0.2],
  ];
  const nGeo = new THREE.IcosahedronGeometry(0.09, 1);
  const nodes = nPos.map((p, i) => {
    const gold = i >= 5, col = gold ? 0x868b86 : 0xa0a6a3;
    const mat = new THREE.MeshStandardMaterial({ color: col, emissive: new THREE.Color(col), emissiveIntensity: 0, roughness: 0.12, metalness: 0.65 });
    const mesh = new THREE.Mesh(nGeo, mat);
    mesh.position.set(...p); mesh.scale.setScalar(0);
    scene.add(mesh);
    const light = new THREE.PointLight(col, 0, 4.5);
    light.position.set(...p); scene.add(light);
    return { mesh, mat, light, bp: [...p] as number[], ph: Math.random() * Math.PI * 2 };
  });

  // ── Connections ────────────────────────────────────────────────
  const cPairs: [number, number][] = [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0], [1, 5], [5, 6], [6, 7], [7, 8], [8, 9], [0, 6], [2, 7], [3, 8], [4, 9], [5, 2], [1, 8]];
  const connections = cPairs.map(([a, b], i) => {
    const A = new THREE.Vector3(...nPos[a]), B = new THREE.Vector3(...nPos[b]);
    const pts = Array.from({ length: 28 }, (_, j) => A.clone().lerp(B, j / 27));
    const geo = new THREE.BufferGeometry().setFromPoints(pts);
    const mat = new THREE.LineDashedMaterial({ color: i % 2 === 0 ? 0xa0a6a3 : 0x868b86, transparent: true, opacity: 0, dashSize: 0.1, gapSize: 0.07, blending: THREE.AdditiveBlending, depthWrite: false });
    const line = new THREE.Line(geo, mat);
    line.computeLineDistances(); scene.add(line);
    return { line, mat };
  });

  // ── Particles ──────────────────────────────────────────────────
  const N = 2600, pP = new Float32Array(N * 3), pC = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    pP[i * 3] = (Math.random() - 0.5) * 15; pP[i * 3 + 1] = (Math.random() - 0.5) * 15; pP[i * 3 + 2] = (Math.random() - 0.5) * 15;
    const g = Math.random() < 0.2;
    pC[i * 3] = g ? 0.65 : 0.37; pC[i * 3 + 1] = g ? 0.71 : 0.74; pC[i * 3 + 2] = g ? 0.43 : 0.5;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pP, 3));
  pGeo.setAttribute("color", new THREE.BufferAttribute(pC, 3));
  const pMat = new THREE.PointsMaterial({ size: 0.02, vertexColors: true, transparent: true, opacity: 0.42, blending: THREE.AdditiveBlending, depthWrite: false });
  const points = new THREE.Points(pGeo, pMat); scene.add(points);

  // ── GSAP scroll timeline ───────────────────────────────────────
  const tl = gsap.timeline({ scrollTrigger: { trigger: hero, start: "top top", end: "bottom bottom", scrub: 2.2 } });
  tl.fromTo(camera.position, { z: 7.5, y: 0.4 }, { z: 2.2, y: -0.1, ease: "none" }, 0);
  cards.forEach((c, i) => tl.fromTo(c.mat, { opacity: 0 }, { opacity: 0.88, ease: "none", duration: 0.12 }, i * 0.014));
  cards.forEach((c, i) => tl.fromTo(c.mat, { emissiveIntensity: 0.25 }, { emissiveIntensity: 2.2, ease: "none", duration: 0.32 }, 0.1 + i * 0.018));
  nodes.forEach((n, i) => {
    tl.fromTo(n.mesh.scale, { x: 0, y: 0, z: 0 }, { x: 1, y: 1, z: 1, ease: "none", duration: 0.15 }, 0.22 + i * 0.025);
    tl.fromTo(n.mat, { emissiveIntensity: 0 }, { emissiveIntensity: 2.4, ease: "none", duration: 0.18 }, 0.28 + i * 0.025);
    tl.fromTo(n.light, { intensity: 0 }, { intensity: 1.3, ease: "none", duration: 0.18 }, 0.28 + i * 0.025);
  });
  connections.forEach((c, i) => tl.fromTo(c.mat, { opacity: 0 }, { opacity: 0.68, ease: "none", duration: 0.2 }, 0.42 + i * 0.014));
  tl.fromTo(goldPt, { intensity: 5 }, { intensity: 11, ease: "none" }, 0.4);
  tl.fromTo(textA, { opacity: 1 }, { opacity: 0, ease: "none", duration: 0.14 }, 0.6);
  tl.fromTo(textB, { opacity: 0 }, { opacity: 1, ease: "none", duration: 0.15 }, 0.73);
  tl.fromTo(scroll, { opacity: 1 }, { opacity: 0, ease: "none", duration: 0.05 }, 0.02);

  // ── Animation ticker ───────────────────────────────────────────
  const clock = new THREE.Clock();
  const tick = () => {
    const t = clock.getElapsedTime();
    cards.forEach((c) => {
      c.mesh.position.y = c.bp[1] + Math.sin(t * 0.38 + c.ph) * 0.07;
      c.mesh.rotation.y = c.br[1] + Math.sin(t * 0.22 + c.ph) * 0.012;
      c.mesh.rotation.x = c.br[0] + Math.cos(t * 0.18 + c.ph) * 0.007;
    });
    nodes.forEach((n) => {
      n.mesh.position.y = n.bp[1] + Math.sin(t * 0.55 + n.ph) * 0.045;
      if (n.mat.emissiveIntensity > 0) n.light.intensity = 1.3 + Math.sin(t * 1.8 + n.ph) * 0.3;
    });
    connections.forEach((c) => {
      if (c.mat.opacity > 0.01) {
        const m = c.mat as unknown as { dashOffset: number };
        m.dashOffset = (m.dashOffset ?? 0) - 0.007;
      }
    });
    points.rotation.y = t * 0.016;
    points.rotation.x = Math.sin(t * 0.009) * 0.055;
    camera.position.x = Math.sin(t * 0.07) * 0.18;
    camera.lookAt(0, 0, 0);
    renderer.render(scene, camera);
  };
  gsap.ticker.add(tick);

  return () => {
    gsap.ticker.remove(tick);
    tl.scrollTrigger?.kill();
    tl.kill();
    window.removeEventListener("resize", onResize);
    sizeObserver.disconnect();
    renderer.dispose();
  };
}

export function Hero() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const heroRef = useRef<HTMLElement>(null);
  const textARef = useRef<HTMLDivElement>(null);
  const textBRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!canvasRef.current || !stickyRef.current || !heroRef.current || !textARef.current || !textBRef.current || !scrollRef.current) return;
    return buildScene({
      canvas: canvasRef.current,
      sticky: stickyRef.current,
      hero: heroRef.current,
      textA: textARef.current,
      textB: textBRef.current,
      scroll: scrollRef.current,
    });
  }, []);

  return (
    <section ref={heroRef} id="hero-sec" style={{ height: "400vh", position: "relative", background: "#2D3630" }}>
      <div ref={stickyRef} style={{ position: "sticky", top: 0, height: "100vh", overflow: "hidden" }}>
        <canvas ref={canvasRef} style={{ position: "absolute", inset: 0, width: "100%", height: "100%", display: "block" }} />

        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(90deg,rgba(11,18,17,0.96) 0%,rgba(11,18,17,0.55) 38%,transparent 62%)", pointerEvents: "none", zIndex: 5 }} />

        {/* Text A — initial */}
        <div ref={textARef} style={{ position: "absolute", left: "8%", right: "6%", top: "50%", transform: "translateY(-50%)", zIndex: 10, maxWidth: 560, willChange: "opacity" }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 8, border: "1px solid rgba(160,166,163,0.22)", borderRadius: 100, padding: "5px 14px", marginBottom: 36, animation: "ch-fadeInUp 0.7s ease 0.15s both" }}>
            <span style={{ width: 5, height: 5, borderRadius: "50%", background: "#A0A6A3", flex: "none" }} />
            <span style={{ fontFamily: "var(--font-jetbrains), monospace", fontSize: 10, color: "#A0A6A3", letterSpacing: "1.2px" }}>Enterprise Learning Platform</span>
          </div>
          <h1 style={{ fontSize: "clamp(38px,10.5vw,86px)", fontWeight: 800, color: "#FDFEFD", letterSpacing: "-2.5px", lineHeight: 1.02, margin: "0 0 24px" }}>
            <span style={{ display: "block", overflow: "hidden", paddingBottom: "0.04em" }}>
              <span style={{ display: "inline-block", animation: "ch-wordRise 1.1s cubic-bezier(.16,1,.3,1) 0.28s both" }}>Where knowledge</span>
            </span>
            <span style={{ display: "block", overflow: "hidden", paddingBottom: "0.04em" }}>
              <span style={{ display: "inline-block", color: "#A0A6A3", animation: "ch-wordRise 1.1s cubic-bezier(.16,1,.3,1) 0.46s both" }}>becomes power.</span>
            </span>
          </h1>
          <p style={{ fontSize: 16, color: "rgba(245,245,242,0.48)", lineHeight: 1.72, margin: "0 0 40px", maxWidth: 430, fontWeight: 400, animation: "ch-fadeInUp 0.8s ease 0.82s both" }}>
            Connect your entire organization through a single learning intelligence platform. Real insight. Real growth.
          </p>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 12, animation: "ch-fadeInUp 0.7s ease 1.02s both" }}>
            <a href="/register" style={{ padding: "14px 32px", borderRadius: 100, background: "#A0A6A3", fontSize: 14, fontWeight: 700, color: "#2D3630", cursor: "pointer", letterSpacing: "-0.2px", textDecoration: "none" }}>Start free →</a>
            <div style={{ padding: "14px 28px", borderRadius: 100, border: "1px solid rgba(245,245,242,0.15)", fontSize: 14, fontWeight: 500, color: "rgba(245,245,242,0.6)", cursor: "pointer" }}>See it live</div>
          </div>
        </div>

        {/* Text B — revealed at end of scroll */}
        <div ref={textBRef} style={{ position: "absolute", left: "8%", right: "6%", top: "50%", transform: "translateY(-50%)", zIndex: 10, maxWidth: 580, opacity: 0, pointerEvents: "none", willChange: "opacity" }}>
          <div style={{ fontFamily: "var(--font-jetbrains), monospace", fontSize: 10, color: "#868B86", letterSpacing: "1.8px", textTransform: "uppercase", marginBottom: 28 }}>The ecosystem is alive</div>
          <h2 style={{ fontSize: "clamp(38px,10.5vw,86px)", fontWeight: 800, color: "#FDFEFD", letterSpacing: "-2.5px", lineHeight: 1.02, margin: "0 0 22px" }}>
            One connected<br /><em style={{ fontStyle: "normal", color: "#868B86" }}>enterprise.</em>
          </h2>
          <p style={{ fontSize: 17, color: "rgba(245,245,242,0.46)", lineHeight: 1.7, margin: "0 0 40px", maxWidth: 400, fontWeight: 400 }}>
            Every learner. Every path. Every insight. United in one living, breathing system.
          </p>
          <a href="/register" style={{ padding: "14px 32px", borderRadius: 100, background: "#868B86", fontSize: 14, fontWeight: 700, color: "#2D3630", cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 10, letterSpacing: "-0.2px", textDecoration: "none" }}>Explore Cosmora →</a>
        </div>

        {/* Scroll indicator */}
        <div ref={scrollRef} style={{ position: "absolute", bottom: 38, left: "50%", transform: "translateX(-50%)", display: "flex", flexDirection: "column", alignItems: "center", gap: 10, zIndex: 10, animation: "ch-fadeInUp 0.6s ease 1.4s both" }}>
          <span style={{ fontFamily: "var(--font-jetbrains), monospace", fontSize: 9, color: "rgba(160,166,163,0.4)", letterSpacing: "2.5px", textTransform: "uppercase" }}>scroll to explore</span>
          <div style={{ width: 1, height: 30, background: "linear-gradient(to bottom,rgba(160,166,163,0.45),transparent)", animation: "ch-scrollPulse 1.9s ease-in-out infinite" }} />
        </div>
      </div>
    </section>
  );
}
