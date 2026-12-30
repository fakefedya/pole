import { createEnv } from "@t3-oss/env-nextjs";
import { z } from "zod";

const isAllowedPublicProtocol = (url: URL): boolean => {
  if (url.protocol === "https:") {
    return true;
  }

  return (
    url.protocol === "http:" &&
    ["localhost", "127.0.0.1"].includes(url.hostname)
  );
};

const hasSafeUrlParts = (url: URL): boolean => {
  return !url.username && !url.password && !url.search && !url.hash;
};

const isValidPublicMediaUrl = (value: string): boolean => {
  const url = new URL(value);

  return (
    isAllowedPublicProtocol(url) && hasSafeUrlParts(url) && url.pathname !== "/"
  );
};

const isValidAuthUrl = (value: string): boolean => {
  const url = new URL(value);

  return (
    isAllowedPublicProtocol(url) && hasSafeUrlParts(url) && url.pathname === "/"
  );
};

export const env = createEnv({
  server: {
    // S3 API
    S3_ENDPOINT: z.url(),
    S3_REGION: z.string().trim().min(1),
    S3_ACCESS_KEY: z.string().trim().min(8),
    S3_SECRET_KEY: z.string().trim().min(10),
    S3_PUBLIC_BUCKET: z.string().trim().min(3),
    S3_PUBLIC_BASE_URL: z.url().refine(isValidPublicMediaUrl, {
      message: "Expected HTTPS URL or loopback HTTP URL with bucket path",
    }),
    S3_PRIVATE_BUCKET: z.string().trim().min(3),

    // DB
    DATABASE_URL: z.url().refine(
      (value) => {
        const protocol = new URL(value).protocol;

        return ["postgres:", "postgresql:"].includes(protocol);
      },
      {
        message: "Expected PostgresSQL connection URL",
      },
    ),

    // Better Auth
    AUTH_SECRET: z.string().min(32),
    BETTER_AUTH_URL: z.url().refine(isValidAuthUrl, {
      message: "Expected HTTPS origin or loopback HTTP origin",
    }),

    YOOKASSA_ENABLED: z
      .enum(["true", "false"])
      .default("false")
      .transform((value) => value === "true"),
    YOOKASSA_TEST_MODE: z
      .enum(["true", "false"])
      .default("true")
      .transform((value) => value === "true"),
    YOOKASSA_SHOP_ID: z
      .string()
      .regex(/^\d{1,64}$/)
      .optional(),
    YOOKASSA_SECRET_KEY: z.string().trim().min(10).optional(),
    YOOKASSA_VAT_CODE: z.coerce.number().int().min(1).max(12).optional(),
    YOOKASSA_PAYMENT_SUBJECT: z
      .enum([
        "commodity",
        "service",
        "intellectual_activity",
        "property_right",
        "another",
        "intellectual_activity",
      ])
      .optional(),

    // SMTP
    SMTP_HOST: z.string().trim().min(1),
    SMTP_PORT: z.coerce.number().int().min(1).max(65535),
    SMTP_SECURE: z
      .enum(["true", "false"])
      .transform((value) => value === "true"),
    SMTP_USER: z.string().optional(),
    SMTP_PASSWORD: z.string().optional(),
    SMTP_FROM: z.string().trim().min(3),
    LEAD_NOTIFICATION_EMAIL: z.email(),
    SALES_EMAIL: z.email().optional(),
    BUSINESS_POSTAL_ADDRESS: z.string().trim().min(5).optional(),
  },

  client: {
    NEXT_PUBLIC_AGGREGATE_ANALYTICS_ENABLED: z
      .enum(["true", "false"])
      .optional()
      .transform((value) =>
        value === undefined
          ? process.env.NODE_ENV === "development"
          : value === "true",
      ),
  },

  experimental__runtimeEnv: {
    NEXT_PUBLIC_AGGREGATE_ANALYTICS_ENABLED:
      process.env.NEXT_PUBLIC_AGGREGATE_ANALYTICS_ENABLED,
  },

  emptyStringAsUndefined: true,
});

if (typeof window === "undefined") {
  if (Boolean(env.YOOKASSA_SHOP_ID) !== Boolean(env.YOOKASSA_SECRET_KEY)) {
    throw new Error(
      "Укажите одновременно YOOKASSA_SHOP_ID и YOOKASSA_SECRET_KEY",
    );
  }
  if (
    env.YOOKASSA_ENABLED &&
    (!env.YOOKASSA_SHOP_ID ||
      !env.YOOKASSA_SECRET_KEY ||
      !env.YOOKASSA_VAT_CODE ||
      !env.YOOKASSA_PAYMENT_SUBJECT ||
      env.S3_PUBLIC_BUCKET === env.S3_PRIVATE_BUCKET)
  ) {
    throw new Error(
      "Для онлайн-оплаты настройте ЮKassa, параметры чека и отдельный приватный бакет",
    );
  }
}
