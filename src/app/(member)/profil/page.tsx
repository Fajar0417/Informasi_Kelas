import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { eq } from "drizzle-orm";
import { db } from "@/db";
import { members, memberPhotos  } from "@/db/schema";
import { hashPassword, readSession, verifyPassword } from "@/lib/auth";
import PhotoUpload from "./photo-upload";

export const dynamic = "force-dynamic";

const meId = async () => readSession((await cookies()).get("member")?.value);
const clean = (f: FormData, k: string) => String(f.get(k) ?? "").trim() || null;

async function saveProfile(f: FormData) {
  "use server";
  const id = await meId();
  if (!id) redirect("/login");
  const nama = String(f.get("name") ?? "").trim().slice(0, 80);
  let photo: string | null | undefined; // undefined = foto tidak diubah
  const img = /^data:(image\/(?:jpeg|png|webp));base64,([A-Za-z0-9+/=]+)$/.exec(String(f.get("photoData") ?? ""));
  if (img && img[2].length < 400_000) {
    await db.insert(memberPhotos)
      .values({ memberId: id, data: img[2], mime: img[1] })
      .onConflictDoUpdate({ target: memberPhotos.memberId, set: { data: img[2], mime: img[1] } });
    photo = `/api/foto/${id}?v=${Date.now()}`;
  } else if (f.get("photoRemove") === "1") {
    await db.delete(memberPhotos).where(eq(memberPhotos.memberId, id));
    photo = null;
  }

  await db.update(members).set({
     ...(nama && { name: nama }),
    ...(photo !== undefined && { photo }),
    instagram: clean(f, "instagram"), birthDate: clean(f, "birthDate"),
    bio: clean(f, "bio"), address: clean(f, "address"),
  }).where(eq(members.id, id));
  revalidatePath("/");
  redirect("/profil?saved=1");
}

async function changePassword(f: FormData) {
  "use server";
  const id = await meId();
  if (!id) redirect("/login");
  const [m] = await db.select().from(members).where(eq(members.id, id));
  const baru = String(f.get("baru") ?? "");
  if (!m || !verifyPassword(String(f.get("lama") ?? ""), m.passwordHash) || baru.length < 6) redirect("/profil?pwerror=1");
  await db.update(members).set({ passwordHash: hashPassword(baru) }).where(eq(members.id, id));
  redirect("/profil?pwsaved=1");
}

async function logout() {
  "use server";
  (await cookies()).delete("member");
  redirect("/login");
}

const inp = "mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3 text-base text-slate-900";
const btn = "h-12 w-full rounded-xl bg-blue-600 text-base font-semibold text-white active:bg-blue-700";
const lbl = "block text-sm font-medium text-slate-600";

export default async function Profil({ searchParams }: { searchParams: Promise<{ saved?: string; pwsaved?: string; pwerror?: string }> }) {
  const id = await meId();
  if (!id) redirect("/login");
  const [m] = await db.select().from(members).where(eq(members.id, id));
  if (!m) redirect("/login");
  const sp = await searchParams;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex max-w-xl items-center justify-between px-4 py-3">
          <b>Profil SI-2A</b>
          <div className="flex items-center gap-3 text-sm">
            <a href="/#anggota" className="text-slate-500">Lihat website</a>
            <form action={logout}><button className="rounded-lg border border-slate-300 px-3 py-1.5">Keluar</button></form>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-xl space-y-4 px-4 py-5 pb-24">
        <div className="rounded-2xl bg-blue-600 p-4 text-white">
          <div className="text-xl font-bold">{m.name}</div>
          <div className="text-sm opacity-80">NIM {m.nim}{m.role ? ` · ${m.role}` : ""}</div>
        </div>

        {sp.saved && <p className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">Biodata berhasil disimpan.</p>}

        <form action={saveProfile} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="font-semibold">Biodata</h2>
                   <PhotoUpload current={m.photo} initial={m.name.trim().charAt(0).toUpperCase()} />
                             <label className={lbl}>Nama lengkap
            <input name="name" defaultValue={m.name} required maxLength={80} className={`${inp} h-12`} />
          </label>
          <label className={lbl}>Tanggal lahir
            <input name="birthDate" type="date" defaultValue={m.birthDate ?? ""} className={`${inp} h-12`} />
          </label>
          <label className={lbl}>Instagram (tanpa @)
            <input name="instagram" defaultValue={m.instagram ?? ""} className={`${inp} h-12`} />
          </label>
          <label className={lbl}>Deskripsi singkat
            <textarea name="bio" rows={3} defaultValue={m.bio ?? ""} className={`${inp} py-2`} />
          </label>
          <label className={lbl}>Alamat
            <textarea name="address" rows={3} defaultValue={m.address ?? ""} className={`${inp} py-2`} />
          </label>
          <p className="text-xs text-slate-500">Data ini tampil di profil kamu di website kelas. Kosongkan kolom yang tidak ingin ditampilkan.</p>
          <button className={btn}>Simpan biodata</button>
        </form>

        <form action={changePassword} className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
          <h2 className="font-semibold">Ganti password</h2>
          {sp.pwsaved && <p className="rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">Password berhasil diganti.</p>}
          {sp.pwerror && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">Password lama salah, atau password baru kurang dari 6 karakter.</p>}
          <label className={lbl}>Password lama
            <input name="lama" type="password" autoComplete="current-password" required className={`${inp} h-12`} />
          </label>
          <label className={lbl}>Password baru (minimal 6 karakter)
            <input name="baru" type="password" autoComplete="new-password" required minLength={6} className={`${inp} h-12`} />
          </label>
          <button className={btn}>Ganti password</button>
        </form>
      </main>
    </div>
  );
}