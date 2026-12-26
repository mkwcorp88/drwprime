CREATE TABLE "member_push_subscriptions" (
    "id" TEXT NOT NULL,
    "user_id" TEXT NOT NULL,
    "endpoint" TEXT NOT NULL,
    "p256dh" TEXT NOT NULL,
    "auth" TEXT NOT NULL,
    "promo" BOOLEAN NOT NULL DEFAULT false,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,
    CONSTRAINT "member_push_subscriptions_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "member_push_subscriptions_endpoint_key" ON "member_push_subscriptions"("endpoint");
CREATE INDEX "member_push_subscriptions_user_id_idx" ON "member_push_subscriptions"("user_id");
CREATE INDEX "member_push_subscriptions_promo_idx" ON "member_push_subscriptions"("promo");
ALTER TABLE "member_push_subscriptions" ADD CONSTRAINT "member_push_subscriptions_user_id_fkey"
    FOREIGN KEY ("user_id") REFERENCES "users"("id") ON DELETE CASCADE ON UPDATE CASCADE;

ALTER TABLE "reservations" ADD COLUMN "reminder_sent_for" TIMESTAMP(3);

ALTER TABLE "running_text_settings" ADD COLUMN "expires_at" TIMESTAMPTZ(3);
-- Promo 11.11 sudah lewat. Teksnya tetap tersimpan, hanya berhenti tampil.
UPDATE "running_text_settings" SET "expires_at" = '2026-11-12T00:00:00+07:00' WHERE "text" LIKE '%11.11%';
