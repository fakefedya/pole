import { Toaster } from "@/components/ui/sonner";
import { RootDocument, rootMetadata } from "../_components/root-document";

export const metadata = { ...rootMetadata, robots: { index: false, follow: false } };

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <RootDocument>
      <div className="min-h-dvh bg-dashboard-background">
        {children}
        <Toaster position="bottom-left" richColors closeButton theme="dark" />
      </div>
    </RootDocument>
  );
}
