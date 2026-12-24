export type InternalHref = `/${string}`;

type NavigationLink = {
  type: "link";
  id?: string;
  label: string;
  href: InternalHref;
  isVisible?: boolean;
};

type NavigationDropdownItem = {
  id?: string;
  label: string;
  description?: string;
  href: InternalHref;
  isVisible?: boolean;
};

type NavigationDropdown = {
  type: "dropdown";
  label: string;
  items: readonly NavigationDropdownItem[];
  isVisible?: boolean;
};

export type SiteNavigationItem = NavigationLink | NavigationDropdown;

export function isCurrentPath(href: string, pathname: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

export const siteNavigation = [
  {
    type: "link",
    id: "home",
    label: "Главная",
    href: "/",
  },
  {
    type: "dropdown",
    label: "Услуги",
    items: [
      {
        label: "Индивидуальные услуги",
        description: "Проектирование и сопровождение вашего интерьера.",
        href: "/individual",
      },
      {
        label: "Паспорт интерьерного стиля",
        description: "Ваши предпочтения — в инструкции по обустройству дома.",
        href: "/passport",
      },
      {
        label: "Готовые решения",
        description: "Готовые проекты и подборки мебели и декора.",
        href: "/ready",
      },
      {
        id: "materials",
        label: "Полезные материалы",
        description: "Чек-листы, таблицы и инструкции для дома.",
        href: "/materials",
      },
    ],
  },
  {
    type: "link",
    id: "projects",
    label: "Проекты",
    href: "/projects",
  },
  {
    type: "link",
    label: "О студии",
    href: "/about",
  },
  {
    type: "link",
    id: "prices",
    label: "Цены",
    href: "/prices",
  },
  {
    type: "link",
    label: "Контакты",
    href: "/contacts",
  },
  {
    type: "dropdown",
    label: "Политики",
    items: [
      {
        label: "Политика обработки персональных данных",
        href: "/policies/privacy",
      },
      {
        label: "Согласие на обработку персональных данных",
        href: "/policies/consent",
      },
      { label: "Публичная оферта", href: "/policies/offer" },
      { label: "Оплата и получение материалов", href: "/policies/payment-and-delivery" },
      {
        label: "Реквизиты",
        href: "/policies/requisites",
      },
    ],
  },
] as readonly SiteNavigationItem[];
