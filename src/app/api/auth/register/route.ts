import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSessionCookieOptions, hashPassword, signSessionToken } from "@/lib/auth";
import {
  checkRateLimit,
  forbiddenOriginResponse,
  getClientIp,
  rateLimitResponse,
  safeErrorMessage,
  verifySameOrigin,
} from "@/lib/security";
import { registerSchema } from "@/lib/validation";

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return forbiddenOriginResponse();
  }

  const ip = getClientIp(request);
  const limit = checkRateLimit(`register:${ip}`, 8, 15 * 60 * 1000);
  if (!limit.allowed) {
    return rateLimitResponse(limit.retryAfterSec);
  }

  try {
    const body = await request.json().catch(() => null);
    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data tidak valid." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const fullName = parsed.data.full_name?.trim() || null;
    const sql = getDb();

    const existing = await sql`SELECT id FROM users WHERE email = ${email} LIMIT 1`;
    if (existing.length > 0) {
      return NextResponse.json(
        { error: "Email sudah terdaftar. Silakan masuk." },
        { status: 409 }
      );
    }

    const passwordHash = await hashPassword(parsed.data.password);
    const inserted = await sql`
      INSERT INTO users (email, password_hash, full_name)
      VALUES (${email}, ${passwordHash}, ${fullName})
      RETURNING id, email, full_name
    `;

    const user = {
      id: String(inserted[0].id),
      email: String(inserted[0].email),
      full_name: inserted[0].full_name ? String(inserted[0].full_name) : null,
    };

    const token = await signSessionToken(user);
    const response = NextResponse.json({ user }, { status: 201 });
    response.cookies.set({ ...getSessionCookieOptions(), value: token });
    return response;
  } catch (err: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(err, "Gagal mendaftar akun. Silakan coba lagi.", "auth/register") },
      { status: 500 }
    );
  }
}
