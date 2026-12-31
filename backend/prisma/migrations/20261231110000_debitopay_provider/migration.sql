CREATE TYPE "PaymentProvider" AS ENUM ('EPAY', 'DEBITOPAY');
ALTER TABLE "Order" ADD COLUMN "provider" "PaymentProvider" NOT NULL DEFAULT 'EPAY';
ALTER TYPE "OrderStatus" ADD VALUE 'REFUNDED';
CREATE INDEX "Order_provider_status_idx" ON "Order"("provider", "status");
