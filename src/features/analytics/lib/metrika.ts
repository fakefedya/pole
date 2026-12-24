import { normalizePublicPath } from "./aggregate-contract";
import { SITE_URL } from "@/lib/seo/site-url";

export const METRIKA_ID = 114919367;

const consentKey = "pole-analytics-consent-v1";
const consentEvent = "pole:analytics-consent";
export const preferencesEvent = "pole:analytics-preferences";

type Consent = "unavailable" | "unknown" | "granted" | "denied";

type Ym = ((...args: unknown[]) => void) & {
  a?: unknown[][];
  l?: number;
};

type MetrikaWindow = Window & {
  ym?: Ym;
  dataLayer?: unknown[];
};

type Params = Record<string, string>;

type Goal =
  | "material_details"
  | "material_order"
  | "material_download"
  | "service_order"
  | "contact_cta"
  | "contact_click"
  | "social_click"
  | "links_click"
  | "sample_open"
  | "ready_format"
  | "lead_success";

let memoryConsent: Consent = "unknown";
let active = false;
let scriptElement: HTMLScriptElement | undefined;

let lastPath: string | undefined;
let lastUrl: string | undefined;

const browser = () => window as MetrikaWindow;

const isProductionSite = () =>
  typeof window !== "undefined" &&
  process.env.NODE_ENV === "production" &&
  window.location.origin === SITE_URL;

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

  if (value === "denied") {
    stopMetrika();
  }

  window.dispatchEvent(new Event(consentEvent));

  return persisted;
};

const canTrack = () =>
  isProductionSite() &&
  getConsent() === "granted" &&
  normalizePublicPath(window.location.pathname) !== null;

const call = (...args: unknown[]) => {
  const ym = browser().ym;

  if (!ym) return;

  try {
    ym(METRIKA_ID, ...args);
  } catch (error) {
    console.error("[Yandex.Metrika] API call failed:", error);
  }
};

const handleScriptError = (script: HTMLScriptElement) => {
  return () => {
    const wasActive = active;

    if (scriptElement === script) {
      scriptElement = undefined;
    }

    script.remove();

    const w = browser();

    // Discard the pending queue if the library failed to load.
    if (w.ym?.a) {
      w.ym = undefined;
    }

    if (!wasActive) return;

    active = false;
    lastPath = undefined;
    lastUrl = undefined;

    console.error(
      "[Yandex.Metrika] Failed to load tag.js. Check access to mc.yandex.ru.",
    );
  };
};

const startMetrika = () => {
  if (active || !canTrack()) return;

  const w = browser();

  // Create the standard Yandex.Metrika command queue.
  if (!w.ym) {
    const queue: Ym = (...args: unknown[]) => {
      (queue.a ??= []).push(args);
    };

    queue.l = Date.now();
    w.ym = queue;
  }

  // Ecommerce data container.
  w.dataLayer ??= [];

  const src = `https://mc.yandex.ru/metrika/tag.js?id=${METRIKA_ID}`;

  const existingScript = Array.from(document.scripts).find(
    (script) => script.src === src,
  );

  const script = existingScript ?? document.createElement("script");

  if (!existingScript) {
    script.async = true;
    script.src = src;
  }

  // Attach only one error handler to this script element.
  if (scriptElement !== script) {
    scriptElement = script;

    script.addEventListener("error", handleScriptError(script), { once: true });
  }

  active = true;

  if (!existingScript) {
    document.head.appendChild(script);
  }

  // Initialization follows Yandex's SPA configuration.
  call("init", {
    ssr: true,
    defer: true,
    webvisor: true,
    clickmap: true,
    ecommerce: "dataLayer",
    accurateTrackBounce: true,
    trackLinks: false,
    triggerEvent: true,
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

  const allowedParams =
    /^(utm_source|utm_medium|utm_campaign|utm_content|utm_term|yclid|ysclid|gclid|fbclid|_ym_debug)$/;

  for (const key of Array.from(url.searchParams.keys())) {
    if (!allowedParams.test(key)) {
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
  const rawReferrer = lastUrl ?? document.referrer;
  let referer = "";
  try {
    const referrer = new URL(rawReferrer);
    if (referrer.origin !== window.location.origin || normalizePublicPath(referrer.pathname)) {
      referrer.search = "";
      referrer.hash = "";
      referer = referrer.href;
    }
  } catch {}

  lastPath = pathname;
  lastUrl = url;

  call("hit", url, { referer });
};

export const trackGoal = (goal: Goal, params: Params = {}) => {
  if (!active || !canTrack()) return;

  call("reachGoal", goal, {
    page: window.location.pathname,
    ...params,
  });
};

const clickParams = {
  material_details: "material_id",
  material_order: "material_id",
  material_download: "material_id",
  service_order: "service_code",
  contact_cta: "placement",
  contact_click: "channel",
  social_click: "channel",
  links_click: "link_id",
  sample_open: "sample_id",
} as const;

export const trackMarkedClick = (event: MouseEvent) => {
  if (!(event.target instanceof Element)) return;

  const element = event.target.closest<HTMLElement>("[data-metrika-goal]");

  const goal = element?.dataset.metrikaGoal;
  const item = element?.dataset.metrikaItem;

  if (!goal || !item || !Object.hasOwn(clickParams, goal)) {
    return;
  }

  const key = goal as keyof typeof clickParams;

  trackGoal(key, {
    [clickParams[key]]: item,
  });
};
