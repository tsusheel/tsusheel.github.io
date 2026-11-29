import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { cn } from "../utils/cn";
import { useIsMobile } from "../utils/useIsMobile";

interface SectionProps {
  id: string;
  className?: string;
  children: ReactNode;
  title?: string;
  subtitle?: string;
}

export function Section({ id, className, children, title, subtitle }: SectionProps) {
  const isMobile = useIsMobile();

  return (
    <section id={id} className={cn("relative z-10 py-12 md:py-20 scroll-mt-16", className)}>
      <div className="max-w-6xl mx-auto px-6">
        {(title || subtitle) && (
          <motion.div
            initial={isMobile ? false : { opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.5 }}
            className="mb-10 md:mb-16 text-center"
          >
            {title && (
              <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-neutral-900 dark:text-white mb-4">
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="text-lg text-neutral-600 dark:text-neutral-400 max-w-2xl mx-auto">
                {subtitle}
              </p>
            )}
          </motion.div>
        )}
        {children}
      </div>
    </section>
  );
}
