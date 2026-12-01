import { SignJWT } from "jose";

function getSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET;
  if (!secret || secret.length < 32) {
    throw new Error("JWT_SECRET тохируулаагүй эсвэл 32 тэмдэгтээс богино байна");
  }
  return new TextEncoder().encode(secret);
}

export const TOKEN_MAX_AGE_SECONDS = 1800; // 30 минут

export async function createAccessToken(user: { id: string | number; email: string }) {
  return new SignJWT({ email: user.email })
    .setProtectedHeader({ alg: "HS256" })
    .setSubject(String(user.id))
    .setIssuedAt()
    .setExpirationTime("30m")
    .sign(getSecret());
}
