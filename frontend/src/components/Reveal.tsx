import type { ReactNode } from "react";
import { motion } from "motion/react";
import { cn } from "@/lib/utils";

export function Reveal({
  children,
  delay = 0,
  className,
}: {
  children: ReactNode;
  delay?: number;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.45, delay }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function SectionTitle({
  emoji,
  title,
  sub,
  action,
  className,
}: {
  emoji?: string;
  title: string;
  sub?: string;
  action?: ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("mb-5 flex flex-wrap items-end justify-between gap-3", className)}>
      <div>
        <h2 className="font-heading text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">
          {emoji && <span className="mr-2" aria-hidden="true">{emoji}</span>}
          {title}
        </h2>
        {sub && <p className="mt-1 text-sm text-slate-500 sm:text-base">{sub}</p>}
      </div>
      {action}
    </div>
  );
}
