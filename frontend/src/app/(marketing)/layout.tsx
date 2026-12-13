import { MarketingNav } from "@/components/chrome/MarketingNav";
import { MarketingFooter } from "@/components/chrome/MarketingFooter";
import { MarketingBack } from "@/components/chrome/MarketingBack";
import { Suspense } from "react";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <MarketingNav />
      <main className="flex-1 animate-page-enter">
        <Suspense fallback={null}>
          <MarketingBack />
        </Suspense>
        {children}
      </main>
      <MarketingFooter />
    </>
  );
}
