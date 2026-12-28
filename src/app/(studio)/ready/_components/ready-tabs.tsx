"use client";

import type { ReactNode } from "react";

import { SiteContainer } from "@/components/layout/site-container";
import { SiteSection } from "@/components/layout/site-section";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

import { readyInformation } from "./ready-description";
import { cn } from "@/lib/utils";
import { trackGoal } from "@/features/analytics/lib/metrika";
import { trackAggregateAction } from "@/features/analytics/lib/aggregate-client";

type Props = {
  interiors: ReactNode;
  capsules: ReactNode;
};

export function ReadyTabs({ interiors, capsules }: Props) {
  const { formats } = readyInformation;

  return (
    <SiteSection aria-label="Выбор готового решения">
      <SiteContainer className={cn("pt-5 pb-32", "lg:pt-10 lg:pb-48")}>
        <Tabs
          className={cn("gap-12", "lg:gap-24")}
          defaultValue="interiors"
          onValueChange={(value) => {
            if (value === "interiors" || value === "capsules") {
              trackAggregateAction("ready_format", value);
              trackGoal("ready_format", { format: value });
            }
          }}
        >
          <TabsList
            className="min-h-fit bg-site-surface"
            aria-label="Формат готового решения"
          >
            <TabsTrigger
              className={cn(
                "text-site-text/60 site-light:text-site-muted cursor-pointer p-3 text-base font-medium",
                "data-active:bg-brand-terracota-accent data-active:text-brand-milk site-light:data-active:text-brand-milk!",
                "hover:data-active:text-brand-milk transition-colors duration-300",
                "hover:text-site-text",
                "lg:px-10 lg:py-5 lg:text-xl",
              )}
              value="interiors"
            >
              {formats.interiors.label}
            </TabsTrigger>
            <TabsTrigger
              className={cn(
                "text-site-text/60 site-light:text-site-muted cursor-pointer p-3 text-base font-medium",
                "data-active:bg-brand-terracota-accent data-active:text-brand-milk site-light:data-active:text-brand-milk!",
                "hover:data-active:text-brand-milk transition-colors duration-300",
                "hover:text-site-text",
                "lg:px-10 lg:py-5 lg:text-xl",
              )}
              value="capsules"
            >
              {formats.capsules.label}
            </TabsTrigger>
          </TabsList>
          <TabsContent value="interiors">{interiors}</TabsContent>
          <TabsContent value="capsules">{capsules}</TabsContent>
        </Tabs>
      </SiteContainer>
    </SiteSection>
  );
}
