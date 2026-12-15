import { contacts } from "@/config/site-contacts";
import { siteNavigation } from "@/config/site-navigation";

type BioLink = {
  id: string;
  label: string;
  href: string;
  external: boolean;
};

const selection = [
  { source: "navigation", id: "projects", label: "Портфолио" },
  { source: "navigation", id: "prices", label: "Цены" },
  { source: "navigation", id: "materials", label: "Полезные материалы" },
  { source: "navigation", id: "home", label: "Сайт" },
  { source: "social", id: "vk", label: "VK" },
  { source: "social", id: "telegram", label: "Telegram" },
  { source: "social", id: "pinterest", label: "Pinterest" },
] as const;

const navigationLinks = siteNavigation
  .filter((item) => item.isVisible !== false)
  .flatMap<{ id?: string; href: string }>((item) =>
    item.type === "link"
      ? [item]
      : item.items.filter((link) => link.isVisible !== false),
  );

export const bioLinks = selection.flatMap<BioLink>((entry) => {
  const external = entry.source === "social";
  const href = external
    ? contacts.find(
        (item) =>
          item.type === "social" &&
          item.id === entry.id &&
          item.isVisible !== false,
      )?.link.href
    : navigationLinks.find((item) => item.id === entry.id)?.href;

  return href ? [{ id: entry.id, label: entry.label, href, external }] : [];
});
