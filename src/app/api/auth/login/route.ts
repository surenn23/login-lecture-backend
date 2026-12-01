import bcrypt from "bcryptjs";
import { cookies } from "next/headers";
import { pool } from "@/lib/db";
import { sendResponse } from "@/lib/response";
import { createAccessToken, TOKEN_MAX_AGE_SECONDS } from "@/lib/token";
import { loginSchema } from "@/lib/validators";

// Хэрэглэгч олдохгүй үед ч bcrypt.compare() ажиллуулж, хариуны хугацааны
// зөрүүгээр имэйл бүртгэлтэй эсэхийг мэдэхээс сэргийлнэ.
const DUMMY_HASH = bcrypt.hashSync("dummy-password-for-timing", 12);

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return sendResponse("login", 4001, "JSON body буруу байна.", [], 400);
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return sendResponse("login", 4002, "Имэйл болон нууц үгээ зөв оруулна уу.", [], 400);
  }

  const { password } = parsed.data;
  const email = parsed.data.email.toLowerCase();

  try {
    const r = await pool.query(
      "SELECT id,full_name,email,password_hash FROM users WHERE email=$1",
      [email]
    );
    const user = r.rows[0];

    const passwordOk = await bcrypt.compare(password, user ? user.password_hash : DUMMY_HASH);

    // Хэрэглэгч олдохгүй болон нууц үг буруу үед ижил ерөнхий алдаа
    if (!user || !passwordOk) {
      return sendResponse("login", 4011, "Имэйл эсвэл нууц үг буруу байна.", [], 401);
    }

    const token = await createAccessToken({ id: user.id, email: user.email });

    const jar = await cookies();
    jar.set("access_token", token, {
      httpOnly: true,
      secure: process.env.COOKIE_SECURE === "true",
      sameSite: "lax",
      path: "/",
      maxAge: TOKEN_MAX_AGE_SECONDS,
    });

    // JWT body-д буцахгүй, зөвхөн Set-Cookie header-ээр дамжина
    return sendResponse("login", 0, "Амжилттай нэвтэрлээ.", [
      { id: Number(user.id), fullName: user.full_name, email: user.email },
    ]);
  } catch (error) {
    console.error("Login failed", error);
    return sendResponse("login", 5003, "Серверийн алдаа гарлаа.", [], 500);
  }
}
