"use client";

import { motion, type Variants } from "framer-motion";
import type { ReactNode } from "react";

const EASE = [0.16, 1, 0.3, 1] as const;

/** Tekst en blokken komen omhoog en zetten zich tegelijk recht. Die laatste
 *  slag is klein, maar hij maakt het verschil tussen iets dat verschijnt en
 *  iets dat aan komt lopen. */
const rise: Variants = {
  hidden: { opacity: 0, y: 36, scale: 0.985 },
  shown: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { duration: 0.9, ease: EASE },
  },
};

/** Beeld wordt onthuld door een gordijn dat omhoog trekt, niet door een
 *  fade. Dat leest als fotografie die tevoorschijn komt. */
const wipe: Variants = {
  hidden: { clipPath: "inset(0% 0% 100% 0%)" },
  shown: { clipPath: "inset(0% 0% 0% 0%)", transition: { duration: 1.05, ease: EASE } },
};

export default function Reveal({
  children,
  delay = 0,
  as = "rise",
  className,
  amount = 0.2,
}: {
  children: ReactNode;
  delay?: number;
  as?: "rise" | "wipe";
  className?: string;
  amount?: number;
}) {
  return (
    <motion.div
      className={className}
      variants={as === "wipe" ? wipe : rise}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount }}
      transition={{ delay }}
    >
      {children}
    </motion.div>
  );
}

/** Voor rijen die één voor één binnenkomen. */
export function Stagger({
  children,
  className,
  gap = 0.06,
}: {
  children: ReactNode;
  className?: string;
  gap?: number;
}) {
  return (
    <motion.div
      className={className}
      initial="hidden"
      whileInView="shown"
      viewport={{ once: true, amount: 0.12 }}
      variants={{ shown: { transition: { staggerChildren: gap } } }}
    >
      {children}
    </motion.div>
  );
}

export function StaggerItem({
  children,
  className,
}: {
  children: ReactNode;
  className?: string;
}) {
  return (
    <motion.div className={className} variants={rise}>
      {children}
    </motion.div>
  );
}
