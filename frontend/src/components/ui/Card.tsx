import type { HTMLAttributes, ReactNode } from "react";
import { cn } from "./cn";

type CardProps = HTMLAttributes<HTMLElement> & {
  as?: "div" | "article" | "section";
  interactive?: boolean;
  children: ReactNode;
};

export function Card({ as: Tag = "div", interactive = false, className, children, ...rest }: CardProps) {
  return (
    <Tag
      className={cn(
        "rounded-card border border-line bg-surface",
        interactive &&
          "transition-[transform,border-color] duration-300 ease-out-soft hover:-translate-y-0.5 hover:border-line-strong",
        className,
      )}
      {...rest}
    >
      {children}
    </Tag>
  );
}
