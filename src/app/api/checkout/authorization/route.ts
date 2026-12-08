import { getDb } from "@/db";
import { getAuth } from "@/lib/auth";
import { isParentPin } from "@/lib/checkout-input";
import { hasParentPurchasePin, issueCheckoutProof, saveParentPurchasePin } from "@/lib/parent-checkout-authorization";
import { enforceRateLimit } from "@/lib/rate-limit";

const SIGN_IN = { error: "Masuk kembali ke akun orang tua untuk melanjutkan." };

export async function GET(request: Request) {
  const session = await getAuth().api.getSession({ headers: request.headers });
  if (!session?.user) return Response.json(SIGN_IN, { status: 401 });

  const hasPin = await hasParentPurchasePin(getDb(), session.user.id);
  return Response.json({ hasPin }, { headers: { "Cache-Control": "no-store" } });
}

export async function POST(request: Request) {
  const auth = getAuth();
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session?.user) return Response.json(SIGN_IN, { status: 401 });

  const body = await request.json().catch(() => null) as { password?: unknown; newPin?: unknown } | null;
  if (typeof body?.password !== "string" || body.password.length < 1 || body.password.length > 128 ||
      (body.newPin !== undefined && !isParentPin(body.newPin))) {
    return Response.json({ error: "Masukkan kata sandi yang valid dan PIN 6 angka jika membuat PIN." }, { status: 400 });
  }

  const limited = await enforceRateLimit("CHECKOUT_RATE_LIMITER", "parent-password:" + session.user.id);
  if (limited) return limited;

  const verification = await auth.api.verifyPassword({
    body: { password: body.password }, headers: request.headers, asResponse: true,
  });
  if (verification.status === 401) return Response.json(SIGN_IN, { status: 401 });
  if (verification.status === 400) return Response.json({ error: "Kata sandi akun orang tua tidak sesuai." }, { status: 403 });
  if (!verification.ok) return Response.json({ error: "Kata sandi belum bisa diperiksa. Coba lagi." }, { status: verification.status });

  if (isParentPin(body.newPin)) await saveParentPurchasePin(session.user.id, body.newPin);
  return Response.json({ proof: await issueCheckoutProof(session.session.id) }, { headers: { "Cache-Control": "no-store" } });
}
