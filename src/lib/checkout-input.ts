import type { PricingPlanId } from "@/lib/game-types";

interface CheckoutInput {
  planType: PricingPlanId;
  phone?: string;
  marketingConsent: boolean;
}

export function parseCheckoutInput(value: unknown): CheckoutInput | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;

  const input = value as Record<string, unknown>;
  if (input.planType !== "lifetime_49k" && input.planType !== "monthly_40k") return null;
  if (input.marketingConsent !== undefined && typeof input.marketingConsent !== "boolean") return null;
  if (input.phone !== undefined && typeof input.phone !== "string") return null;

  const phone = input.phone?.trim();
  if (phone && !/^\+?[\d ()-]{7,24}$/.test(phone)) return null;

  return { planType: input.planType, phone: phone || undefined, marketingConsent: input.marketingConsent === true };
}

export function isParentCheckoutRequest(request: Request, appUrl: string): boolean {
  try {
    const source = new URL(request.headers.get("referer") ?? "");
    return source.origin === new URL(appUrl).origin && source.pathname === "/checkout";
  } catch {
    return false;
  }
}
