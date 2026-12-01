import bcrypt from "bcryptjs";
import { pool } from "@/lib/db";
import { sendResponse } from "@/lib/response";
import { registerSchema } from "@/lib/validators";

export async function POST(request: Request) {
  // 1. JSON body унших
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return sendResponse("register", 4001, "JSON body буруу байна.", [], 400);
  }

  // 2. Zod safeParse validation
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return sendResponse(
      "register",
      4002,
      "Оруулсан мэдээлэл буруу байна. Нэр 2+, имэйл зөв, нууц үг 8-72 тэмдэгт байх ёстой.",
      [],
      400
    );
  }

  const { fullName, password } = parsed.data;
  // 3. Email lowercase болгох
  const email = parsed.data.email.toLowerCase();

  try {
    // 4. bcrypt.hash()
    const passwordHash = await bcrypt.hash(password, 12);

    // 5. Parameterized INSERT
    const result = await pool.query(
      `INSERT INTO users(full_name,email,password_hash)
       VALUES($1,$2,$3)
       RETURNING id,full_name,email,created_at`,
      [fullName, email, passwordHash]
    );
    const u = result.rows[0];

    // 6. Амжилттай 201
    return sendResponse(
      "register",
      0,
      "Амжилттай бүртгэгдлээ.",
      [{ id: Number(u.id), fullName: u.full_name, email: u.email, createdAt: u.created_at }],
      201
    );
  } catch (error) {
    // 7. Давхардсан email -> 409 (PostgreSQL unique_violation = 23505)
    if (typeof error === "object" && error !== null && "code" in error && error.code === "23505") {
      return sendResponse("register", 4091, "Энэ имэйл аль хэдийн бүртгэлтэй байна.", [], 409);
    }
    console.error("Register failed", error);
    return sendResponse("register", 5002, "Серверийн алдаа гарлаа.", [], 500);
  }
}
