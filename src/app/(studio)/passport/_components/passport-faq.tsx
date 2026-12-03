"use client";

import { SiteReveal } from "@/components/layout/site-reveal";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";

type Props = {
  items: readonly { question: string; answer: string }[];
};

export function PassportFaq({ items }: Props) {
  return (
    <Accordion className={"border-none"}>
      {items.map((item, index) => (
        <SiteReveal delayMs={50 * (index + 1)} key={item.question}>
          <AccordionItem
            key={item.question}
            value={`faq-${index}`}
            className={cn("border-brand-milk/15 border-b")}
          >
            <AccordionTrigger
              className={cn(
                "text-brand-milk px-0 py-4 text-lg font-medium",
                "hover:text-brand-neutral duration-300 hover:no-underline",
              )}
            >
              {item.question}
            </AccordionTrigger>

            <AccordionContent>
              <p className="text-brand-muted pb-8 text-base">{item.answer}</p>
            </AccordionContent>
          </AccordionItem>
        </SiteReveal>
      ))}
    </Accordion>
  );
}
