"use client";

import { MotionConfig } from "motion/react";

// Honors prefers-reduced-motion globally: transform/layout animations are
// skipped for users who ask for less motion; opacity fades remain.
export function MotionProvider({ children }: { children: React.ReactNode }) {
  return <MotionConfig reducedMotion="user">{children}</MotionConfig>;
}
