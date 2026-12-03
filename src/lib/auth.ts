import { createHmac, randomBytes, scryptSync, timingSafeEqual } from "node:crypto";

export function hashPassword(pw: string) {
  const salt = randomBytes(16).toString("hex");
  return `${salt}:${scryptSync(pw, salt, 64).toString("hex")}`;
}

export function verifyPassword(pw: string, stored: string | null) {
  if (!stored) return false;
  const [salt, hash] = stored.split(":");
  if (!salt || !hash) return false;
  const a = Buffer.from(hash, "hex");
  const b = scryptSync(pw, salt, 64);
  return a.length === b.length && timingSafeEqual(a, b);
}

const sign = (v: string) => createHmac("sha256", process.env.SESSION_SECRET ?? "").update(v).digest("hex");

export const makeSession = (id: number) => `${id}.${sign(String(id))}`;

export function readSession(v?: string): number | null {
  if (!v || !process.env.SESSION_SECRET) return null;
  const [id, sig] = v.split(".");
  if (!id || !sig) return null;
  const good = Buffer.from(sign(id));
  const got = Buffer.from(sig);
  if (good.length !== got.length || !timingSafeEqual(good, got)) return null;
  const n = Number(id);
  return Number.isInteger(n) ? n : null;
}