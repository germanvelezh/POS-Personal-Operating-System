"use client";

import { motion } from "motion/react";
import { cn } from "@/lib/cn";

type Props = {
  children: React.ReactNode;
  className?: string;
  delay?: number;
  y?: number;
};

// Fade-and-rise on first scroll into view. Runs once, never repeats.
export function Reveal({ children, className, delay = 0, y = 26 }: Props) {
  return (
    <motion.div
      className={cn(className)}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-12% 0px -8% 0px" }}
      transition={{ duration: 0.75, delay, ease: [0.21, 0.65, 0.32, 0.99] }}
    >
      {children}
    </motion.div>
  );
}
