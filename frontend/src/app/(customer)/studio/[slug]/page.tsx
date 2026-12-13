import { Suspense } from "react";
import StudioView from "./studio-view";

export default function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<StudioSkeleton />}>
      <StudioView params={params} />
    </Suspense>
  );
}

function StudioSkeleton() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-transparent">
      <div role="status" aria-label="Memuat" className="size-10 animate-spin rounded-full border-2 border-line border-t-accent"></div>
    </div>
  );
}
