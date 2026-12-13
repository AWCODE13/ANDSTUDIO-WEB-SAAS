import type { ReactNode } from "react";
import { cn } from "./cn";

const SIZES = { md: "max-w-3xl", lg: "max-w-5xl", xl: "max-w-[1200px]" } as const;

export function Container({
  size = "xl",
  className,
  children,
}: {
  size?: keyof typeof SIZES;
  className?: string;
  children: ReactNode;
}) {
  return <div className={cn("mx-auto w-full px-5 sm:px-8", SIZES[size], className)}>{children}</div>;
}

export function Section({
  id,
  tone = "default",
  className,
  children,
}: {
  id?: string;
  tone?: "default" | "raised";
  className?: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      className={cn(
        "py-20 sm:py-28 scroll-mt-20",
        tone === "raised" && "bg-surface border-y border-line",
        className,
      )}
    >
      {children}
    </section>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  align = "left",
}: {
  eyebrow?: string;
  title: ReactNode;
  description?: ReactNode;
  align?: "left" | "center";
}) {
  return (
    <div className={cn("max-w-2xl space-y-3", align === "center" && "mx-auto text-center")}>
      {eyebrow && <p className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">{eyebrow}</p>}
      <h2 className="text-3xl sm:text-4xl font-semibold tracking-tight text-ink text-balance">{title}</h2>
      {description && <p className="text-base text-muted text-pretty">{description}</p>}
    </div>
  );
}
