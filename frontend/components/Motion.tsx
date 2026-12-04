"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";

/** Fade and rise when scrolled into view. */
export function Reveal({ children, delay = 0, className }: { children: ReactNode; delay?: number; className?: string }) {
  const reduce = useReducedMotion();
  if (reduce) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}

/** Card that lifts and tilts slightly on hover. */
export function Lift({ children, className }: { children: ReactNode; className?: string }) {
  const reduce = useReducedMotion();
  return (
    <Reveal className={className}>
      <motion.div className="lift" whileHover={reduce ? undefined : { y: -6, rotate: -0.4 }} whileTap={reduce ? undefined : { scale: 0.99 }} transition={{ type: "spring", stiffness: 300, damping: 20 }}>
        {children}
      </motion.div>
    </Reveal>
  );
}

/** Hero headline: words rise in one after another. */
export function HeroWords({ light, bold }: { light: string; bold: string }) {
  const reduce = useReducedMotion();
  const word = (w: string, i: number, base: number) =>
    reduce ? (
      <span key={i}>{w}{" "}</span>
    ) : (
      <span key={i}>
      <motion.span
        style={{ display: "inline-block" }}
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, delay: base + i * 0.07, ease: [0.22, 1, 0.36, 1] }}
      >
        {w}
      </motion.span>{" "}
      </span>
    );
  return (
    <h1 className="mb-6 text-[clamp(2.4rem,5.6vw,4.2rem)] leading-[1.08] tracking-[-0.015em]">
      <span className="block font-light">{light.split(" ").map((w, i) => word(w, i, 0.1))}</span>
      <span className="block font-extrabold">{bold.split(" ").map((w, i) => word(w, i, 0.4))}</span>
    </h1>
  );
}
