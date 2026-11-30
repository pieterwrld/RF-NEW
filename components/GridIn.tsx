"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";

/** Het raster komt binnen in korte golfjes in plaats van allemaal tegelijk.
 *  Kaarten die al in beeld stonden blijven staan waar ze staan. */
export default function GridIn({ children }: { children: ReactNode }) {
  return (
    <motion.div
      initial="hidden"
      animate="shown"
      variants={{ shown: { transition: { staggerChildren: 0.035 } } }}
      className="mt-8 grid grid-cols-2 gap-x-3 gap-y-10 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5"
    >
      {Array.isArray(children)
        ? children.map((child, i) => (
            <motion.div
              key={i}
              variants={{
                hidden: { opacity: 0, y: 16 },
                shown: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.16, 1, 0.3, 1] } },
              }}
            >
              {child}
            </motion.div>
          ))
        : children}
    </motion.div>
  );
}
