import { COMMERCE_PATHS } from "./commerce-routes";

const metrikaHosts = [
  "mc.yandex.ru", "mc.yandex.az", "mc.yandex.by", "mc.yandex.co.il",
  "mc.yandex.com", "mc.yandex.com.am", "mc.yandex.com.ge", "mc.yandex.com.tr",
  "mc.yandex.ee", "mc.yandex.fr", "mc.yandex.kg", "mc.yandex.kz",
  "mc.yandex.lt", "mc.yandex.lv", "mc.yandex.md", "mc.yandex.tj",
  "mc.yandex.tm", "mc.yandex.uz", "mc.webvisor.com", "mc.webvisor.org",
];

export const buildContentSecurityPolicy = (mediaOrigin: string, allowMetrika: boolean, dev: boolean) => {
  const https = allowMetrika ? metrikaHosts.map((host) => `https://${host}`) : [];
  const sockets = allowMetrika ? metrikaHosts.map((host) => `wss://${host}`) : [];
  const staticHosts = allowMetrika ? ["https://yastatic.net"] : [];
  return [
    "default-src 'self'",
    "base-uri 'self'",
    "object-src 'none'",
    "frame-ancestors 'none'",
    "form-action 'self'",
    // Next.js вставляет встроенные скрипты при статическом рендеринге и гидратации.
    ["script-src", "'self'", "'unsafe-inline'", ...(dev ? ["'unsafe-eval'"] : []), ...https, ...staticHosts].join(" "),
    "style-src 'self' 'unsafe-inline'",
    ["img-src", "'self'", "data:", "blob:", mediaOrigin, ...https, ...staticHosts].join(" "),
    "font-src 'self' data:",
    ["connect-src", "'self'", ...(dev ? ["ws:", "wss:"] : []), ...https, ...sockets, ...staticHosts].join(" "),
    ["frame-src", ...(allowMetrika ? ["blob:", ...https] : ["'none'"])].join(" "),
    ["child-src", ...(allowMetrika ? ["blob:", ...https] : ["'none'"])].join(" "),
    ["worker-src", "'self'", ...(allowMetrika ? ["blob:"] : [])].join(" "),
    "media-src 'self' blob:",
    "manifest-src 'self'",
  ].join("; ");
};

export const privatePagePaths = ["/dashboard", ...COMMERCE_PATHS];
