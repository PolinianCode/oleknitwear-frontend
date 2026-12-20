"use client"

import { AnimatePresence, motion } from "motion/react";
import { usePathname } from "@/lib/i18n/navigation";

export default function PageTransition({
  children,
}: {
  children: React.ReactNode
}) {
    const pathname = usePathname()

    return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={pathname}
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: "easeOut" }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  )
}