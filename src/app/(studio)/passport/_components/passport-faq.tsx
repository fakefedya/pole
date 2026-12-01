"use client";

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
        <AccordionItem
          key={item.question}
          value={`faq-${index}`}
          className="border-brand-milk/15"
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
      ))}
    </Accordion>
  );
}
