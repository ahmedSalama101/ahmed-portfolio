"use client";

import { useEffect, useRef } from "react";
import * as THREE from "three";

/** Soft "clay" blob that breathes and leans toward the pointer. Pauses off-screen. */
export default function ClayScene() {
  const host = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = host.current;
    if (!el) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const small = window.matchMedia("(max-width: 820px)").matches;

    const renderer = new THREE.WebGLRenderer({ alpha: true, antialias: !small });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, small ? 1.5 : 2));
    el.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 50);
    camera.position.z = small ? 7.4 : 5.6;

    const geo = new THREE.IcosahedronGeometry(1.5, small ? 24 : 40);
    const base = geo.attributes.position.array.slice() as Float32Array;
    const mat = new THREE.MeshStandardMaterial({ color: 0x3f58d6, roughness: 0.62, metalness: 0.05 });
    const blob = new THREE.Mesh(geo, mat);
    scene.add(blob);

    // small orbiting beads
    const beadGeo = new THREE.SphereGeometry(0.14, 20, 20);
    const beadMat = new THREE.MeshStandardMaterial({ color: 0xf4fff9, roughness: 0.5 });
    const beads = Array.from({ length: 5 }, (_, i) => {
      const m = new THREE.Mesh(beadGeo, beadMat);
      scene.add(m);
      return { m, a: (i / 5) * Math.PI * 2, r: 2.25 + (i % 2) * 0.25, s: 0.35 + i * 0.07, y: (i - 2) * 0.28 };
    });

    scene.add(new THREE.AmbientLight(0xffffff, 0.9));
    const key = new THREE.DirectionalLight(0xffffff, 2.2);
    key.position.set(-3, 4, 5);
    scene.add(key);
    const rim = new THREE.DirectionalLight(0x86d0b3, 1.4);
    rim.position.set(4, -2, -3);
    scene.add(rim);

    const resize = () => {
      const w = el.clientWidth, h = el.clientHeight;
      renderer.setSize(w, h, false); renderer.domElement.style.width = "100%"; renderer.domElement.style.height = "100%";
      camera.aspect = w / h;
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

    const pos = geo.attributes.position as THREE.BufferAttribute;
    const v = new THREE.Vector3();
    const deform = (t: number) => {
      for (let i = 0; i < pos.count; i++) {
        v.set(base[i * 3], base[i * 3 + 1], base[i * 3 + 2]);
        const n = Math.sin(v.x * 1.6 + t) * Math.cos(v.y * 1.4 + t * 0.8) * Math.sin(v.z * 1.5 + t * 0.6);
        v.multiplyScalar(1 + n * 0.1);
        pos.setXYZ(i, v.x, v.y, v.z);
      }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
    };

    let visible = true;
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; });
    io.observe(el);

    let raf = 0;
    const clock = new THREE.Clock();
    const frame = () => {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden) return;
      const t = clock.getElapsedTime();
      deform(t * 0.8);
      blob.rotation.y += (target.x * 0.6 - blob.rotation.y) * 0.04;
      blob.rotation.x += (target.y * 0.4 - blob.rotation.x) * 0.04;
      beads.forEach((b) => {
        const a = b.a + t * b.s;
        b.m.position.set(Math.cos(a) * b.r, b.y + Math.sin(t + b.a) * 0.15, Math.sin(a) * b.r * 0.6);
      });
      renderer.render(scene, camera);
    };
    if (reduce) {
      deform(1.2);
      beads.forEach((b) => b.m.position.set(Math.cos(b.a) * b.r, b.y, Math.sin(b.a) * b.r * 0.6));
      renderer.render(scene, camera);
    } else {
      frame();
    }

    return () => {
      cancelAnimationFrame(raf);
      ro.disconnect();
      io.disconnect();
      window.removeEventListener("pointermove", onMove);
      geo.dispose(); mat.dispose(); beadGeo.dispose(); beadMat.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, []);

  return <div ref={host} className="size-full min-w-0 [&_canvas]:block" />;
}
