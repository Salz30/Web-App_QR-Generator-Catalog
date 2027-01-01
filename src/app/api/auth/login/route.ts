import { NextResponse } from "next/server";
import { getDb } from "@/lib/db";
import { getSessionCookieOptions, signSessionToken, verifyPassword } from "@/lib/auth";
import {
  checkRateLimit,
  forbiddenOriginResponse,
  getClientIp,
  rateLimitResponse,
  safeErrorMessage,
  verifySameOrigin,
} from "@/lib/security";
import { loginSchema } from "@/lib/validation";

// Precomputed valid bcrypt hash used to equalize timing when email does not exist
const DUMMY_HASH = "$2a$10$N9qo8uLOickgx2ZMRZoMyeIjZAgcfl7p92ldGxad68LJZdL17lhWy";

export async function POST(request: Request) {
  if (!verifySameOrigin(request)) {
    return forbiddenOriginResponse();
  }

  const ip = getClientIp(request);
  const ipLimit = checkRateLimit(`login:${ip}`, 15, 10 * 60 * 1000);
  if (!ipLimit.allowed) {
    return rateLimitResponse(ipLimit.retryAfterSec);
  }

  try {
    const body = await request.json().catch(() => null);
    const parsed = loginSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: parsed.error.issues[0]?.message || "Data tidak valid." },
        { status: 400 }
      );
    }

    const email = parsed.data.email.toLowerCase();
    const emailLimit = checkRateLimit(`login-email:${email}`, 8, 10 * 60 * 1000);
    if (!emailLimit.allowed) {
      return rateLimitResponse(emailLimit.retryAfterSec);
    }

    const sql = getDb();
    const rows = await sql`
      SELECT id, email, full_name, password_hash
      FROM users
      WHERE email = ${email}
      LIMIT 1
    `;

    if (rows.length === 0) {
      await verifyPassword(parsed.data.password, DUMMY_HASH);
      return NextResponse.json({ error: "Email atau password salah." }, { status: 401 });
    }

    const row = rows[0];
    const valid = await verifyPassword(parsed.data.password, String(row.password_hash));
    if (!valid) {
      return NextResponse.json({ error: "Email atau password salah." }, { status: 401 });
    }

    const user = {
      id: String(row.id),
      email: String(row.email),
      full_name: row.full_name ? String(row.full_name) : null,
    };

    const token = await signSessionToken(user);
    const response = NextResponse.json({ user });
    response.cookies.set({ ...getSessionCookieOptions(), value: token });
    return response;
  } catch (err: unknown) {
    return NextResponse.json(
      { error: safeErrorMessage(err, "Gagal masuk. Silakan coba lagi.", "auth/login") },
      { status: 500 }
    );
  }
}
