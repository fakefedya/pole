import { z } from "zod";
import { isProviderId } from "./order-config";

export const amountSchema = z.object({ value: z.string().regex(/^\d{1,10}\.\d{2}$/), currency: z.string() });
export const paymentSchema = z.object({
  id: z.string().refine(isProviderId),
  status: z.enum(["pending", "waiting_for_capture", "succeeded", "canceled"]),
  paid: z.boolean(),
  test: z.boolean(),
  amount: amountSchema,
  refunded_amount: amountSchema.optional(),
  metadata: z.object({ orderId: z.string() }).optional(),
  confirmation: z.object({ confirmation_url: z.string().optional() }).optional(),
  receipt_registration: z.enum(["pending", "succeeded", "canceled"]).optional(),
  cancellation_details: z.object({ reason: z.string().max(100) }).optional(),
});
export type Payment = z.infer<typeof paymentSchema>;
export const refundSchema = z.object({
  id: z.string().refine(isProviderId),
  payment_id: z.string().refine(isProviderId),
  status: z.string(),
});
