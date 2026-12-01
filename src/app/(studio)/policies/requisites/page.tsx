import type { Metadata } from "next";

import { SiteContainer } from "@/components/layout/site-container";
import { SiteSection } from "@/components/layout/site-section";
import { legalDetails } from "@/config/legal-details";

export const metadata: Metadata = {
  title: "Реквизиты — STUDIO POLE",
  description: "Юридические и контактные сведения исполнителя STUDIO POLE.",
};

type Detail = { label: string; value: string | null };

function DetailsGroup({
  title,
  items,
}: {
  title: string;
  items: readonly Detail[];
}) {
  return (
    <section className="border-brand-milk/15 grid grid-cols-12 gap-x-8 gap-y-5 border-b py-10 lg:py-16">
      <h2 className="font-display text-brand-milk col-span-12 text-lg leading-snug font-semibold uppercase lg:col-span-4 lg:text-xl">
        {title}
      </h2>
      <dl className="col-span-12 flex min-w-0 flex-col gap-5 lg:col-span-7 lg:col-start-6">
        {items.map(({ label, value }) => (
          <div
            key={label}
            className="flex flex-col gap-2 sm:grid sm:grid-cols-5 sm:gap-5"
          >
            <dt className="text-brand-muted text-sm sm:col-span-2">{label}</dt>
            <dd className="text-brand-milk text-base font-medium break-words sm:col-span-3 lg:text-lg">
              {value ?? "Уточняется"}
            </dd>
          </div>
        ))}
      </dl>
    </section>
  );
}

export function RequisitesPage() {
  const identity = [
    { label: "Наименование ИП", value: legalDetails.registeredName },
    { label: "ИНН", value: legalDetails.inn },
    { label: "ОГРНИП", value: legalDetails.ogrnip },
    {
      label: "Регистрирующий орган",
      value: legalDetails.registrationAuthority,
    },
    {
      label: "Адрес для официальных обращений",
      value: legalDetails.registrationAddress,
    },
  ] satisfies readonly Detail[];

  const contact = [
    { label: "Электронная почта", value: legalDetails.contactEmail },
    { label: "Телефон", value: legalDetails.contactPhone },
  ] satisfies readonly Detail[];

  const banking = [
    { label: "Банк", value: legalDetails.bankName },
    { label: "Расчётный счёт", value: legalDetails.settlementAccount },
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
        <div className="border-brand-milk/15 flex flex-col gap-5 border-b pb-12 lg:pb-20">
          <h1
            id="requisites-page-title"
            className="font-display text-brand-milk text-2xl leading-[1.2] font-semibold uppercase lg:text-4xl xl:text-6xl"
          >
            Реквизиты
          </h1>
          <p className="text-brand-neutral max-w-3xl text-lg leading-relaxed lg:text-xl">
            Информация об индивидуальном предпринимателе, от имени которого
            работает STUDIO POLE.
          </p>
        </div>
        <DetailsGroup title="01 / Исполнитель" items={identity} />
        <DetailsGroup title="02 / Контакты" items={contact} />
        {hasBankingDetails && (
          <DetailsGroup title="03 / Банковские реквизиты" items={banking} />
        )}
      </SiteContainer>
    </SiteSection>
  );
}

export default RequisitesPage;
