import { SignJWT, jwtVerify } from "jose";
import { JWT_SECRET } from "../config.js";

const key = new TextEncoder().encode(JWT_SECRET);
export default function createAccessToken(payload) {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256", typ: "JWT" })
    .setIssuedAt()
    .setExpirationTime("1d")
    .sign(key);
}
export async function verifySession(token) {
  const { payload } = await jwtVerify(token, key, { algorithms: ["HS256"], requiredClaims: ["exp", "id"] });
  return payload;
}
