"use client";
import { useEffect, useState } from "react";

const KELAS = "SI-1B";
const links = [
  { href: "#info", label: "Pengumuman" },
  { href: "#anggota", label: "Anggota" },
  { href: "#jadwal", label: "Jadwal" },
  { href: "#tugas", label: "Tugas" },
  { href: "#kas", label: "Kas Kelas" },
];

export default function SiteNav() {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState("");

  // Tandai menu sesuai bagian yang sedang terlihat.
  useEffect(() => {
    const ids = ["home", ...links.map((l) => l.href.slice(1))];
    const obs = new IntersectionObserver(
      (entries) => entries.forEach((e) => { if (e.isIntersecting) setActive(e.target.id); }),
      { rootMargin: "-40% 0px -55% 0px" }
    );
    ids.forEach((id) => { const el = document.getElementById(id); if (el) obs.observe(el); });
    return () => obs.disconnect();
  }, []);

  // Saat sidebar terbuka: kunci scroll, tutup dengan Esc, tutup otomatis kalau layar melebar.
  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    root.style.overflow = "hidden";
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(false); };
    const mq = matchMedia("(min-width: 861px)");
    const onMq = () => { if (mq.matches) setOpen(false); };
    addEventListener("keydown", onKey);
    mq.addEventListener("change", onMq);
    return () => {
      root.style.overflow = "";
      removeEventListener("keydown", onKey);
      mq.removeEventListener("change", onMq);
    };
  }, [open]);

  const close = () => setOpen(false);

  return (
    <>
      <header className="sn">
        <div className="sn-bar">
          <a className="sn-brand" href="#home" onClick={close}>
            <span className="sn-icon">{"</>"}</span>
            <span><b>{KELAS}</b><small>CLASS SYSTEM</small></span>
          </a>

          <nav className="sn-links" aria-label="Menu utama">
            {links.map((l) => (
              <a key={l.href} href={l.href} className={active === l.href.slice(1) ? "on" : ""}>{l.label}</a>
            ))}
          </nav>

          <div className="sn-actions">
            <a href="/login" className="sn-login">Login Mahasiswa</a>
            <a href="/admin" className="sn-admin"><span className="sn-dot" /> Admin <span>↗</span></a>
          </div>

          <button
            type="button"
            className="sn-burger"
            aria-label={open ? "Tutup menu" : "Buka menu"}
            aria-expanded={open}
            aria-controls="sn-drawer"
            onClick={() => setOpen((o) => !o)}
          >
            <i /><i /><i />
          </button>
        </div>
      </header>

      <div className={`sn-overlay${open ? " show" : ""}`} onClick={close} />
      <aside id="sn-drawer" className={`sn-drawer${open ? " open" : ""}`} aria-label="Menu">
        <div className="sn-drawer-head">
          <a className="sn-brand" href="#home" onClick={close}>
            <span className="sn-icon">{"</>"}</span>
            <span><b>{KELAS}</b><small>CLASS SYSTEM</small></span>
          </a>
          <button type="button" className="sn-close" onClick={close} aria-label="Tutup menu">×</button>
        </div>

        <nav aria-label="Menu samping">
          {links.map((l) => (
            <a key={l.href} href={l.href} onClick={close} className={active === l.href.slice(1) ? "on" : ""}>
              {l.label} <span>→</span>
            </a>
          ))}
        </nav>

        <div className="sn-drawer-foot">
          <a href="/login" className="sn-login">Login Mahasiswa</a>
          <a href="/admin" className="sn-admin"><span className="sn-dot" /> Admin <span>↗</span></a>
        </div>
      </aside>
    </>
  );
}