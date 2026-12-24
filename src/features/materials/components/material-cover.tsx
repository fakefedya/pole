import { cn } from "@/lib/utils";

export function MaterialCover({ title, coverColor }: { title: string; coverColor: string }) {
  return (
    <div className={cn("group flex h-fit w-full flex-col items-center p-5 lg:p-10", coverColor)}>
      <div className={cn(
        "bg-brand-milk flex aspect-3/4 h-60 max-w-full flex-col justify-between p-6",
        "group-odd:-rotate-4 group-even:rotate-4",
        "transition-transform duration-300 group-hover:rotate-0",
      )}>
        <span className="font-display text-brand-terracota text-xl font-medium">POLE</span>
        <span className="text-brand-charcoal font-display mt-4 mb-auto leading-tight wrap-break-word">{title}</span>
        <div className="flex flex-col gap-5">
          {Array.from({ length: 3 }, (_, index) => (
            <i key={index} className="border-brand-charcoal/30 h-1 border-b" />
          ))}
        </div>
      </div>
    </div>
  );
}
