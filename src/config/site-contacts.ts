type Link = {
  label: string;
  href: string;
};

type ContactsInfo = {
  type: "contact" | "social";
  id?: string;
  header: string;
  link: Link;
  isVisible?: boolean;
  icon?: string;
};

export const contacts = [
  {
    type: "contact",
    header: "Телеграм",
    link: {
      label: "@studio_pole",
      href: "https://t.me/@studio_pole",
    },
  },
  {
    type: "contact",
    header: "Телефон",
    link: {
      label: "+7 995 607-54-11",
      href: "tel:+79956075411",
    },
  },
  {
    type: "contact",
    header: "Почта студии",
    link: {
      label: "contacts@studiopole.ru",
      href: "mailto:contacts@studiopole.ru",
    },
  },
  {
    type: "contact",
    header: "Для сотрудничества и предложений",
    link: {
      label: "polevaya@studiopole.ru",
      href: "mailto:polevaya@studiopole.ru",
    },
  },
  {
    type: "social",
    id: "instagram",
    header: "Instagram",
    link: {
      label: "Процесс работы",
      href: "https://www.instagram.com/studiopole.design",
    },
    icon: "brand-ig.svg",
  },
  {
    type: "social",
    id: "vk",
    header: "VK",
    link: {
      label: "Новости студии",
      href: "https://vk.ru/studiopole",
    },
    icon: "brand-vk.svg",
  },
  {
    type: "social",
    id: "telegram",
    header: "Telegram",
    link: {
      label: "Полезная информация",
      href: "https://t.me/studiopole_design",
    },
    icon: "brand-tg.svg",
  },
  {
    type: "social",
    id: "pinterest",
    header: "Pinterest",
    link: {
      label: "Проекты студии",
      href: "https://ru.pinterest.com/POLEinteriordesign/",
    },
    icon: "brand-pinterest.svg",
  },
] as readonly ContactsInfo[];
