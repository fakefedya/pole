import { buttonVariants } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { ArrowUpRight } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

export function LoginPageHeader() {
  return (
    <header
      className={cn(
        "flex w-full items-center justify-between gap-3 p-5",
        "lg:p-10",
      )}
    >
      <Image
        src="/brand/logo-icon-black.png"
        alt="STUDIO POLE"
        width={64}
        height={89}
      />
      <Link
        href="/"
        className={cn(
          buttonVariants({ variant: "default", size: "lg" }),
          "flex h-11 w-fit items-center gap-2 px-4 text-xs sm:h-12 sm:px-5 sm:text-sm",
          "bg-brand-charcoal text-brand-milk",
          "hover:bg-brand-charcoal/80 transition-colors duration-300",
        )}
      >
        Вернуться на сайт
        <ArrowUpRight size={16} />
      </Link>
    </header>
  );
}
