import "server-only";
import { connection } from "next/server";
import { env } from "@/env";
import { legalDetails } from "./legal-details";

export const getSalesDetails = async () => {
  await connection();
  return {
    email: env.SALES_EMAIL ?? legalDetails.contactEmail,
    postalAddress: env.BUSINESS_POSTAL_ADDRESS ?? null,
  };
};
