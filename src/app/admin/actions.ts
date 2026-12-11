"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { getDb } from "@/db";
import { gameSettings, paymentOrderStatusEnum, paymentOrders, session, user } from "@/db/schema";
import { getAdminUserIds, requireAdmin } from "@/lib/admin-auth";
import { GAME_MODULE_IDS, type GameModuleId } from "@/lib/game-types";
import { MANUAL_PAYMENT_PREFIX, setManualPaymentStatus } from "@/lib/manual-payment";
import { PRICING_PLANS } from "@/lib/pricing-plans";

type FormResult = { error?: string; message?: string };

export async function createManualPayment(
  userId: string, orderId: string, _previous: FormResult, form: FormData,
): Promise<FormResult> {
  await requireAdmin();
  const planType = form.get("planType");
  if (planType !== "monthly_40k" && planType !== "lifetime_49k") {
    return { error: "Pilih paket pembayaran." };
  }

  try {
    await getDb().insert(paymentOrders).values({
      id: orderId,
      userId,
      externalOrderId: MANUAL_PAYMENT_PREFIX + orderId,
      planType,
      amount: PRICING_PLANS[planType].amount,
      status: "pending",
    }).onConflictDoNothing({ target: paymentOrders.id });
  } catch {
    return { error: "Catatan pembayaran belum dibuat. Coba lagi." };
  }
  revalidatePath("/admin/users/[id]", "page");
  return { message: "Pembayaran manual tercatat. Atur statusnya setelah pembayaran diperiksa." };
}

export async function updateManualPayment(
  userId: string, orderId: string, _previous: FormResult, form: FormData,
): Promise<FormResult> {
  await requireAdmin();
  const status = paymentOrderStatusEnum.enumValues.find((value) => value === form.get("status"));
  if (!status) return { error: "Pilih status pembayaran." };

  try {
    if (!await setManualPaymentStatus(getDb(), userId, orderId, status)) {
      return { error: "Catatan pembayaran manual tidak ditemukan." };
    }
  } catch {
    return { error: "Status pembayaran belum tersimpan. Coba lagi." };
  }
  revalidatePath("/admin/users/[id]", "page");
  return { message: "Status pembayaran tersimpan." };
}

export async function updateUserName(userId: string, _previous: FormResult, form: FormData): Promise<FormResult> {
  const admin = await requireAdmin();
  if (userId !== admin.id && getAdminUserIds().has(userId)) {
    return { error: "Admin hanya dapat mengubah nama akun admin miliknya sendiri." };
  }

  const input = form.get("name");
  const name = typeof input === "string" ? input.trim() : "";
  if (!name || name.length > 100) return { error: "Masukkan nama antara 1 dan 100 karakter." };

  try {
    const [updated] = await getDb().update(user).set({ name })
      .where(eq(user.id, userId)).returning({ id: user.id });
    if (!updated) return { error: "Pengguna sudah tidak tersedia." };
  } catch {
    return { error: "Nama belum tersimpan. Coba lagi." };
  }

  revalidatePath("/admin", "layout");
  return { message: "Nama pengguna tersimpan." };
}

export async function revokeUserSessions(userId: string): Promise<FormResult> {
  await requireAdmin();
  if (getAdminUserIds().has(userId)) return { error: "Gunakan menu Keluar untuk mengakhiri sesi admin Anda." };

  try {
    await getDb().delete(session).where(eq(session.userId, userId));
  } catch {
    return { error: "Sesi belum dicabut. Coba lagi." };
  }

  revalidatePath("/admin/users");
  revalidatePath("/admin/users/[id]", "page");
  return { message: "Semua sesi pengguna telah dicabut." };
}

export async function saveGame(module: GameModuleId, _previous: FormResult, form: FormData): Promise<FormResult> {
  await requireAdmin();
  if (!GAME_MODULE_IDS.includes(module)) return { error: "Game sudah tidak tersedia." };

  const titleInput = form.get("title");
  const descriptionInput = form.get("description");
  const title = typeof titleInput === "string" ? titleInput.trim() : "";
  const description = typeof descriptionInput === "string" ? descriptionInput.trim() : "";
  const publication = form.get("publication");

  if (!title || title.length > 80) return { error: "Masukkan judul antara 1 dan 80 karakter." };
  if (!description || description.length > 240) return { error: "Masukkan deskripsi antara 1 dan 240 karakter." };
  if (publication !== "published" && publication !== "hidden") return { error: "Pilih status publikasi game." };

  const changes = { title, description, published: publication === "published" };
  try {
    await getDb().insert(gameSettings).values({ module, ...changes })
      .onConflictDoUpdate({ target: gameSettings.module, set: changes });
  } catch {
    return { error: "Game belum tersimpan. Coba lagi." };
  }

  revalidatePath("/admin");
  revalidatePath("/admin/games");
  revalidatePath(`/admin/games/${module}`);
  revalidatePath("/");
  revalidatePath("/play");
  revalidatePath(`/play/${module}`);
  return { message: "Pengaturan game tersimpan." };
}
