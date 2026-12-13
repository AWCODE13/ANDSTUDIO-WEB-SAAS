import { Suspense } from "react";
import StudioProfileView from "./profil-view";

export default function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<ProfileSkeleton />}>
      <StudioProfileView params={params} />
    </Suspense>
  );
}

function ProfileSkeleton() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-transparent">
      <div role="status" aria-label="Memuat" className="size-10 animate-spin rounded-full border-2 border-line border-t-accent"></div>
    </div>
  );
}
