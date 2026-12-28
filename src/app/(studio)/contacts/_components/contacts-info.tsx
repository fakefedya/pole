import Image from "next/image";

import { SiteContainer } from "@/components/layout/site-container";
import { SiteSection } from "@/components/layout/site-section";
import { listPublicContactCategories } from "@/features/contacts/server/queries";
import { cn } from "@/lib/utils";
import { ContactsForm } from "./contacts-form";
import { contacts } from "@/config/site-contacts";
import { getSalesDetails } from "@/config/sales-details";
import { SiteReveal } from "@/components/layout/site-reveal";

export async function ContactsInfoSection() {
  const [categories, sales] = await Promise.all([
    listPublicContactCategories(),
    getSalesDetails(),
  ]);
  const contactItems =
    sales.email ===
    contacts.find((item) => item.header === "Почта студии")?.link.label
      ? contacts
      : [
          ...contacts,
          {
            type: "contact",
            header: "По вопросам заказов материалов",
            link: { label: sales.email, href: `mailto:${sales.email}` },
          } as const,
        ];

  return (
    <SiteSection>
      <SiteContainer className={cn("py-24", "lg:py-32")}>
        <div className={cn("grid w-full grid-cols-12")}>
          <SiteReveal
            delayMs={150}
            className={cn(
              "border-site-border col-span-12 min-w-0 border-b pb-10",
              "lg:col-span-5 lg:border-r lg:border-b-0 lg:pr-20 lg:pb-0",
            )}
          >
            <div className="flex flex-col gap-y-8">
              <h2
                className={cn(
                  "text-site-text font-display text-2xl font-semibold",
                  "lg:text-3xl",
                )}
              >
                Напишите нам
              </h2>
              <div className="flex flex-col gap-y-8">
                {contactItems
                  .filter((item) => item.type === "contact")
                  .map((item) => (
                    <div key={item.header} className="flex flex-col gap-y-2">
                      <p className="text-site-subtle">{item.header}</p>
                      <a
                        className="text-site-text group relative w-fit text-lg font-medium"
                        data-metrika-goal="contact_click"
                        data-metrika-item={
                          item.link.href.startsWith("tel:")
                            ? "phone"
                            : item.link.href.startsWith("mailto:")
                              ? "email"
                              : "telegram"
                        }
                        href={item.link.href}
                      >
                        <span
                          className="absolute -bottom-2 left-0 h-px w-full bg-current/20"
                          aria-hidden="true"
                        >
                          <span className="group-hover:bg-site-text block size-full origin-left scale-x-0 bg-current transition-all duration-300 group-hover:scale-x-100"></span>
                        </span>
                        {item.link.label}
                      </a>
                    </div>
                  ))}
              </div>
              {sales.postalAddress && (
                <p className="text-site-muted text-sm">
                  Почтовый адрес: {sales.postalAddress}
                </p>
              )}
              <div className="mt-16 flex flex-col gap-y-4">
                <h3 className="text-site-text font-medium">
                  Следить за студией
                </h3>
                <div className="flex flex-col gap-3">
                  {contacts
                    .filter((item) => item.type === "social")
                    .map((item) => (
                      <a
                        key={item.header}
                        data-metrika-goal="social_click"
                        data-metrika-item={item.header}
                        href={item.link.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className={cn(
                          "bg-site-surface flex w-full max-w-80 items-center gap-x-4 rounded-lg p-2 pl-4",
                          "hover:bg-site-raised transition-colors duration-300",
                          "site-light:bg-brand-charcoal site-light:hover:bg-brand-charcoal/90",
                        )}
                      >
                        {item.icon && (
                          <Image
                            src={`/social/${item.icon}`}
                            alt=""
                            width={40}
                            height={40}
                          />
                        )}
                        <span className="flex flex-col gap-y-2 p-2">
                          <span
                            className={cn(
                              "text-site-text text-sm font-medium",
                              "site-light:text-brand-milk",
                            )}
                          >
                            {item.header}
                          </span>
                          <span
                            className={cn(
                              "text-site-subtle text-sm font-medium",
                              "site-light:text-brand-milk/80",
                            )}
                          >
                            {item.link.label}
                          </span>
                        </span>
                      </a>
                    ))}
                </div>
              </div>
            </div>
          </SiteReveal>
          <SiteReveal
            delayMs={250}
            className={cn(
              "col-span-12 min-w-0 pt-10",
              "lg:col-span-7 lg:px-20 lg:pt-0",
            )}
          >
            <div className="flex flex-col gap-y-8">
              <h2
                className={cn(
                  "font-display text-site-text text-2xl font-semibold",
                  "md:text-3xl",
                )}
              >
                Или оставьте сообщение
              </h2>
              <ContactsForm categories={categories} />
            </div>
          </SiteReveal>
        </div>
      </SiteContainer>
    </SiteSection>
  );
}
