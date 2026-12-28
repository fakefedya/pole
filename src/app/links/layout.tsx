import { RootDocument, rootMetadata } from "../_components/root-document";
import { PublicAnalytics } from "@/features/analytics/components/public-analytics";

export const metadata = rootMetadata;

export default function LinksLayout({ children }: { children: React.ReactNode }) {
  return <RootDocument siteTheme><PublicAnalytics />{children}</RootDocument>;
}
