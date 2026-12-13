import { Suspense } from "react";
import OrderView from "./order-view";

export default function Page({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  return (
    <Suspense fallback={<OrderSkeleton />}>
      <OrderView params={params} />
    </Suspense>
  );
}

function OrderSkeleton() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-transparent">
      <div role="status" aria-label="Memuat" className="size-10 animate-spin rounded-full border-2 border-line border-t-accent"></div>
    </div>
  );
}
