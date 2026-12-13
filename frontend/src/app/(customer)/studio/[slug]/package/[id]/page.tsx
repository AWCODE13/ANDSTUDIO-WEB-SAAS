import { Suspense } from "react";
import PackageView from "./package-view";

export default function Page({
  params,
}: {
  params: Promise<{ slug: string; id: string }>;
}) {
  return (
    <Suspense fallback={<PackageSkeleton />}>
      <PackageView params={params} />
    </Suspense>
  );
}

function PackageSkeleton() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-transparent">
      <div role="status" aria-label="Memuat" className="size-10 animate-spin rounded-full border-2 border-line border-t-accent"></div>
    </div>
  );
}
