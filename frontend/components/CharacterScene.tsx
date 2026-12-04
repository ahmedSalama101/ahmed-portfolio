"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { animate } from "motion/react";
import { HIM_ASPECT, HIM_SRC } from "./himData";

/** Stylized toy-like 3D character: a developer flexing behind a sticker-covered laptop. */

function stickerTexture() {
  const c = document.createElement("canvas");
  c.width = 640;
  c.height = 420;
  const g = c.getContext("2d")!;
  g.fillStyle = "#cfd6e2";
  g.fillRect(0, 0, c.width, c.height);
  // faint brushed-metal bands
  for (let i = 0; i < 40; i++) {
    g.fillStyle = i % 2 ? "#ffffff10" : "#00000008";
    g.fillRect(0, i * 11, c.width, 6);
  }
  const badge = (x: number, y: number, r: number, bg: string, fg: string, text: string, rot: number, shape: "circle" | "square" | "pill" = "circle") => {
    g.save();
    g.translate(x, y);
    g.rotate(rot);
    g.fillStyle = "#ffffff";
    const pad = 7;
    const path = (extra: number) => {
      g.beginPath();
      if (shape === "circle") g.arc(0, 0, r + extra, 0, Math.PI * 2);
      else if (shape === "square") g.roundRect(-r - extra, -r - extra, 2 * (r + extra), 2 * (r + extra), 16);
      else g.roundRect(-r * 1.9 - extra, -r * 0.7 - extra, r * 3.8 + 2 * extra, r * 1.4 + 2 * extra, r * 0.7);
    };
    path(pad); g.shadowColor = "#0004"; g.shadowBlur = 8; g.fill(); g.shadowBlur = 0;
    path(0); g.fillStyle = bg; g.fill();
    g.fillStyle = fg;
    g.font = `800 ${Math.round(r * (text.length > 3 ? 0.62 : 0.9))}px system-ui, sans-serif`;
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText(text, 0, 3);
    g.restore();
  };
  const star = (x: number, y: number, r: number, color: string, rot: number) => {
    g.save(); g.translate(x, y); g.rotate(rot);
    g.beginPath();
    for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2; const rr = i % 2 ? r * 0.45 : r; g.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
    g.closePath(); g.lineWidth = 12; g.strokeStyle = "#fff"; g.lineJoin = "round"; g.stroke(); g.fillStyle = color; g.fill(); g.restore();
  };
  const heart = (x: number, y: number, s: number, color: string, rot: number) => {
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
    g.beginPath(); g.moveTo(0, 30); g.bezierCurveTo(-60, -10, -30, -55, 0, -22); g.bezierCurveTo(30, -55, 60, -10, 0, 30);
    g.lineWidth = 8; g.strokeStyle = "#fff"; g.stroke(); g.fillStyle = color; g.fill(); g.restore();
  };
  const bolt = (x: number, y: number, s: number, rot: number) => {
    g.save(); g.translate(x, y); g.rotate(rot); g.scale(s, s);
    g.beginPath(); g.moveTo(10, -50); g.lineTo(-30, 8); g.lineTo(-4, 8); g.lineTo(-14, 50); g.lineTo(32, -12); g.lineTo(4, -12); g.closePath();
    g.lineWidth = 8; g.strokeStyle = "#fff"; g.lineJoin = "round"; g.stroke(); g.fillStyle = "#ffc800"; g.fill(); g.restore();
  };
  badge(120, 110, 62, "#3178c6", "#fff", "TS", -0.15, "square");
  badge(300, 90, 58, "#f7df1e", "#222", "JS", 0.1, "square");
  badge(490, 120, 66, "#0c1a33", "#86d0b3", "</>", 0.18);
  badge(90, 280, 56, "#e8590c", "#fff", "Rust", 0.2);
  badge(250, 260, 64, "#e03131", "#fff", "CS50", -0.12);
  badge(430, 285, 56, "#111", "#fff", "N", 0.0);
  badge(560, 300, 44, "#2f5bea", "#fff", "git", -0.2, "pill");
  badge(330, 185, 40, "#86d0b3", "#0c1a33", "Hello World", -0.08, "pill");
  star(200, 180, 34, "#ffd43b", 0.3);
  star(540, 215, 30, "#ff8fab", -0.2);
  heart(60, 190, 0.9, "#ff4d6d", -0.25);
  heart(400, 385, 0.8, "#ff6b8b", 0.2);
  bolt(160, 365, 0.9, 0.2);
  bolt(590, 60, 0.7, -0.3);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return tex;
}

