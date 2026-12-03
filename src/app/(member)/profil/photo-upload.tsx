"use client";
import { useState } from "react";

export default function PhotoUpload({ current, initial }: { current: string | null; initial: string }) {
  const [preview, setPreview] = useState<string | null>(current);
  const [data, setData] = useState("");
  const [removed, setRemoved] = useState(false);
  const [err, setErr] = useState("");

  async function pick(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setErr("");
    if (!file.type.startsWith("image/")) { setErr("File harus berupa gambar."); return; }
    try {
      const bmp = await createImageBitmap(file);
      const size = Math.min(bmp.width, bmp.height);
      const c = document.createElement("canvas");
      c.width = 400; c.height = 400;
      c.getContext("2d")!.drawImage(bmp, (bmp.width - size) / 2, (bmp.height - size) / 2, size, size, 0, 0, 400, 400);
      const url = c.toDataURL("image/jpeg", 0.82);
      setData(url); setPreview(url); setRemoved(false);
    } catch {
      setErr("Gambar tidak bisa dibaca. Coba file lain (JPG atau PNG).");
    }
  }

  const shown = preview && !removed;

  return (
    <div className="space-y-3">
      <div className="flex items-center gap-4">
        <div className="grid h-24 w-24 shrink-0 place-items-center overflow-hidden rounded-full bg-slate-200 text-3xl font-bold text-slate-500">
          {shown ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview!} alt="Foto profil" className="h-full w-full object-cover" />
          ) : initial}
        </div>
        <div className="space-y-2">
          <label className="inline-block cursor-pointer rounded-xl bg-slate-100 px-4 py-3 text-sm font-medium">
            Pilih foto
            <input type="file" accept="image/*" onChange={pick} className="sr-only" />
          </label>
          {shown && (
            <button type="button" onClick={() => { setRemoved(true); setData(""); }} className="block text-sm text-red-600">
              Hapus foto
            </button>
          )}
        </div>
      </div>
      <input type="hidden" name="photoData" value={data} />
      <input type="hidden" name="photoRemove" value={removed ? "1" : ""} />
      {err && <p className="text-sm text-red-600">{err}</p>}
      <p className="text-xs text-slate-500">Foto otomatis dipotong persegi dan diperkecil. Klik Simpan biodata untuk menyimpannya.</p>
    </div>
  );
}