"use client";
import { useRef, useState } from "react";

export type Member = {
  id: number;
  name: string;
  nim: string;
  role: string | null;
  photo: string | null;
  instagram: string | null;
  bio: string | null;
  address: string | null;
};

const bulan = ["Januari","Februari","Maret","April","Mei","Juni","Juli","Agustus","September","Oktober","November","Desember"];
const tglLahir = (s: string | null) => {
  const [y, m, d] = (s ?? "").split("-");
  return y && m && d ? `${Number(d)} ${bulan[Number(m) - 1]} ${y}` : "";
};
export default function MemberCard({ m, index, focusable = true }: { m: Member; index: number; focusable?: boolean }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [imgOk, setImgOk] = useState(true);

  const initial = m.name.trim().charAt(0).toUpperCase();
  const ig = (m.instagram ?? "")
    .trim()
    .replace(/^https?:\/\/(www\.)?instagram\.com\//i, "")
    .replace(/^@/, "")
    .replace(/\/.*$/, "");
  const hasPhoto = Boolean(m.photo) && imgOk;
  const photo = hasPhoto ? (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={m.photo!} alt={`Foto ${m.name}`} onError={() => setImgOk(false)} />
  ) : (
    initial
  );

  const open = () => { if (!ref.current?.open) ref.current?.showModal(); };

  return (
    <>
      <article
        className="glass-card member-card reveal"
        style={{ animationDelay: `${(index % 8) * 65}ms` }}
        role="button"
               tabIndex={focusable ? 0 : -1}
        aria-label={`Lihat profil ${m.name}`}
        onClick={open}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); }
        }}
      >
        <div className="member-top">
          <div className="member-avatar">{photo}</div>
          {m.role ? (
            <span className="role">{m.role}</span>
          ) : (
            <span className="member-index">ID / {String(index + 1).padStart(2, "0")}</span>
          )}
        </div>
        <h3>{m.name}</h3>
        <p className="member-nim">{m.nim}</p>
        <div className="member-bottom">
          <span>LIHAT PROFIL</span>
          <span>↗</span>
        </div>
      </article>

      <dialog
        ref={ref}
        className="profile-dialog"
        onClick={(e) => { if (e.target === ref.current) ref.current?.close(); }}
      >
        <div className="profile-card">
          <button type="button" className="profile-close" onClick={() => ref.current?.close()} aria-label="Tutup">×</button>
          <div className="profile-photo">{photo}</div>
          {m.role && <span className="role">{m.role}</span>}
          <h3>{m.name}</h3>
          <p className="member-nim">{m.nim}</p>
          <p className="profile-bio">{m.bio || "Belum ada deskripsi."}</p>
          <dl className="profile-info">
                        {m.birthDate && (
              <div>
                <dt>Tanggal lahir</dt>
                <dd>{tglLahir(m.birthDate)}</dd>
              </div>
            )}
            {ig && (
              <div>
                <dt>Instagram</dt>
                <dd>
                  <a href={`https://instagram.com/${ig}`} target="_blank" rel="noopener noreferrer">@{ig} ↗</a>
                </dd>
              </div>
            )}
            {m.address && (
              <div>
                <dt>Alamat</dt>
                <dd>{m.address}</dd>
              </div>
            )}
          </dl>
        </div>
      </dialog>
    </>
  );
}