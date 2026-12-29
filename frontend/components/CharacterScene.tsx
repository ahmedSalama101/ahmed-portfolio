"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";
import { animate } from "motion/react";
import { HIM_ASPECT, HIM_SRC } from "./himData";

/** Stylized toy-like 3D character: a developer flexing behind a sticker-covered laptop. */

function stickerTexture() {
  const W = 1600, H = 1040, S = 2.5;
  const c = document.createElement("canvas");
  c.width = W;
  c.height = H;
  const g = c.getContext("2d")!;
  const base = g.createLinearGradient(0, 0, W, H);
  base.addColorStop(0, "#1a1d24"); base.addColorStop(0.5, "#262a33"); base.addColorStop(1, "#14161b");
  g.fillStyle = base; g.fillRect(0, 0, W, H);
  for (let i = 0; i < 260; i++) { g.fillStyle = i % 2 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.025)"; g.fillRect(0, i * 4, W, 2); }

  // die-cut sticker: path -> thick white border + soft shadow -> art
  const cut = (x: number, y: number, rot: number, w: number, h: number, shape: (g: CanvasRenderingContext2D) => void, art: (g: CanvasRenderingContext2D) => void) => {
    g.save(); g.translate(x * S, y * S); g.rotate(rot); g.scale(S, S);
    g.lineJoin = "round"; g.lineCap = "round";
    g.shadowColor = "rgba(10,20,40,0.38)"; g.shadowBlur = 14; g.shadowOffsetY = 5;
    g.beginPath(); shape(g); g.lineWidth = 11; g.strokeStyle = "#fff"; g.stroke(); g.fillStyle = "#fff"; g.fill();
    g.shadowColor = "transparent";
    g.save(); g.beginPath(); shape(g); g.clip(); art(g); g.restore();
    // glossy sheen
    g.save(); g.beginPath(); shape(g); g.clip();
    const gl = g.createLinearGradient(-w / 2, -h / 2, w / 2, h / 2);
    gl.addColorStop(0, "rgba(255,255,255,0.28)"); gl.addColorStop(0.42, "rgba(255,255,255,0.06)"); gl.addColorStop(0.43, "rgba(255,255,255,0)");
    g.fillStyle = gl; g.fillRect(-w / 2 - 4, -h / 2 - 4, w + 8, h + 8); g.restore();
    g.restore();
  };
  const rr = (w: number, h: number, r: number) => (k: CanvasRenderingContext2D) => k.roundRect(-w / 2, -h / 2, w, h, r);
  const circ = (r: number) => (k: CanvasRenderingContext2D) => k.arc(0, 0, r, 0, Math.PI * 2);
  const txt = (k: CanvasRenderingContext2D, s: string, x: number, y: number, size: number, color: string, font = "system-ui, Arial Black, sans-serif", weight = 900) => {
    k.font = `${weight} ${size}px ${font}`; k.textAlign = "center"; k.textBaseline = "middle"; k.fillStyle = color; k.fillText(s, x, y);
  };
  const fill = (k: CanvasRenderingContext2D, w: number, h: number, col: string) => { k.fillStyle = col; k.fillRect(-w, -h, w * 2, h * 2); };

  const star4 = (k: CanvasRenderingContext2D, r: number) => { k.moveTo(0, -r); k.quadraticCurveTo(0, 0, r, 0); k.quadraticCurveTo(0, 0, 0, r); k.quadraticCurveTo(0, 0, -r, 0); k.quadraticCurveTo(0, 0, 0, -r); };
  const shield = (k: CanvasRenderingContext2D) => { k.moveTo(-38, -46); k.lineTo(38, -46); k.lineTo(32, 28); k.lineTo(0, 48); k.lineTo(-32, 28); k.closePath(); };
  // Row 1
  cut(78, 72, -0.14, 100, 100, circ(46), (k) => {
    fill(k, 60, 60, "#10232f"); k.strokeStyle = "#61dafb"; k.lineWidth = 4.5;
    for (let i = 0; i < 3; i++) { k.save(); k.rotate((i * Math.PI) / 3); k.beginPath(); k.ellipse(0, 0, 36, 13, 0, 0, Math.PI * 2); k.stroke(); k.restore(); }
    k.fillStyle = "#61dafb"; k.beginPath(); k.arc(0, 0, 6, 0, 7); k.fill();
  });
  cut(182, 66, 0.1, 84, 84, rr(84, 84, 10), (k) => { fill(k, 60, 60, "#f7df1e"); txt(k, "JS", 18, 22, 40, "#1b1b1b", "Arial Black, system-ui, sans-serif"); });
  cut(282, 78, -0.1, 84, 84, rr(84, 84, 10), (k) => { fill(k, 60, 60, "#3178c6"); txt(k, "TS", 18, 22, 40, "#fff", "Arial Black, system-ui, sans-serif"); });
  cut(398, 70, 0.12, 100, 90, shield, (k) => { fill(k, 60, 60, "#e44d26"); k.fillStyle = "#f16529"; k.fillRect(0, -60, 60, 120); txt(k, "5", 0, 2, 54, "#fff"); });
  cut(500, 76, -0.1, 100, 90, shield, (k) => { fill(k, 60, 60, "#264de4"); k.fillStyle = "#2965f1"; k.fillRect(0, -60, 60, 120); txt(k, "3", 0, 2, 54, "#fff"); });
  cut(590, 64, 0.2, 80, 80, circ(38), (k) => { fill(k, 60, 60, "#fff"); k.fillStyle = "#ffc83d"; k.beginPath(); k.arc(0, -6, 17, 0, 7); k.fill(); k.fillRect(-9, 8, 18, 10); k.fillStyle = "#555"; k.fillRect(-9, 20, 18, 5); });
  // Row 2
  cut(92, 168, 0.1, 150, 96, rr(150, 96, 12), (k) => {
    fill(k, 90, 60, "#0e1726"); k.fillStyle = "#1f2c44"; k.fillRect(-75, -48, 150, 18);
    ["#ff5f57", "#febc2e", "#28c840"].forEach((c, i) => { k.fillStyle = c; k.beginPath(); k.arc(-62 + i * 14, -39, 4, 0, 7); k.fill(); });
    txt(k, "I'm a developer.", 0, -6, 17, "#7ee8b4", "ui-monospace, Menlo, monospace", 700); txt(k, "Yes, I can fix it.", 0, 20, 17, "#f4f7ff", "ui-monospace, Menlo, monospace", 700);
  });
  cut(232, 172, -0.08, 112, 112, circ(52), (k) => {
    fill(k, 60, 60, "#306998"); k.fillStyle = "#ffd43b"; k.beginPath(); k.roundRect(-4, -4, 46, 46, 18); k.fill(); k.beginPath(); k.roundRect(-42, -42, 46, 46, 18); k.fillStyle = "#4b8bbe"; k.fill();
    k.fillStyle = "#fff"; k.beginPath(); k.arc(-22, -26, 4, 0, 7); k.fill(); k.beginPath(); k.arc(22, 26, 4, 0, 7); k.fill();
  });
  cut(352, 168, 0.12, 100, 100, (k) => { k.save(); k.rotate(Math.PI / 4); k.roundRect(-36, -36, 72, 72, 12); k.restore(); }, (k) => {
    fill(k, 80, 80, "#f05133"); k.strokeStyle = "#fff"; k.lineWidth = 6; k.fillStyle = "#fff";
    k.beginPath(); k.moveTo(-10, -22); k.lineTo(-10, 22); k.moveTo(-10, -4); k.lineTo(16, -18); k.stroke();
    [[-10, -22], [-10, 22], [16, -18]].forEach(([x, y]) => { k.beginPath(); k.arc(x, y, 8, 0, 7); k.fill(); });
  });
  cut(470, 166, -0.1, 120, 96, rr(120, 96, 14), (k) => {
    fill(k, 80, 60, "#0c1a33"); txt(k, "CODE", 0, -28, 32, "#ee7a52"); txt(k, "SLEEP", 0, 4, 29, "#f4e6cf"); txt(k, "REPEAT", 0, 34, 29, "#ee7a52");
  });
  cut(575, 172, 0.1, 100, 100, circ(46), (k) => { fill(k, 60, 60, "#181717"); k.fillStyle = "#fff"; k.beginPath(); k.arc(0, 4, 26, 0, 7); k.fill(); k.beginPath(); k.moveTo(-24, -10); k.lineTo(-22, -34); k.lineTo(-6, -22); k.lineTo(6, -22); k.lineTo(22, -34); k.lineTo(24, -10); k.fill(); });
  // Row 3
  cut(70, 272, -0.12, 90, 90, circ(40), (k) => { fill(k, 60, 60, "#ee7a52"); k.fillStyle = "#fff"; k.beginPath(); k.roundRect(-20, -4, 34, 32, 6); k.fill(); k.lineWidth = 6; k.strokeStyle = "#fff"; k.beginPath(); k.arc(16, 12, 10, -1.2, 1.2); k.stroke(); k.lineWidth = 3.5; [-10, 3].forEach((x) => { k.beginPath(); k.moveTo(x, -8); k.quadraticCurveTo(x + 6, -18, x, -28); k.stroke(); }); });
  cut(172, 270, 0.09, 112, 70, rr(112, 70, 14), (k) => { fill(k, 80, 60, "#fff8e1"); k.fillStyle = "#e03131"; k.fillRect(-60, -40, 120, 16); txt(k, "BUG FREE*", 0, -32, 12, "#fff", "system-ui, sans-serif", 800); txt(k, "*almost", 0, 6, 28, "#0c1a33", "Georgia, serif", 700); txt(k, "ask me how", 0, 28, 13, "#555", "system-ui, sans-serif", 700); });
  cut(272, 276, -0.14, 90, 90, circ(41), (k) => { fill(k, 60, 60, "#d63c3c"); k.fillStyle = "#fff"; k.fillRect(-14, -8, 28, 22); k.beginPath(); k.arc(0, -10, 14, Math.PI, 0); k.fill(); txt(k, "404", 0, 3, 18, "#d63c3c"); });
  cut(378, 276, 0.1, 100, 100, rr(100, 100, 50), (k) => { fill(k, 60, 60, "#fff"); k.fillStyle = "#2f5bea"; k.fillRect(-40, -22, 80, 52); k.beginPath(); k.ellipse(0, -22, 40, 14, 0, 0, 7); k.fillStyle = "#6c8cf5"; k.fill(); k.beginPath(); k.ellipse(0, 30, 40, 14, 0, 0, 7); k.fillStyle = "#2f5bea"; k.fill(); txt(k, "SQL", 0, 8, 22, "#fff"); });
  cut(486, 276, -0.07, 120, 56, rr(120, 56, 28), (k) => { fill(k, 80, 40, "#86d0b3"); txt(k, "Hello, World!", 0, 2, 16, "#0c1a33", "system-ui, sans-serif", 800); });
  cut(590, 280, 0.15, 84, 84, circ(40), (k) => { fill(k, 60, 60, "#0c1a33"); txt(k, "</>", 0, 3, 32, "#86d0b3", "ui-monospace, Menlo, monospace", 800); });
  // Row 4
  cut(100, 360, 0.08, 140, 56, rr(140, 56, 12), (k) => { fill(k, 80, 40, "#0f1115"); txt(k, "Dev", -40, 2, 22, "#fff"); k.fillStyle = "#ffb300"; k.fillRect(-10, -20, 80, 40); txt(k, "eloper", 30, 2, 20, "#111"); });
  cut(222, 364, -0.1, 96, 96, circ(44), (k) => { fill(k, 60, 60, "#3d4b6b"); k.fillStyle = "#fff"; k.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; k.save(); k.rotate(a); k.roundRect(-6, -40, 12, 18, 3); k.restore(); } k.fill(); k.beginPath(); k.arc(0, 0, 26, 0, 7); k.fill(); k.fillStyle = "#3d4b6b"; k.beginPath(); k.arc(0, 0, 11, 0, 7); k.fill(); });
  cut(332, 362, 0.1, 150, 56, rr(150, 56, 14), (k) => { fill(k, 100, 40, "#fff"); txt(k, "code. build. debug.", 0, 2, 16, "#0c1a33", "ui-monospace, Menlo, monospace", 800); });
  cut(456, 366, -0.12, 96, 80, shield, (k) => { fill(k, 60, 60, "#dea584"); txt(k, "Rs", 0, 2, 38, "#2b1a12"); });
  cut(548, 366, 0.14, 74, 74, (k) => star4(k, 40), (k) => { fill(k, 60, 60, "#ffd43b"); });
  cut(612, 330, -0.2, 54, 54, (k) => star4(k, 28), (k) => { fill(k, 60, 60, "#ff8fab"); });
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 8;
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

