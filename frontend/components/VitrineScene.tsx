"use client";

import { useEffect, useRef, useState } from "react";

declare global {
  interface Window {
    VITRINE_SCENE?: unknown;
    vitrine?: (canvas: HTMLCanvasElement) => { draw: (options?: { yaw?: number; pitch?: number; distance?: number; progress?: number }) => void; dispose: () => void };
  }
}

function loadScript(src: string) {
  return new Promise<void>((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[data-vitrine-src="${src}"]`);
    if (existing?.dataset.loaded === "true") return resolve();
    if (existing) {
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error("Vitrine script failed")), { once: true });
      return;
    }
    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.dataset.vitrineSrc = src;
    script.onload = () => { script.dataset.loaded = "true"; resolve(); };
    script.onerror = () => reject(new Error("Vitrine script failed"));
    document.head.appendChild(script);
  });
}

export default function VitrineScene() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const rendererRef = useRef<ReturnType<NonNullable<Window["vitrine"]>> | null>(null);
  const [ready, setReady] = useState(false);
  const [failed, setFailed] = useState(false);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    let active = true;
    let frame = 0;
    let observer: IntersectionObserver | undefined;
    let resizeObserver: ResizeObserver | undefined;
    let visible = true;
    let reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let yaw = 0.35;
    let pitch = -0.18;
    let pointerX = 0;
    let pointerY = 0;
    let isDragging = false;
    let lastTime = 0;
    const canvas = canvasRef.current;
    if (!canvas) return;

    const render = (time: number) => {
      if (!active || !visible) return;
      if (!reduced && !isDragging && time - lastTime > 28) {
        yaw += 0.0028;
        lastTime = time;
      }
      try { rendererRef.current?.draw({ yaw, pitch, distance: 3.8, progress: 0 }); }
      catch { setFailed(true); }
      frame = window.requestAnimationFrame(render);
    };

    const initialize = async () => {
      try {
        await loadScript("/vitrine/scene.js");
        await loadScript("/vitrine/engine/viewer.js");
        if (!active || !window.vitrine || !window.VITRINE_SCENE) throw new Error("Vitrine scene not built");
        rendererRef.current = window.vitrine(canvas);
        setReady(true);
        observer = new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; if (visible && !frame) frame = requestAnimationFrame(render); if (!visible && frame) { cancelAnimationFrame(frame); frame = 0; } }, { threshold: 0.05 });
        observer.observe(canvas);
        resizeObserver = new ResizeObserver(() => { if (visible) rendererRef.current?.draw({ yaw, pitch, distance: 3.8 }); });
        resizeObserver.observe(canvas);
        if (!reduced) frame = requestAnimationFrame(render);
        else rendererRef.current.draw({ yaw, pitch, distance: 3.8 });
      } catch { if (active) setFailed(true); }
    };
    void initialize();

    const onPointerDown = (event: PointerEvent) => { isDragging = true; pointerX = event.clientX; pointerY = event.clientY; setDragging(true); canvas.setPointerCapture(event.pointerId); };
    const onPointerMove = (event: PointerEvent) => {
      if (!isDragging) return;
      yaw += (event.clientX - pointerX) * 0.009;
      pitch = Math.max(-1.1, Math.min(1.1, pitch + (event.clientY - pointerY) * 0.007));
      pointerX = event.clientX; pointerY = event.clientY;
      rendererRef.current?.draw({ yaw, pitch, distance: 3.8 });
    };
    const onPointerUp = () => { isDragging = false; setDragging(false); };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "ArrowLeft") yaw -= 0.12;
      else if (event.key === "ArrowRight") yaw += 0.12;
      else if (event.key === "ArrowUp") pitch = Math.max(-1.1, pitch - 0.1);
      else if (event.key === "ArrowDown") pitch = Math.min(1.1, pitch + 0.1);
      else if (event.key.toLowerCase() === "r") { yaw = 0.35; pitch = -0.18; }
      else return;
      event.preventDefault();
      rendererRef.current?.draw({ yaw, pitch, distance: 3.8 });
    };
    canvas.addEventListener("pointerdown", onPointerDown);
    canvas.addEventListener("pointermove", onPointerMove);
    canvas.addEventListener("pointerup", onPointerUp);
    canvas.addEventListener("pointercancel", onPointerUp);
    canvas.addEventListener("keydown", onKeyDown);
    return () => {
      active = false;
      if (frame) cancelAnimationFrame(frame);
      observer?.disconnect(); resizeObserver?.disconnect();
      canvas.removeEventListener("pointerdown", onPointerDown);
      canvas.removeEventListener("pointermove", onPointerMove);
      canvas.removeEventListener("pointerup", onPointerUp);
      canvas.removeEventListener("pointercancel", onPointerUp);
      canvas.removeEventListener("keydown", onKeyDown);
      rendererRef.current?.dispose(); rendererRef.current = null;
    };
  }, []);

  const reset = () => {
    const canvas = canvasRef.current;
    if (!canvas || !rendererRef.current) return;
    rendererRef.current.draw({ yaw: 0.35, pitch: -0.18, distance: 3.8 });
  };

  return (
    <div className="vitrine-stage">
      {failed && <div className="vitrine-fallback"><img src="/vitrine/hero.png" alt="Procedural abstract 3D study" /></div>}
      <canvas ref={canvasRef} tabIndex={0} role="img" aria-label="Interactive procedural 3D object. Drag to rotate; use arrow keys to explore and R to reset." />
      {!ready && !failed && <span className="vitrine-loading" aria-live="polite">Preparing the 3D scene…</span>}
      <div className="vitrine-controls">
        <button type="button" onClick={reset} aria-label="Reset 3D view" title="Reset view">↺</button>
      </div>
      <span className="sr-only" aria-live="polite">{dragging ? "Dragging 3D scene" : ready ? "3D scene ready" : "Loading 3D scene"}</span>
    </div>
  );
}
