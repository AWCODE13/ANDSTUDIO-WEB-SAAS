import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Container } from "./Section";

/** Tampilan state kosong / gagal / tidak ditemukan yang seragam. */
export function StateMessage({
  icon: Icon,
  title,
  description,
  actions,
}: {
  icon: LucideIcon;
  title: string;
  description?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <Container size="md" className="flex min-h-[55vh] flex-col items-center justify-center py-16 text-center">
      <span className="mb-5 grid size-12 place-items-center rounded-full border border-line bg-surface text-muted">
        <Icon className="size-5" aria-hidden />
      </span>
      <h1 className="text-xl font-semibold text-ink">{title}</h1>
      {description && <p className="mt-2 max-w-sm text-sm text-muted">{description}</p>}
      {actions && <div className="mt-6 flex flex-wrap justify-center gap-3">{actions}</div>}
    </Container>
  );
}