function keyboardTexture() {
  const c = document.createElement("canvas");
  c.width = 1024; c.height = 512;
  const g = c.getContext("2d") as CanvasRenderingContext2D;
  g.fillStyle = "#171a20"; g.fillRect(0, 0, 1024, 512);
  const pad = 18;
  for (let r = 0; r < 5; r++) {
    const y = 30 + r * 94;
    const cols = 14;
    const w = (1024 - pad * 2 - (cols - 1) * 9) / cols;
    for (let i = 0; i < cols; i++) {
      const x = pad + i * (w + 9);
      g.fillStyle = r === 4 && i > 3 && i < 9 ? "#59637a" : "#4a5365";
      g.beginPath(); g.roundRect(x, y, w, 78, 12); g.fill();
      g.fillStyle = "rgba(255,255,255,0.10)";
      g.beginPath(); g.roundRect(x + 4, y + 4, w - 8, 32, 9); g.fill();
    }
  }
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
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
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.08;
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
    const hoodie = mat("#24263d", 0.78);
    const hoodieDark = mat("#171a2b", 0.8);
    const hairM = mat("#1b1a2b", 0.5);
    const navy = mat("#111827", 0.42);
    const white = mat("#ffffff", 0.4);
    const mint = mat("#64e5d1", 0.42);

    const root = new THREE.Group();
    scene.add(root);

    // desk
    const desk = mat("#171c2a", 0.62);
    add(root, new THREE.BoxGeometry(3.7, 0.16, 1.9), desk, 0, -0.96, 0.1);
    add(root, new THREE.BoxGeometry(3.76, 0.025, 1.94), mat("#9b8cff", 0.32), 0, -0.875, 0.1);
    add(root, new THREE.BoxGeometry(0.18, 0.9, 0.18), mat("#d8c4a0"), -1.6, -1.45, 0.7);
    add(root, new THREE.BoxGeometry(0.18, 0.9, 0.18), mat("#d8c4a0"), 1.6, -1.45, 0.7);

    // Laptop orientation: stickered outer lid faces the camera; screen, keyboard and hands face Ahmed behind it.
    const laptop = new THREE.Group();
    laptop.position.set(0, -0.66, 0.45);
    laptop.rotation.x = -0.12;
    laptop.scale.setScalar(0.9);
    root.add(laptop);

    // Precision-machined laptop base, individually modeled keycaps and trackpad.
    const deckMat = mat("#252a35", 0.32);
    const keyMat = mat("#485064", 0.42);
    const keyTopMat = mat("#68738a", 0.38);
    const trackMat = mat("#151a25", 0.28);
    add(laptop, new THREE.BoxGeometry(2.34, 0.085, 1.18), deckMat, 0, 0.035, -0.15);
    add(laptop, new THREE.BoxGeometry(2.12, 0.012, 0.62), mat("#171c27", 0.5), 0, 0.082, -0.30);
    for (let row = 0; row < 5; row++) {
      const count = row === 4 ? 11 : 13;
      const keyW = row === 4 ? 0.125 : 0.132;
      const gap = 0.018;
      const total = count * keyW + (count - 1) * gap;
      const startX = -total / 2 + keyW / 2 + (row === 1 ? 0.025 : row === 2 ? -0.018 : 0);
      for (let col = 0; col < count; col++) {
        const x = startX + col * (keyW + gap);
        const z = -0.58 + row * 0.13;
        const width = row === 4 && col >= 3 && col <= 7 ? 0.14 : keyW;
        add(laptop, new THREE.BoxGeometry(width, 0.026, 0.105), keyMat, x, 0.093, z);
        add(laptop, new THREE.BoxGeometry(width * 0.78, 0.004, 0.065), keyTopMat, x, 0.108, z);
      }
    }
    add(laptop, new THREE.BoxGeometry(0.66, 0.012, 0.29), trackMat, 0, 0.087, -0.53);
    add(laptop, new THREE.BoxGeometry(0.58, 0.003, 0.22), mat("#30394b", 0.36), 0, 0.095, -0.53);

    // Lid outer shell: sticker side (+Z) faces the camera; display side (-Z) faces Ahmed.
    const tex = stickerTexture();
    disposables.push(tex);
    const lidSide = mat("#1a1d24", 0.35);
    const lidFace = new THREE.MeshStandardMaterial({ map: tex, roughness: 0.4, metalness: 0.05 });
    disposables.push(lidFace);
    const lidGeo = new THREE.BoxGeometry(2.3, 1.45, 0.05);
    lidGeo.translate(0, 0.72, 0);
    disposables.push(lidGeo);
    const lid = new THREE.Mesh(lidGeo, [lidSide, lidSide, lidSide, lidSide, lidFace, lidSide]);
    lid.position.set(0, 0.05, -0.42);
    lid.rotation.x = 0.34;
    laptop.add(lid);
    // Continuous hinge barrel and end caps make the display mechanically connected.
    const hinge = add(laptop, new THREE.CylinderGeometry(0.035, 0.035, 2.12, 24), mat("#8992a7", 0.24), 0, 0.055, -0.405);
    hinge.rotation.z = Math.PI / 2;
    const hingeCapL = add(laptop, new THREE.CylinderGeometry(0.048, 0.048, 0.08, 20), mat("#3b4354", 0.28), -1.08, 0.055, -0.405);
    hingeCapL.rotation.z = Math.PI / 2;
    const hingeCapR = add(laptop, new THREE.CylinderGeometry(0.048, 0.048, 0.08, 20), mat("#3b4354", 0.28), 1.08, 0.055, -0.405);
    hingeCapR.rotation.z = Math.PI / 2;

    // Fully volumetric hands resting over the keys: palms, wrists, fingers and thumbs.
    const typers: { m: THREE.Group; phase: number; base: number }[] = [];
    const addTypingHand = (x: number, phase: number, thumbSide: number) => {
      const hand = new THREE.Group();
      const base = 0.135;
      hand.position.set(x, base, -0.34);
      laptop.add(hand);
      const palm = add(hand, new THREE.SphereGeometry(1, 24, 18), skin, 0, 0, 0.035);
      palm.scale.set(0.135, 0.047, 0.19);
      const wrist = add(hand, new THREE.CapsuleGeometry(0.052, 0.22, 5, 12), skin, 0, -0.002, -0.235);
      wrist.rotation.x = Math.PI / 2;
      const fingerXs = [-0.091, -0.031, 0.031, 0.091];
      const fingerLengths = [0.205, 0.245, 0.235, 0.19];
      fingerXs.forEach((fx, i) => {
        const finger = add(hand, new THREE.CapsuleGeometry(0.027, fingerLengths[i], 5, 12), skin, fx, -0.002, -0.115 - (i === 1 ? 0.015 : 0));
        finger.rotation.x = Math.PI / 2;
        finger.rotation.y = (i - 1.5) * 0.045;
        const knuckle = add(hand, new THREE.SphereGeometry(0.029, 12, 10), skin, fx, 0.004, -0.035);
        knuckle.scale.set(1, 0.82, 1);
      });
      const thumb = add(hand, new THREE.CapsuleGeometry(0.031, 0.115, 5, 12), skin, thumbSide * 0.145, -0.002, 0.005);
      thumb.rotation.set(Math.PI / 2, 0, thumbSide * -0.62);
      typers.push({ m: hand, phase, base });
    };
    addTypingHand(-0.57, 0, -1);
    addTypingHand(0.57, 1.7, 1);

    // character: Ahmed's own 3D-style portrait standing behind the laptop
    const hero = new THREE.Group();
    hero.position.set(0, 0, -0.45);
    root.add(hero);
    const portraitH = 2.8;
    const portraitW = portraitH * HIM_ASPECT;
    const portraitMat = new THREE.MeshBasicMaterial({ transparent: true, toneMapped: false, alphaTest: 0.02 });
    disposables.push(portraitMat);
    const portraitGeo = new THREE.PlaneGeometry(portraitW, portraitH);
    disposables.push(portraitGeo);
    const portrait = new THREE.Mesh(portraitGeo, portraitMat);
    portrait.position.set(0, -0.5 + portraitH / 2, 0);
    hero.add(portrait);

    // Vitrine-inspired studio stage: layered depth, restrained luminous geometry,
    // and procedural interface details around the original character portrait.
    const stage = new THREE.Group();
    stage.position.set(0, 0.58, -0.78);
    root.add(stage);
    const haloMat = new THREE.MeshStandardMaterial({
      color: "#9b8cff", emissive: "#6f5cff", emissiveIntensity: 0.34,
      metalness: 0.58, roughness: 0.32, transparent: true, opacity: 0.72
    });
    disposables.push(haloMat);
    const halo = add(stage, new THREE.TorusGeometry(1.58, 0.012, 10, 120), haloMat, 0, 0, 0);
    halo.rotation.z = -0.12;
    const haloInnerMat = new THREE.MeshStandardMaterial({
      color: "#64e5d1", emissive: "#2ccbb6", emissiveIntensity: 0.22,
      metalness: 0.42, roughness: 0.38, transparent: true, opacity: 0.46
    });
    disposables.push(haloInnerMat);
    const haloInner = add(stage, new THREE.TorusGeometry(1.38, 0.006, 8, 120), haloInnerMat, 0, 0, -0.025);
    haloInner.rotation.z = 0.22;

    // Floating code panels are real shallow 3D objects, not flat page overlays.
    const panelMat = new THREE.MeshStandardMaterial({
      color: "#171d2b", metalness: 0.42, roughness: 0.38,
      emissive: "#252044", emissiveIntensity: 0.22
    });
    const panelEdgeMat = new THREE.MeshStandardMaterial({
      color: "#9b8cff", emissive: "#9b8cff", emissiveIntensity: 0.3,
      metalness: 0.5, roughness: 0.28
    });
    disposables.push(panelMat, panelEdgeMat);
    const panels: { group: THREE.Group; phase: number; x: number; y: number }[] = [];
    const addPanel = (x: number, y: number, z: number, phase: number) => {
      const group = new THREE.Group();
      group.position.set(x, y, z);
      const body = add(group, new THREE.BoxGeometry(0.56, 0.72, 0.045), panelMat);
      body.rotation.z = x < 0 ? 0.08 : -0.08;
      for (let i = 0; i < 4; i++) {
        const bar = add(group, new THREE.BoxGeometry(0.29 - (i % 2) * 0.07, 0.018, 0.012), i === 1 ? haloInnerMat : panelEdgeMat,
          -0.02, 0.19 - i * 0.105, 0.03);
        bar.rotation.z = x < 0 ? 0.08 : -0.08;
      }
      const dot = add(group, new THREE.SphereGeometry(0.035, 12, 10), haloInnerMat, -0.19, 0.29, 0.04);
      dot.scale.set(1, 1, 0.45);
      stage.add(group);
      panels.push({ group, phase, x, y });
    };
    addPanel(-1.66, 0.02, 0.08, 0.4);
    addPanel(1.66, 0.12, 0.02, 2.2);

    const orbitDots: THREE.Mesh[] = [];
    const dotGeo = new THREE.SphereGeometry(0.035, 12, 10);
    disposables.push(dotGeo);
    for (let i = 0; i < 8; i++) {
      const dot = new THREE.Mesh(dotGeo, i % 2 ? haloInnerMat : panelEdgeMat);
      stage.add(dot);
      orbitDots.push(dot);
    }
    const baseGlowMat = new THREE.MeshBasicMaterial({ color: "#9b8cff", transparent: true, opacity: 0.09, depthWrite: false });
    disposables.push(baseGlowMat);
    const baseGlow = add(root, new THREE.CircleGeometry(1.6, 64), baseGlowMat, 0, -0.84, -0.62);
    baseGlow.rotation.x = -Math.PI / 2;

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
    scene.add(new THREE.AmbientLight(0xbac2ff, 0.82));
    const key = new THREE.DirectionalLight(0xe9e6ff, 2.1);
    key.position.set(-3, 5, 6);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x64e5d1, 1.55);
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
      camera.lookAt(0, 0.62, 0);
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
      hero.rotation.x += (0.12 + target.y * 0.1 - hero.rotation.x) * 0.08;
      hero.rotation.z = Math.sin(t * 1.1) * 0.012 + pump * Math.sin(t * 40) * 0.03;
      if (!reduce) {
        typers.forEach((h) => {
          h.m.position.y = h.base + Math.abs(Math.sin(t * 3.2 + h.phase)) * 0.016;
        });
      }
      root.rotation.y = target.x * 0.1;
      bubble.position.y = 2.45 + Math.sin(t * 1.4) * 0.06;
      halo.rotation.z = -0.12 + Math.sin(t * 0.22) * 0.035;
      haloInner.rotation.z = 0.22 - Math.sin(t * 0.28) * 0.045;
      panels.forEach((p) => {
        p.group.position.y = p.y + Math.sin(t * 0.9 + p.phase) * 0.045;
        p.group.rotation.y = Math.sin(t * 0.45 + p.phase) * 0.07;
      });
      orbitDots.forEach((dot, i) => {
        const a = (i / orbitDots.length) * Math.PI * 2 + t * 0.18;
        dot.position.set(Math.cos(a) * 1.78, Math.sin(a) * 1.24, Math.sin(a * 2) * 0.08);
      });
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
