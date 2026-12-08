"use client";

import {
  AnimatePresence,
  animate,
  motion,
  useInView,
  useMotionValue,
  useMotionValueEvent,
  useReducedMotion,
  useScroll,
  useSpring,
} from "framer-motion";
import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";

/**
 * Shared Framer Motion building blocks.
 *
 * Everything here degrades gracefully: when the visitor asks for reduced
 * motion we render the finished state immediately instead of animating,
 * and no content depends on JS to become visible.
 */

const EASE = [0.22, 0.61, 0.36, 1] as const;

export function Reveal({
  children,
  delay = 0,
  y = 22,
  once = true,
  amount = 0.2,
  className = "",
}: {
  children: ReactNode;
  delay?: number;
  y?: number;
  once?: boolean;
  amount?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      initial={reduced ? false : { opacity: 0, y }}
      whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once, amount }}
      transition={{ duration: 0.55, delay, ease: EASE }}
    >
      {children}
    </motion.div>
  );
}

/** Stagger the direct children: pair with <StaggerItem>. */
export function Stagger({
  children,
  className = "",
  delay = 0,
  step = 0.06,
  once = true,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  step?: number;
  once?: boolean;
}) {
  const reduced = useReducedMotion();
  if (reduced) return <div className={className}>{children}</div>;
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="show"
      viewport={{ once, amount: 0.15 }}
      variants={{
        hidden: {},
        show: { transition: { staggerChildren: step, delayChildren: delay } },
      }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className = "",
  y = 18,
}: {
  children: ReactNode;
  className?: string;
  y?: number;
}) {
  const reduced = useReducedMotion();
  return (
    <motion.div
      className={className}
      variants={
        reduced
          ? undefined
          : {
              hidden: { opacity: 0, y, scale: 0.985 },
              show: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.5, ease: EASE } },
            }
      }
    >
      {children}
    </motion.div>
  );
}

/** Sticky route-progress bar driven by a Framer scroll spring. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 26, restDelta: 0.001 });
  const reduced = useReducedMotion();
  if (reduced) return null;
  return (
    <motion.div
      aria-hidden
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-gradient-to-r from-brand-flame via-brand-lime-deep to-brand-navy"
    />
  );
}

/** Count-up number that runs once, when scrolled into view. */
export function CountUp({
  to,
  decimals = 0,
  suffix = "",
  prefix = "",
  duration = 1.4,
  className = "",
}: {
  to: number;
  decimals?: number;
  suffix?: string;
  prefix?: string;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 });
  const reduced = useReducedMotion();
  const value = useMotionValue(0);
  const [display, setDisplay] = useState(() => (0).toFixed(decimals));

  useMotionValueEvent(value, "change", (latest) => setDisplay(latest.toFixed(decimals)));

  useEffect(() => {
    if (!inView || reduced) return;
    const controls = animate(value, to, { duration, ease: "easeOut" });
    return () => controls.stop();
  }, [inView, reduced, to, duration, value]);

  const shown = reduced ? to.toFixed(decimals) : display;

  return (
    <span ref={ref} className={className}>
      {prefix}
      {shown}
      {suffix}
    </span>
  );
}

/** Scroll-linked vertical rail with a gradient fill, used by the phase roadmap. */
export function ScrollRail({ className = "" }: { className?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({ target: ref, offset: ["start 75%", "end 45%"] });
  const scaleY = useSpring(scrollYProgress, { stiffness: 120, damping: 28 });
  const reduced = useReducedMotion();
  return (
    <div ref={ref} className={`relative ${className}`} aria-hidden>
      <div className="absolute inset-y-0 left-1/2 w-px -translate-x-1/2 bg-brand-navy/12" />
      <motion.div
        style={reduced ? { scaleY: 1 } : { scaleY }}
        className="absolute inset-0 left-1/2 w-[3px] origin-top -translate-x-1/2 rounded-full bg-gradient-to-b from-brand-flame via-brand-lime-deep to-brand-navy"
      />
    </div>
  );
}

export { AnimatePresence, motion, useReducedMotion };
