export const LIFETIME_OFFER_MS = 7 * 24 * 60 * 60 * 1000;
export const LIFETIME_OFFER_COOKIE = "logiko_lifetime_offer_v1";
export const LIFETIME_OFFER_EXPIRED = "Penawaran Lifetime berakhir di browser ini.";

export function parseOfferDeadline(value: unknown): number | null {
  return typeof value === "number" && Number.isSafeInteger(value) && value >= 1_000_000_000_000 && value <= 9_999_999_999_999
    ? value
    : null;
}