function bubbleTexture(text: string) {
  const c = document.createElement("canvas");
  c.width = 512; c.height = 200;
  const g = c.getContext("2d")!;
  g.fillStyle = "#0c1a33";
  g.beginPath(); g.roundRect(10, 10, 492, 140, 70); g.fill();
  g.beginPath(); g.moveTo(90, 145); g.lineTo(70, 195); g.lineTo(140, 148); g.fill();
  g.fillStyle = "#f4fff9"; g.font = "800 62px system-ui, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle";
  g.fillText(text, 256, 82);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

export default function CharacterScene() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.matchMedia("(max-width: 820px)").matches;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.75 : 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(32, 1, 0.1, 60);
    const disposables: { dispose(): void }[] = [];
    const mat = (color: number | string, rough = 0.55) => {
      const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0.02 });
      disposables.push(m);
      return m;
    };
    const add = (parent: THREE.Object3D, geo: THREE.BufferGeometry, m: THREE.Material, x = 0, y = 0, z = 0) => {
      disposables.push(geo);
      const mesh = new THREE.Mesh(geo, m);
      mesh.position.set(x, y, z);
      parent.add(mesh);
      return mesh;
    };

    const skin = mat("#e2ae86", 0.6);
    const hoodie = mat("#2f5bea", 0.7);
    const hoodieDark = mat("#1f3fb5", 0.7);
    const hairM = mat("#1b1a2b", 0.5);
    const navy = mat("#0c1a33", 0.4);
    const white = mat("#ffffff", 0.4);
    const mint = mat("#b9f0d8", 0.45);

    const root = new THREE.Group();
    scene.add(root);

    // desk
    const desk = mat("#f3e3c8", 0.7);
    add(root, new THREE.BoxGeometry(3.7, 0.16, 1.9), desk, 0, -0.96, 0.1);
    add(root, new THREE.BoxGeometry(0.18, 0.9, 0.18), mat("#d8c4a0"), -1.6, -1.45, 0.7);
    add(root, new THREE.BoxGeometry(0.18, 0.9, 0.18), mat("#d8c4a0"), 1.6, -1.45, 0.7);

    // laptop (back faces camera, covered in stickers)
    const laptop = new THREE.Group();
    laptop.position.set(0, -0.86, 0.2);
    root.add(laptop);
    add(laptop, new THREE.BoxGeometry(2.3, 0.06, 1.3), mat("#aab3c2", 0.35), 0, 0.03, 0.05);
    const tex = stickerTexture();
    disposables.push(tex);
    const lidSide = mat("#aab3c2", 0.35);
    const lidFace = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4, metalness: 0.05 });
    disposables.push(lidFace);
    const lidGeo = new THREE.BoxGeometry(2.3, 1.45, 0.05);
    lidGeo.translate(0, 0.72, 0);
    disposables.push(lidGeo);
    const lid = new THREE.Mesh(lidGeo, [lidSide, lidSide, lidSide, lidSide, lidFace, lidSide]);
    lid.position.set(0, 0.05, 0.7);
    lid.rotation.x = -0.28;
    laptop.add(lid);

    // character: Ahmed's own 3D-style portrait standing behind the laptop
    const hero = new THREE.Group();
    hero.position.set(0, 0, -0.45);
    root.add(hero);
    const portraitH = 3.5;
    const portraitW = portraitH * HIM_ASPECT;
    const portraitMat = new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, alphaTest: 0.02 });
    disposables.push(portraitMat);
    const portraitGeo = new THREE.PlaneGeometry(portraitW, portraitH);
    disposables.push(portraitGeo);
    const portrait = new THREE.Mesh(portraitGeo, portraitMat);
    portrait.position.set(0, -0.55 + portraitH / 2, 0);
    hero.add(portrait);
    new THREE.TextureLoader().load(HIM_SRC, (t) => {
      t.colorSpace = THREE.SRGBColorSpace;
      t.anisotropy = 4;
      portraitMat.map = t;
      portraitMat.needsUpdate = true;
      disposables.push(t);
      loaded = true;
      if (reduce) renderer.render(scene, camera);
    });
    // soft contact shadow on the desk
    const sc = document.createElement("canvas");
    sc.width = sc.height = 128;
    const sg = sc.getContext("2d")!;
    const grad = sg.createRadialGradient(64, 64, 4, 64, 64, 62);
    grad.addColorStop(0, "rgba(12,26,51,0.45)");
    grad.addColorStop(1, "rgba(12,26,51,0)");
    sg.fillStyle = grad;
    sg.fillRect(0, 0, 128, 128);
    const shadowTex = new THREE.CanvasTexture(sc);
    disposables.push(shadowTex);
    const shadowMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });
    disposables.push(shadowMat);
    const shadow = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 1.5), shadowMat);
    disposables.push(shadow.geometry);
    shadow.rotation.x = -Math.PI / 2;
    shadow.position.set(0, -0.87, 0.1);
    root.add(shadow);

    // sparkles
    const sparkGeo = new THREE.OctahedronGeometry(0.11, 0);
    disposables.push(sparkGeo);
    const sparkMats = ["#ffd43b", "#ffffff", "#ff8fab", "#b9f0d8"].map((c) => mat(c, 0.3));
    const sparks = Array.from({ length: 7 }, (_, i) => {
      const m = new THREE.Mesh(sparkGeo, sparkMats[i % 4]);
      root.add(m);
      return { m, a: (i / 7) * Math.PI * 2, r: 1.7 + (i % 3) * 0.22, s: 0.25 + (i % 4) * 0.08, y: 0.4 + (i % 4) * 0.55 };
    });

    // speech bubble
    const bubbleTex = bubbleTexture("Let's build!");
    disposables.push(bubbleTex);
    const bubbleMat = new THREE.SpriteMaterial({ map: bubbleTex, transparent: true });
    disposables.push(bubbleMat);
    const bubble = new THREE.Sprite(bubbleMat);
    bubble.scale.set(1.3, 0.51, 1);
    bubble.position.set(-1.05, 2.45, 0.6);
    root.add(bubble);

    // lights
    scene.add(new THREE.AmbientLight(0xffffff, 1.0));
    const key = new THREE.DirectionalLight(0xffffff, 2.4);
    key.position.set(-3, 5, 6);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x86d0b3, 1.3);
    rim.position.set(4, 2, -3);
    scene.add(rim);

    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight;
      if (!w || !h) return;
      renderer.setSize(w, h, false);
      renderer.domElement.style.width = "100%";
      renderer.domElement.style.height = "100%";
      camera.aspect = w / h;
      const halfW = 2.1;
      const halfH = 2.05;
      const t = Math.tan((camera.fov * Math.PI) / 360);
      const dist = Math.max(halfH / t, halfW / t / camera.aspect);
      camera.position.set(0.2, 1.7, dist);
      camera.lookAt(0, 0.85, 0);
      camera.updateProjectionMatrix();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(el);

    const target = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      target.x = (e.clientX / window.innerWidth - 0.5) * 2;
      target.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener("pointermove", onMove, { passive: true });

    // click / tap: big flex, driven by Motion
    let loaded = false;
    void loaded;
    let pump = 0;
    let jump = 0;
    const onClick = () => {
      if (reduce) return;
      animate(0, 1, {
        duration: 0.8,
        ease: "easeOut",
        onUpdate: (v) => {
          pump = Math.sin(v * Math.PI);
          jump = Math.sin(v * Math.PI * 2) * 0.12 * (1 - v);
        },
        onComplete: () => { pump = 0; jump = 0; },
      });
    };
    el.addEventListener("pointerdown", onClick);

    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(el);

    let intro = reduce ? 1 : 0;
    if (!reduce) animate(0, 1, { type: "spring", stiffness: 90, damping: 14, onUpdate: (v) => { intro = v; } });
    const pose = (t: number) => {
      const breathe = Math.sin(t * 1.6);
      hero.position.y = -0.45 * (1 - Math.min(intro, 1.2)) + jump + breathe * 0.012;
      hero.scale.setScalar(0.9 + 0.1 * Math.min(intro, 1.1) + pump * 0.05);
      hero.rotation.y += (target.x * 0.3 - hero.rotation.y) * 0.08;
      hero.rotation.x += (target.y * 0.12 - hero.rotation.x) * 0.08;
      hero.rotation.z = Math.sin(t * 1.1) * 0.012 + pump * Math.sin(t * 40) * 0.03;
      root.rotation.y = target.x * 0.1;
      bubble.position.y = 2.45 + Math.sin(t * 1.4) * 0.06;
      sparks.forEach((s) => {
        const a = s.a + t * s.s;
        s.m.position.set(Math.cos(a) * s.r, s.y + Math.sin(t * 1.5 + s.a) * 0.12, Math.sin(a) * s.r * 0.5 + 0.3);
        s.m.rotation.set(t + s.a, t * 1.3, 0);
      });
    };

    let raf = 0;
    const clock = new THREE.Clock();
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden) return;
      pose(clock.getElapsedTime());
      renderer.render(scene, camera);
    };
    if (reduce) {
      pose(0.8);
      renderer.render(scene, camera);
    } else {
      frame();
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerdown", onClick);
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={host} className="size-full min-w-0 touch-pan-y [&_canvas]:block" />;
}
