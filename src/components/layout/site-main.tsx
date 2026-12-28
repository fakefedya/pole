import { cn } from "@/lib/utils";

type Props = {
  children: React.ReactNode;
  className?: string;
};

export function SiteMain({ children, className }: Props) {
  return (
    <main className={cn("bg-site-bg z-3 min-h-dvh", className)}>
      {children}
    </main>
  );
}
