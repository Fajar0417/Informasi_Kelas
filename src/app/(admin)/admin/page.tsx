import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { revalidatePath } from "next/cache";
import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { announcements, kas, members, schedule, tasks } from "@/db/schema";
import Modal from "./modal";
import { hashPassword } from "@/lib/auth";

export const dynamic = "force-dynamic";

type Row = Record<string, string | number | boolean | null>;
type Field = { name: string; label: string; type?: "textarea" | "number" | "checkbox" | "day" | "date" | "password"; optional?: boolean };
type Tab = { label: string; table: unknown; fields: Field[]; title: (r: Row) => string; sub: (r: Row) => string };

const hari = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat", "Sabtu"];
const rp = (n: number) => n.toLocaleString("id-ID");
const tgl = (d: unknown) => new Date(d as Date).toLocaleDateString("id-ID", { day: "numeric", month: "short", year: "numeric" });

const tabs: Record<string, Tab> = {
  pengumuman: {
    label: "Pengumuman", table: announcements,
    fields: [
      { name: "title", label: "Judul" },
      { name: "body", label: "Isi", type: "textarea" },
      { name: "important", label: "Tandai penting", type: "checkbox" },
    ],
    title: (r) => String(r.title), sub: (r) => String(r.body),
  },
  anggota: {
    label: "Anggota", table: members,
       fields: [
      { name: "name", label: "Nama" },
      { name: "nim", label: "NIM (dipakai untuk login)" },
      { name: "role", label: "Jabatan (kosongkan jika anggota biasa)", optional: true },
      { name: "birthDate", label: "Tanggal lahir", type: "date", optional: true },
      { name: "photo", label: "Link foto (contoh /foto/aisyah.jpg atau URL gambar)", optional: true },
      { name: "instagram", label: "Instagram (tanpa @)", optional: true },
      { name: "bio", label: "Deskripsi singkat", type: "textarea", optional: true },
      { name: "address", label: "Alamat", type: "textarea", optional: true },
      { name: "passwordHash", label: "Password login mahasiswa (isi untuk membuat atau reset)", type: "password", optional: true },
    ],
    title: (r) => String(r.name), sub: (r) => [r.nim, r.role].filter(Boolean).join(" · "),
  },
  jadwal: {
    label: "Jadwal", table: schedule,
    fields: [
      { name: "day", label: "Hari", type: "day" },
      { name: "time", label: "Jam (contoh 08:00–10:30)" },
      { name: "course", label: "Mata kuliah" },
      { name: "lecturer", label: "Dosen" },
      { name: "room", label: "Ruang" },
    ],
    title: (r) => String(r.course), sub: (r) => `${r.day}, ${r.time} · ${r.room} · ${r.lecturer}`,
  },
  tugas: {
    label: "Tugas", table: tasks,
    fields: [
      { name: "title", label: "Judul tugas" },
      { name: "course", label: "Mata kuliah" },
      { name: "due", label: "Deadline (contoh 12 Okt)" },
    ],
    title: (r) => String(r.title), sub: (r) => `${r.course} · ${r.due}`,
  },
  kas: {
    label: "Kas", table: kas,
    fields: [
      { name: "note", label: "Keterangan" },
      { name: "amount", label: "Nominal (minus untuk pengeluaran, contoh -45000)", type: "number" },
    ],
       title: (r) => String(r.note),
    sub: (r) => `${Number(r.amount) > 0 ? "+" : "−"} Rp ${rp(Math.abs(Number(r.amount)))} · ${tgl(r.createdAt)}`,
  },
};

// Semua tabel punya kolom id, jadi dianggap satu tipe agar kode CRUD cukup ditulis sekali.
const tbl = (t: Tab) => t.table as typeof members;
const isAdmin = async () => (await cookies()).get("admin")?.value === process.env.ADMIN_PASSWORD;

async function login(f: FormData) {
  "use server";
  const pw = String(f.get("pw"));
  if (pw && pw === process.env.ADMIN_PASSWORD) {
    (await cookies()).set("admin", pw, { httpOnly: true, sameSite: "strict", path: "/", secure: process.env.NODE_ENV === "production" });
  }
  redirect("/admin");
}

