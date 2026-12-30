CREATE TYPE "MaterialOrderStatus" AS ENUM ('CREATING', 'PENDING', 'WAITING_FOR_CAPTURE', 'UNKNOWN', 'PAID', 'CANCELED', 'REVIEW', 'REFUNDED');
CREATE TYPE "OrderMailStatus" AS ENUM ('PENDING', 'SENDING', 'SENT', 'FAILED');

CREATE TABLE "MaterialOrder" (
    "id" UUID NOT NULL,
    "accessToken" UUID NOT NULL,
    "materialSlug" VARCHAR(120) NOT NULL,
    "materialTitle" VARCHAR(180) NOT NULL,
    "amountMinor" INTEGER NOT NULL,
    "fileKey" VARCHAR(240) NOT NULL,
    "fileName" VARCHAR(200) NOT NULL,
    "email" VARCHAR(254) NOT NULL,
    "offerVersion" VARCHAR(40) NOT NULL,
    "acceptedAt" TIMESTAMP(3) NOT NULL,
    "shopId" VARCHAR(64) NOT NULL,
    "isTest" BOOLEAN NOT NULL,
    "requestBody" TEXT NOT NULL,
    "paymentId" VARCHAR(64),
    "confirmationUrl" TEXT,
    "status" "MaterialOrderStatus" NOT NULL DEFAULT 'CREATING',
    "refundedMinor" INTEGER NOT NULL DEFAULT 0,
    "receiptStatus" VARCHAR(20),
    "paidAt" TIMESTAMP(3),
    "lastError" VARCHAR(100),
    "nextCheckAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "checkAttempts" INTEGER NOT NULL DEFAULT 0,
    "mailStatus" "OrderMailStatus" NOT NULL DEFAULT 'PENDING',
    "mailAttempts" INTEGER NOT NULL DEFAULT 0,
    "mailNextAttemptAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "mailLockedUntil" TIMESTAMP(3),
    "mailSentAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    CONSTRAINT "MaterialOrder_pkey" PRIMARY KEY ("id"),
    CONSTRAINT "MaterialOrder_amount_check" CHECK ("amountMinor" > 0 AND "refundedMinor" >= 0 AND "refundedMinor" <= "amountMinor")
);
CREATE UNIQUE INDEX "MaterialOrder_accessToken_key" ON "MaterialOrder"("accessToken");
CREATE UNIQUE INDEX "MaterialOrder_paymentId_key" ON "MaterialOrder"("paymentId");
CREATE INDEX "MaterialOrder_createdAt_id_idx" ON "MaterialOrder"("createdAt", "id");
CREATE INDEX "MaterialOrder_status_nextCheckAt_idx" ON "MaterialOrder"("status", "nextCheckAt");
CREATE INDEX "MaterialOrder_status_mailStatus_mailNextAttemptAt_idx" ON "MaterialOrder"("status", "mailStatus", "mailNextAttemptAt");
CREATE INDEX "MaterialOrder_fileKey_idx" ON "MaterialOrder"("fileKey");
