function object(value: unknown): Record<string, unknown> | undefined {
  if (value && typeof value === "object" && !Array.isArray(value)) return value as Record<string, unknown>;
}

function isIdentifier(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.length <= 150;
}

export function parsePayCoreEvent(value: unknown) {
  const event = object(value);
  if (!event || !isIdentifier(event.event_type)) return null;
  if (event.event_type !== "payment.succeeded") return { kind: "ignored" } as const;

  const data = object(event.data);
  if (!data || !isIdentifier(event.event_id) ||
      !isIdentifier(data.order_id) || !isIdentifier(data.external_order_id) ||
      !isIdentifier(data.app_id) || typeof data.amount !== "number" ||
      !Number.isSafeInteger(data.amount) || data.amount <= 0 ||
      !isIdentifier(data.currency)) return null;

  const paidAtValue = data.paid_at ?? event.occurred_at;
  if (typeof paidAtValue !== "string") return null;
  const paidAt = new Date(paidAtValue);
  if (Number.isNaN(paidAt.getTime())) return null;

  return {
    kind: "succeeded",
    eventId: event.event_id,
    orderId: data.order_id,
    externalOrderId: data.external_order_id,
    appId: data.app_id,
    amount: data.amount,
    currency: data.currency,
    paidAt,
  } as const;
}

export function matchesPayCoreOrder(
  order: { paycoreOrderId: string | null; amount: number; currency: string },
  event: { orderId: string; amount: number; currency: string }
): boolean {
  return (!order.paycoreOrderId || order.paycoreOrderId === event.orderId) &&
    order.amount === event.amount && order.currency === event.currency;
}
