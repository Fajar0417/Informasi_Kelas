import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { members } from "@/db/schema";
import { makeSession, verifyPassword } from "@/lib/auth";

async function login(f: FormData) {
  "use server";
  const nim = String(f.get("nim") ?? "").trim();
  const pw = String(f.get("pw") ?? "");
  const [m] = await db.select().from(members).where(eq(members.nim, nim));
  if (!m || !verifyPassword(pw, m.passwordHash)) redirect("/login?error=1");
  (await cookies()).set("member", makeSession(m.id), {
    httpOnly: true, sameSite: "lax", path: "/", maxAge: 60 * 60 * 24 * 7,
    secure: process.env.NODE_ENV === "production",
  });
  redirect("/profil");
}

const inp = "mt-1 block h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-base text-slate-900";

export default async function Login({ searchParams }: { searchParams: Promise<{ error?: string }> }) {
  const sp = await searchParams;
  return (
    <main className="grid min-h-screen place-items-center bg-slate-50 p-4">
      <form action={login} className="w-full max-w-sm space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h1 className="text-xl font-bold text-slate-900">Login mahasiswa SI-2A</h1>
        <p className="text-sm text-slate-500">Masuk dengan NIM dan password dari pengurus kelas untuk mengisi biodatamu.</p>
        {sp.error && <p className="rounded-lg bg-red-50 p-3 text-sm text-red-600">NIM atau password salah.</p>}
        <label className="block text-sm font-medium text-slate-600">NIM
          <input name="nim" inputMode="numeric" autoComplete="username" required className={inp} />
        </label>
        <label className="block text-sm font-medium text-slate-600">Password
          <input name="pw" type="password" autoComplete="current-password" required className={inp} />
        </label>
        <button className="h-12 w-full rounded-xl bg-blue-600 text-base font-semibold text-white active:bg-blue-700">Masuk</button>
        <a href="/" className="block text-center text-sm text-slate-500">Kembali ke website</a>
      </form>
    </main>
  );
}