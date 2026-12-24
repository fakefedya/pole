import { isMaterialSlug, MATERIAL_PATH_PREFIX } from "../../materials/lib/material-config";

export const PAGE_PATHS = [
  "/", "/projects", "/individual", "/passport", "/ready", "/materials",
  "/prices", "/about", "/contacts", "/links", "/policies/privacy",
  "/policies/consent", "/policies/requisites", "/policies/offer", "/policies/payment-and-delivery",
] as const;

export const SOURCES = [
  "instagram", "vk", "telegram", "pinterest", "yandex", "google",
  "internal", "direct", "other",
] as const;
export type AggregateSource = (typeof SOURCES)[number];

const SERVICE_IDS = ["full-design", "layout-plan", "author-supervision", "procurement", "style-passport", "ready-interior", "ready-adaptation", "shopping-capsule"] as const;

// Категории фиксированы, идентификаторы материалов проверяются по опубликованному каталогу на сервере.
export const ACTIONS = {
  links_click: ["projects", "prices", "materials", "home", "vk", "telegram", "pinterest"],
  material_details: null,
  material_order: null,
  material_download: null,
  service_order: SERVICE_IDS,
  sample_open: SERVICE_IDS,
  contact_cta: ["section"],
  contact_click: ["phone", "email", "telegram"],
  social_click: ["Instagram", "VK", "Telegram", "Pinterest"],
  ready_format: ["interiors", "capsules"],
} as const;
export type AggregateAction = keyof typeof ACTIONS;
export type AggregateEvent =
  | { event: "page_view"; subject: string; source: AggregateSource }
  | { event: AggregateAction; subject: string; source: "none" };

export const MARKED_ACTIONS = [
  "links_click", "material_details", "material_order", "material_download", "service_order",
  "sample_open", "contact_cta", "contact_click", "social_click",
] as const;

export const normalizePublicPath = (path: string): string | null => {
  const normalized = path === "/" ? path : path.replace(/\/$/, "");
  if ((PAGE_PATHS as readonly string[]).includes(normalized)) return normalized;
  if (normalized.startsWith(MATERIAL_PATH_PREFIX) && isMaterialSlug(normalized.slice(MATERIAL_PATH_PREFIX.length))) return normalized;
  return normalized.match(/^\/projects\/[a-z0-9]+(?:-[a-z0-9]+)*$/)?.[0] === normalized &&
    normalized.length <= 170 ? normalized : null;
};

export const parseAggregateEvent = (input: unknown): AggregateEvent | null => {
  if (!input || typeof input !== "object" || Array.isArray(input)) return null;
  const record = input as Record<string, unknown>;
  if (Object.keys(record).length !== 3) return null;
  const { event, subject, source } = record;
  if (typeof event !== "string" || typeof subject !== "string" || typeof source !== "string") return null;
  if (event === "page_view") {
    const path = normalizePublicPath(subject);
    if (!path || !(SOURCES as readonly string[]).includes(source)) return null;
    return { event, subject: path, source: source as AggregateSource };
  }
  if (!Object.hasOwn(ACTIONS, event) || source !== "none") return null;
  const action = event as AggregateAction;
  const allowed = ACTIONS[action];
  if (allowed === null ? !isMaterialSlug(subject) : !(allowed as readonly string[]).includes(subject)) return null;
  return { event: action, subject, source: "none" };
};

// Classify only the referrer; query parameters are not used by this tracker.
export const classifySource = (
  referrer: string, origin: string, internal: boolean,
): AggregateSource => {
  if (internal) return "internal";
  if (!referrer) return "direct";
  try {
    const url = new URL(referrer);
    if (url.origin === origin) return "internal";
    const host = url.hostname.toLowerCase();
    const is = (domain: string) => host === domain || host.endsWith(`.${domain}`);
    if (is("instagram.com")) return "instagram";
    if (is("vk.com") || is("vk.ru")) return "vk";
    if (is("t.me") || is("telegram.org")) return "telegram";
    if (is("pinterest.com") || is("pinterest.ru") || is("pin.it")) return "pinterest";
    if (is("yandex.ru") || is("ya.ru") || is("yandex.com")) return "yandex";
    if (is("google.com") || is("google.ru")) return "google";
  } catch { /* No raw referrer is transmitted. */ }
  return "other";
};

const DAY_MS = 86_400_000;
const MOSCOW_OFFSET = 3 * 3_600_000;
// UTC representation of the Moscow calendar date, suitable for PostgreSQL DATE.
export const analyticsDay = (now = new Date(), daysAgo = 0) =>
  new Date(Math.floor((now.getTime() + MOSCOW_OFFSET) / DAY_MS) * DAY_MS - daysAgo * DAY_MS);
export const dayKey = (day: Date) => day.toISOString().slice(0, 10);
export const startOfMoscowDay = (day: Date) => new Date(day.getTime() - MOSCOW_OFFSET);
