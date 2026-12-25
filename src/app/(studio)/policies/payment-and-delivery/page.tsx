import { Suspense } from "react";
import { createPublicPageMetadata } from "@/lib/seo/metadata";
import { getSalesDetails } from "@/config/sales-details";
import { LegalDocument } from "../_components/legal-document";

export const metadata = createPublicPageMetadata(
  "Оплата и получение цифровых материалов",
  "Порядок заказа, оплаты, получения файлов и обращения в поддержку STUDIO POLE.",
  "/policies/payment-and-delivery",
);

async function PaymentAndDeliveryContent() {
  const { email } = await getSalesDetails();
  return (
    <LegalDocument
      title="Оплата и получение материалов"
      lead="Цифровые материалы STUDIO POLE не требуют физической доставки."
      sections={[
        {
          title: "Как заказать",
          paragraphs: [
            "Выберите материал. Описание, формат, состав и цена указаны в его карточке. Пока онлайн-оплата не подключена, платные материалы заказываются через форму обращения: условия оплаты и получения согласовываются до оплаты. Бесплатные материалы можно скачать непосредственно с сайта.",
          ],
        },
        {
          title: "Как будет работать онлайн-оплата",
          paragraphs: [
            "Для оплаты будет открываться защищённая страница ЮKassa. Данные банковской карты на сайте студии не запрашиваются.",
            "После подтверждения оплаты система направит письмо на указанный при заказе адрес электронной почты со ссылкой для скачивания материала. Электронный кассовый чек будет направляться по правилам применяемой системы расчётов.",
            "Материал предоставляется в указанном в карточке формате.",
          ],
        },
        {
          title: "Если возникла проблема",
          paragraphs: [
            `Если письмо не пришло, проверьте папку «Спам» и правильность указанной почты. При проблемах со скачиванием, оплатой или составом материала напишите на ${email}. Укажите номер заказа, если он есть. Не отправляйте реквизиты карты и коды подтверждения.`,
            "Вопросы о возврате средств и недостатках материала рассматриваются в соответствии с офертой и применимым законодательством РФ.",
          ],
        },
      ]}
      related={[
        { label: "Публичная оферта", href: "/policies/offer" },
        { label: "Каталог материалов", href: "/materials" },
        { label: "Реквизиты", href: "/policies/requisites" },
      ]}
    />
  );
}

export default function PaymentAndDeliveryPage() {
  return (
    <Suspense
      fallback={
        <p role="status" className="p-10">
          Загрузка…
        </p>
      }
    >
      <PaymentAndDeliveryContent />
    </Suspense>
  );
}
