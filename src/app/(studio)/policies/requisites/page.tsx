import type { Metadata } from "next";
import { Suspense } from "react";
import { getSalesDetails } from "@/config/sales-details";

import { SiteContainer } from "@/components/layout/site-container";
import { SiteSection } from "@/components/layout/site-section";
import { legalDetails } from "@/config/legal-details";
import { cn } from "@/lib/utils";
import { SiteReveal } from "@/components/layout/site-reveal";

export const metadata: Metadata = {
  alternates: { canonical: "/policies/requisites" },
  title: "Реквизиты — STUDIO POLE",
  description: "Юридические и контактные сведения исполнителя STUDIO POLE.",
};

type Detail = { label: string; value: string | null };

function DetailsGroup({
  index,
  title,
  items,
}: {
  index: number;
  title: string;
  items: readonly Detail[];
}) {
  return (
    <section>
      <div
        className={cn(
          "border-brand-milk/15 grid grid-cols-12 gap-x-4 gap-y-8 py-8",
          "lg:py-16",
        )}
      >
        <div className={cn("col-span-12 gap-x-4 gap-y-8", "lg:col-span-6")}>
          <h2
            className={cn(
              "text-brand-milk font-display text-xl font-medium uppercase",
            )}
          >
            <span className="text-brand-terracota-accent">{index}.</span>{" "}
            {title}
          </h2>
        </div>
        <dl
          className={cn(
            "col-span-12 flex min-w-0 flex-col gap-x-4 gap-y-4",
            "lg:col-span-6 lg:col-start-8",
          )}
        >
          {items.map(({ label, value }) => (
            <div
              key={label}
              className={cn("flex flex-col gap-x-4", "sm:grid sm:grid-cols-5")}
            >
              <dt className="text-brand-muted text-base font-medium sm:col-span-2">
                {label}
              </dt>
              <dd className="text-brand-milk text-base font-medium wrap-break-word sm:col-span-3 lg:text-lg">
                {value ?? "Уточняется"}
              </dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

async function RequisitesContent() {
  const sales = await getSalesDetails();
  const identity = [
    { label: "Наименование ИП", value: legalDetails.registeredName },
    { label: "ИНН", value: legalDetails.inn },
    { label: "ОГРНИП", value: legalDetails.ogrnip },
  ] satisfies readonly Detail[];

  const contact = [
    { label: "Электронная почта", value: legalDetails.contactEmail },
    { label: "Телефон", value: legalDetails.contactPhone },
    { label: "Почта по заказам", value: sales.email },
    { label: "Почтовый адрес", value: sales.postalAddress },
  ] satisfies readonly Detail[];

  const banking = [
    { label: "Банк", value: legalDetails.bankName },
    {
      label: "Расчётный счёт",
      value: legalDetails.settlementAccount,
    },
    {
      label: "Корреспондентский счёт",
      value: legalDetails.correspondentAccount,
    },
    { label: "БИК", value: legalDetails.bik },
  ] satisfies readonly Detail[];
  const hasBankingDetails = banking.some(({ value }) => Boolean(value));

  return (
    <SiteSection aria-labelledby="requisites-page-title">
      <SiteContainer className="pb-24 lg:pb-48">
        <div className="flex flex-col gap-y-8">
          <SiteReveal
            className={cn("flex max-w-full flex-col gap-4", "lg:max-w-2/3")}
          >
            <h1
              id="requisites-page-title"
              className={cn(
                "font-display text-brand-milk text-2xl leading-[1.2] font-semibold whitespace-pre-line uppercase",
                "lg:text-4xl",
                "xl:text-6xl",
              )}
            >
              Реквизиты
            </h1>
            <p className={cn("text-brand-neutral text-xl", "lg:text-2xl")}>
              Информация об индивидуальном предпринимателе, от имени которого
              работает STUDIO POLE.
            </p>
          </SiteReveal>
          <SiteReveal delayMs={150}>
            <DetailsGroup index={1} title="Исполнитель" items={identity} />
          </SiteReveal>
          <SiteReveal delayMs={200}>
            <DetailsGroup index={2} title="Контакты" items={contact} />
          </SiteReveal>
          {hasBankingDetails && (
            <SiteReveal delayMs={250}>
              <DetailsGroup
                index={3}
                title="Банковские реквизиты"
                items={banking}
              />
            </SiteReveal>
          )}
        </div>
      </SiteContainer>
    </SiteSection>
  );
}

export default function RequisitesPage() {
  return <Suspense fallback={<p role="status" className="p-10">Загрузка…</p>}><RequisitesContent /></Suspense>;
}
