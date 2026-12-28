import { RootDocument, rootMetadata } from "../_components/root-document";

export const metadata = {
  ...rootMetadata,
  robots: { index: false, follow: false },
  referrer: "no-referrer" as const,
};

export default function CommerceLayout({ children }: { children: React.ReactNode }) {
  return <RootDocument siteTheme>{children}</RootDocument>;
}
