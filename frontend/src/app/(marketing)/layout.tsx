import { MarketingNav } from "@/components/chrome/MarketingNav";
import { MarketingFooter } from "@/components/chrome/MarketingFooter";

export default function MarketingLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <MarketingNav />
      <main className="flex-1 animate-page-enter">{children}</main>
      <MarketingFooter />
    </>
  );
}
