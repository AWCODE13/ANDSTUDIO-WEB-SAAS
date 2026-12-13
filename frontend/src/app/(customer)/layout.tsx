import { CustomerHeader } from "@/components/chrome/CustomerHeader";
import { CustomerFooter } from "@/components/chrome/CustomerFooter";
import { StudioChromeProvider } from "@/context/StudioChromeContext";

export default function CustomerLayout({ children }: { children: React.ReactNode }) {
  return (
    <StudioChromeProvider>
      <CustomerHeader />
      <main className="flex-1 animate-page-enter">{children}</main>
      <CustomerFooter />
    </StudioChromeProvider>
  );
}
