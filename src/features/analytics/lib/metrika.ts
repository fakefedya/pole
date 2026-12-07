import { SITE_URL } from "@/lib/seo/site-url";

export const METRIKA_ID = 114919367;

const consentKey = "pole-analytics-consent-v1";
const consentEvent = "pole:analytics-consent";
export const preferencesEvent = "pole:analytics-preferences";

type Consent = "unavailable" | "unknown" | "granted" | "denied";
type Ym = ((...args: unknown[]) => void) & { a?: unknown[][]; l?: number };
type Params = Record<string, string>;
type Goal =
  | "material_details"
  | "material_order"
  | "material_download"
  | "service_order"
  | "contact_cta"
  | "contact_click"
  | "social_click"
  | "sample_open"
  | "ready_format"
  | "lead_success";

let memoryConsent: Consent = "unknown";
let active = false;
let lastPath: string | undefined;
let lastUrl: string | undefined;

const browser = () => window as Window & { ym?: Ym };

const isProductionSite = () =>
  typeof window !== "undefined" &&
  process.env.NODE_ENV === "production" &&
  window.location.origin === SITE_URL;

const isPublicPath = (path: string) =>
  /^\/(?:$|projects(?:\/[^/]+)?\/?$|(?:individual|passport|ready|materials|prices|about|contacts)\/?$|policies\/(?:privacy|consent|requisites)\/?$)/.test(
    path,
  );

export const getConsent = (): Consent => {
  if (typeof window === "undefined") return "unavailable";
  try {
    const value = localStorage.getItem(consentKey);
    return value === "granted" || value === "denied" ? value : memoryConsent;
  } catch {
    return memoryConsent;
  }
};

export const getServerConsent = (): Consent => "unavailable";

export const subscribeConsent = (notify: () => void) => {
  window.addEventListener(consentEvent, notify);
  window.addEventListener("storage", notify);
  return () => {
    window.removeEventListener(consentEvent, notify);
    window.removeEventListener("storage", notify);
  };
};

export const setConsent = (value: "granted" | "denied") => {
  memoryConsent = value;
  let persisted = false;
  try {
    localStorage.setItem(consentKey, value);
    persisted = true;
  } catch {}
  if (value === "denied") stopMetrika();
  window.dispatchEvent(new Event(consentEvent));
  return persisted;
};

const canTrack = () =>
  isProductionSite() &&
  getConsent() === "granted" &&
  isPublicPath(window.location.pathname);

const call = (...args: unknown[]) => {
  try {
    browser().ym?.(METRIKA_ID, ...args);
  } catch {}
};

const startMetrika = () => {
  if (active || !canTrack()) return;

  const w = browser();
  if (!w.ym) {
    const queue: Ym = (...args: unknown[]) => {
      (queue.a ??= []).push(args);
    };
    queue.l = Date.now();
    w.ym = queue;
  }

  const src = `https://mc.yandex.ru/metrika/tag.js?id=${METRIKA_ID}`;
  if (!Array.from(document.scripts).some((script) => script.src === src)) {
    const script = document.createElement("script");
    script.async = true;
    script.src = src;
    document.head.appendChild(script);
  }

  active = true;
  call("init", {
    ssr: true,
    defer: true,
    webvisor: true,
    clickmap: true,
    accurateTrackBounce: true,
    trackLinks: true,
  });
};

export const stopMetrika = () => {
  if (!active) return;
  active = false;
  lastPath = undefined;
  lastUrl = undefined;
  call("destruct");
};

const pageUrl = () => {
  const url = new URL(window.location.href);
  for (const key of Array.from(url.searchParams.keys())) {
    if (
      !/^(utm_source|utm_medium|utm_campaign|utm_content|utm_term|yclid|ysclid|gclid|fbclid|_ym_debug)$/.test(
        key,
      )
    ) {
      url.searchParams.delete(key);
    }
  }
  url.hash = "";
  return url.href;
};

export const trackPage = (pathname: string) => {
  if (!canTrack()) {
    stopMetrika();
    return;
  }
  if (pathname !== window.location.pathname) return;
  if (lastPath === pathname) return;
  startMetrika();
  if (!active) return;

  const url = pageUrl();
  const referer = lastUrl ?? document.referrer;
  lastPath = pathname;
  lastUrl = url;

  call("hit", url, { referer });
};

export const trackGoal = (goal: Goal, params: Params = {}) => {
  if (!active || !canTrack()) return;
  call("reachGoal", goal, { page: window.location.pathname, ...params });
};

const clickParams = {
  material_order: "material_id",
  material_download: "material_id",
  service_order: "service_code",
  contact_cta: "placement",
  contact_click: "channel",
  social_click: "channel",
  sample_open: "sample_id",
} as const;

export const trackMarkedClick = (event: MouseEvent) => {
  if (!(event.target instanceof Element)) return;
  const element = event.target.closest<HTMLElement>("[data-metrika-goal]");
  const goal = element?.dataset.metrikaGoal;
  const item = element?.dataset.metrikaItem;
  if (!goal || !item || !Object.hasOwn(clickParams, goal)) return;
  const key = goal as keyof typeof clickParams;
  trackGoal(key, { [clickParams[key]]: item });
};
