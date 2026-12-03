import { createPublicPageMetadata } from "@/lib/seo/metadata";
import { Suspense } from "react";
import { ContactsInfoSkeleton } from "../_components/studio-page-skeletons";

import { ContactsHeroSection } from "./_components/contacts-hero";
import { ContactsInfoSection } from "./_components/contacts-info";

export const metadata = createPublicPageMetadata(
  "Контакты студии дизайна интерьеров",
  "Свяжитесь со STUDIO POLE: расскажите о проекте, задайте вопрос об услугах или полезных материалах. Форма обратной связи на сайте.",
  "/contacts",
);

function ContactsPage() {
  return (
    <>
      <ContactsHeroSection />
      <Suspense fallback={<ContactsInfoSkeleton />}>
        <ContactsInfoSection />
      </Suspense>
    </>
  );
}

export { ContactsPage as default };