async function logout() {
  "use server";
  (await cookies()).delete("admin");
  redirect("/admin");
}

async function save(f: FormData) {
  "use server";
  if (!(await isAdmin())) return;
  const key = String(f.get("tab"));
  const t = tabs[key];
  if (!t) return;
  const data: Record<string, unknown> = {};
   for (const fl of t.fields) {
    const v = f.get(fl.name);
    if (fl.type === "password") {
      const pw = String(v ?? "").trim();
      if (pw) data[fl.name] = hashPassword(pw); // kosong = password lama tidak berubah
      continue;
    }
    if (fl.type === "checkbox") data[fl.name] = v === "on";
    else if (fl.type === "number") data[fl.name] = Number(v) || 0;
    else data[fl.name] = String(v ?? "").trim() || (fl.optional ? null : "");
  }
  const id = Number(f.get("id"));
  if (id) await db.update(tbl(t)).set(data as never).where(eq(tbl(t).id, id));
  else await db.insert(tbl(t)).values(data as never);
  revalidatePath("/");
  redirect(`/admin?tab=${key}`);
}

async function remove(f: FormData) {
  "use server";
  if (!(await isAdmin())) return;
  const key = String(f.get("tab"));
  const t = tabs[key];
  if (!t) return;
  await db.delete(tbl(t)).where(eq(tbl(t).id, Number(f.get("id"))));
  revalidatePath("/");
  redirect(`/admin?tab=${key}`);
}

const inp = "mt-1 block w-full rounded-xl border border-slate-300 bg-white px-3 text-base text-slate-900";
const btnMain = "h-12 w-full rounded-xl bg-blue-600 text-base font-semibold text-white active:bg-blue-700";

function Control({ f, row }: { f: Field; row?: Row }) {
  const val = String(row?.[f.name] ?? "");
    if (f.type === "password") return <input name={f.name} type="password" autoComplete="new-password" placeholder="Kosongkan jika tidak diubah" className={`${inp} h-12`} />;
  if (f.type === "textarea") return <textarea name={f.name} defaultValue={val} rows={3} required={!f.optional} className={`${inp} py-2`} />;
  if (f.type === "day") {
    return (
      <select name={f.name} defaultValue={val || "Senin"} className={`${inp} h-12`}>
        {hari.map((h) => <option key={h}>{h}</option>)}
      </select>
    );
  }
  return <input name={f.name} type={f.type === "number" ? "number" : f.type === "date" ? "date" : "text"} defaultValue={val} required={!f.optional} className={`${inp} h-12`} />;
}

function Form({ k, t, row }: { k: string; t: Tab; row?: Row }) {
  return (
    <form action={save} className="space-y-3 p-4">
      <input type="hidden" name="tab" value={k} />
      {row && <input type="hidden" name="id" value={String(row.id)} />}
      {t.fields.map((f) =>
        f.type === "checkbox" ? (
          <label key={f.name} className="flex items-center gap-3 py-1 text-base">
            <input type="checkbox" name={f.name} defaultChecked={Boolean(row?.[f.name])} className="h-5 w-5" /> {f.label}
          </label>
        ) : (
          <label key={f.name} className="block text-sm font-medium text-slate-600">
            {f.label}
            <Control f={f} row={row} />
          </label>
        )
      )}
      <button className={btnMain}>{row ? "Simpan perubahan" : "Simpan"}</button>
    </form>
  );
}

