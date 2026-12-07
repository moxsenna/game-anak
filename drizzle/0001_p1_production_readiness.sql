ALTER TABLE "payment_orders" ADD COLUMN "meta_user_agent" text;--> statement-breakpoint
ALTER TABLE "payment_orders" ADD COLUMN "meta_purchase_sent_at" timestamp;--> statement-breakpoint
ALTER TABLE "user" ADD COLUMN "child_data_consent_at" timestamp;