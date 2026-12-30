import { env } from "@/env";
import { paymentSchema, refundSchema } from "../lib/payment-schema";

export class YooKassaError extends Error {
  constructor(public readonly status: number) { super("YOOKASSA_API_ERROR"); }
}

const request = async (path: string, body?: string, key?: string) => {
  if (!env.YOOKASSA_SHOP_ID || !env.YOOKASSA_SECRET_KEY) throw new Error("YOOKASSA_NOT_CONFIGURED");
  const response = await fetch(`https://api.yookassa.ru/v3/${path}`, {
    method: body ? "POST" : "GET",
    headers: {
      Authorization: `Basic ${Buffer.from(`${env.YOOKASSA_SHOP_ID}:${env.YOOKASSA_SECRET_KEY}`).toString("base64")}`,
      ...(body ? { "Content-Type": "application/json", "Idempotence-Key": key! } : {}),
    },
    body,
    cache: "no-store",
    redirect: "error",
    signal: AbortSignal.timeout(12_000),
  });
  if (!response.ok) throw new YooKassaError(response.status);
  return response.json() as Promise<unknown>;
};

export const createPayment = async (body: string, key: string) =>
  paymentSchema.parse(await request("payments", body, key));

export const getPayment = async (id: string) =>
  paymentSchema.parse(await request(`payments/${encodeURIComponent(id)}`));

export const getRefund = async (id: string) =>
  refundSchema.parse(await request(`refunds/${encodeURIComponent(id)}`));