export default async function Admin({ searchParams }: { searchParams: Promise<{ tab?: string }> }) {
  if (!(await isAdmin())) {
    return (
      <main className="grid min-h-screen place-items-center bg-slate-50 p-4">
        <form action={login} className="w-full max-w-sm space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <h1 className="text-xl font-bold text-slate-900">Login admin</h1>
          <p className="text-sm text-slate-500">Masukkan password untuk mengelola website kelas.</p>
          <input name="pw" type="password" placeholder="Password" aria-label="Password" required className={`${inp} h-12`} />
          <button className={btnMain}>Masuk</button>
        </form>
      </main>
    );
  }

  const sp = await searchParams;
  const key = sp.tab && tabs[sp.tab] ? sp.tab : "pengumuman";
  const t = tabs[key];
  const rows = (await db.select().from(tbl(t)).orderBy(desc(tbl(t).id))) as unknown as Row[];
  const saldo = rows.reduce((a, r) => a + Number(r.amount ?? 0), 0);
  const masuk = rows.reduce((a, r) => a + Math.max(Number(r.amount ?? 0), 0), 0);
  const keluar = rows.reduce((a, r) => a + Math.abs(Math.min(Number(r.amount ?? 0), 0)), 0);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <header className="sticky top-0 z-10 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-2xl items-center justify-between px-4 py-3">
          <b>Admin SI-1B</b>
          <div className="flex items-center gap-3 text-sm">
            <a href="/" className="text-slate-500">Lihat website</a>
            <form action={logout}><button className="rounded-lg border border-slate-300 px-3 py-1.5">Keluar</button></form>
          </div>
        </div>
        <nav className="mx-auto flex max-w-2xl gap-2 overflow-x-auto px-4 pb-3">
          {Object.entries(tabs).map(([k, v]) => (
            <a
              key={k}
              href={`/admin?tab=${k}`}
              className={`whitespace-nowrap rounded-full px-4 py-2 text-sm font-medium ${k === key ? "bg-blue-600 text-white" : "bg-slate-100 text-slate-600"}`}
            >
              {v.label}
            </a>
          ))}
        </nav>
      </header>

      <main className="mx-auto max-w-2xl space-y-4 px-4 py-5 pb-24">
                {key === "kas" && (
          <div className="space-y-2">
            <div className="rounded-2xl bg-blue-600 p-4 text-white">
              <div className="text-sm opacity-80">Saldo kas</div>
              <div className="text-3xl font-bold">Rp {rp(saldo)}</div>
            </div>
            <div className="grid grid-cols-2 gap-2 text-sm">
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <div className="text-slate-500">Pemasukan</div>
                <div className="font-semibold text-emerald-600">Rp {rp(masuk)}</div>
              </div>
              <div className="rounded-xl border border-slate-200 bg-white p-3">
                <div className="text-slate-500">Pengeluaran</div>
                <div className="font-semibold text-red-600">Rp {rp(keluar)}</div>
              </div>
            </div>
          </div>
        )}

        <Modal label={`+ Tambah ${t.label.toLowerCase()}`} title={`Tambah ${t.label.toLowerCase()}`} className={btnMain}>
          <Form k={key} t={t} />
        </Modal>

        <p className="text-sm text-slate-500">{rows.length} data</p>
        <ul className="space-y-3">
          {rows.length === 0 && <li className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-slate-500">Belum ada data.</li>}
          {rows.map((r) => (
            <li key={String(r.id)} className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
              <div className="font-semibold">{t.title(r)}</div>
              <div className="mt-0.5 break-words text-sm text-slate-500">{t.sub(r)}</div>
              <div className="mt-3 flex items-center gap-2">
                <Modal label="Edit" title={`Edit ${t.label.toLowerCase()}`} className="rounded-lg bg-slate-100 px-4 py-2 text-sm font-medium">
                  <Form k={key} t={t} row={r} />
                </Modal>
                <Modal label="Hapus" title="Hapus data?" className="rounded-lg px-4 py-2 text-sm font-medium text-red-600">
                  <div className="space-y-3 p-4">
                    <p className="text-sm text-slate-600">
                      Hapus <b>{t.title(r)}</b>? Data yang dihapus tidak bisa dikembalikan.
                    </p>
                    <form action={remove}>
                      <input type="hidden" name="tab" value={key} />
                      <input type="hidden" name="id" value={String(r.id)} />
                      <button className="h-12 w-full rounded-xl bg-red-600 text-base font-semibold text-white active:bg-red-700">Ya, hapus</button>
                    </form>
                    <form method="dialog">
                      <button className="h-12 w-full rounded-xl bg-slate-100 text-base font-medium">Batal</button>
                    </form>
                  </div>
                </Modal>
              </div>
            </li>
          ))}
        </ul>
      </main>
    </div>
  );
}