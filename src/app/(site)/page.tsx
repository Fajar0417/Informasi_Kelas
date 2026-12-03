import { asc, desc } from "drizzle-orm";
import { db } from "@/db";
import {
  announcements,
  kas,
  members,
  schedule,
  tasks,
} from "@/db/schema";
import Particles from "../particles";
import MemberCard from "./member-card";
import MemberMarquee from "./member-marquee";
export const dynamic = "force-dynamic";
import SiteNav from "./site-nav";

const rp = (n: number) => n.toLocaleString("id-ID");
const hari = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat"];

export default async function Home() {
  const [news, mem, jd, tg, kl] = await Promise.all([
    db.select().from(announcements).orderBy(desc(announcements.createdAt)),
       db.select({
      id: members.id, name: members.name, nim: members.nim, role: members.role,
      photo: members.photo, instagram: members.instagram, bio: members.bio,
      address: members.address, birthDate: members.birthDate,
    }).from(members).orderBy(asc(members.name)),
    db.select().from(schedule),
    db.select().from(tasks),
    db.select().from(kas).orderBy(desc(kas.createdAt)),
  ]);

  const saldo = kl.reduce((a, k) => a + k.amount, 0);
  const pengurus = mem.filter((m) => m.role);
  const jadwal = [...jd].sort(
    (a, b) =>
      hari.indexOf(a.day) - hari.indexOf(b.day) ||
      a.time.localeCompare(b.time)
  );

  const stats = [
    { icon: "01", label: "Mahasiswa", value: mem.length, color: "cyan" },
    { icon: "02", label: "Pengumuman", value: news.length, color: "violet" },
    { icon: "03", label: "Jadwal Kuliah", value: jd.length, color: "blue" },
    { icon: "04", label: "Daftar Tugas", value: jd.length, color: "green" }


  ];

  return (
    <main className="site-shell">
      <Particles />

           <SiteNav />

      <div className="page-content">
        <section id="home" className="hero tech-grid">
          <div className="hero-copy">
            <div className="eyebrow">
              <span className="status-dot" />
              DIGITAL CLASSROOM · SYSTEM ONLINE
            </div>

            <p className="hero-kicker">
              UNIVERSITAS BINA SARANA INFORMATIKA
            </p>

            <h1>
              We are
              <br />
              <span className="gradient-text">SI-1B.</span>
            </h1>

            <p className="hero-description">
              Satu ruang digital untuk kolaborasi, informasi,
              jadwal perkuliahan, dan perjalanan kita menjadi
              talenta teknologi masa depan.
            </p>

            <div className="hero-actions">
              <a href="#jadwal" className="btn-primary">
                Jelajahi Kelas <span>↗</span>
              </a>
              <a href="#info" className="btn-secondary">
                Lihat Pengumuman
              </a>
            </div>

            <div className="hero-status">
              <span><i className="status-dot" /> Sistem kelas aktif</span>
              <span className="mono">SI1b://STUDENT_PORTAL</span>
            </div>
          </div>

          <div className="hero-visual" aria-hidden="true">
            <div className="orbit orbit-one" />
            <div className="orbit orbit-two" />
            <div className="orbit orbit-three" />

            <div className="core-glow">
              <div className="core-logo">SI<span>-</span>1B</div>
              <div className="core-caption">CONNECTED GENERATION</div>
            </div>

            <div className="float-code code-one">
              <span>01 / CODE</span>
              <b>{"{ creativity }"}</b>
            </div>
            <div className="float-code code-two">
              <span>02 / SYSTEM</span>
              <b>console.log("future")</b>
            </div>
            <div className="float-code code-three">
              <span>03 / STATUS</span>
              <b>● ALL SYSTEMS GO</b>
            </div>
          </div>

          <div className="hero-index">EST. 2026 — BUILT TO CONNECT</div>
        </section>

        <section className="stats-grid" aria-label="Statistik kelas">
          {stats.map((s, i) => (
            <article
              key={s.label}
              className={`stat-card stat-${s.color} reveal`}
              style={{ animationDelay: `${i * 100}ms` }}
            >
              <div className="stat-top">
                <span className="stat-index">{s.icon} / DATA</span>
                <span className="stat-arrow">↗</span>
              </div>
              <strong>{s.value.toString().padStart(2, "0")}</strong>
              <span>{s.label}</span>
              <div className="stat-line" />
            </article>
          ))}
        </section>

        <section id="info" className="content-section">
          <div className="section-heading">
            <div>
              <span className="section-code">01 / LATEST UPDATES</span>
              <h2>Informasi <span className="gradient-text">Kelas.</span></h2>
              <p>Semua kabar penting, langsung dalam satu tempat.</p>
            </div>
            <span className="section-count">{news.length} ITEMS</span>
          </div>

          {news.length ? (
            <div className="news-grid">
              {news.map((n, i) => (
                <article
                  key={n.id}
                  className={`glass-card news-card reveal${n.important ? " hot" : ""}`}
                  style={{ animationDelay: `${i * 90}ms` }}
                >
                  <div className="card-topline">
                    <span className="card-tag">
                      {n.important ? "◆ PRIORITAS" : "◈ PENGUMUMAN"}
                    </span>
                    <span className="card-number">
                      #{String(i + 1).padStart(2, "0")}
                    </span>
                  </div>
                  <h3>{n.title}</h3>
                  <p>{n.body}</p>
                  {n.important && (
                    <div className="important-label">
                      <span className="status-dot" /> Informasi penting
                    </div>
                  )}
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">Belum ada pengumuman baru.</div>
          )}
        </section>

        <section id="anggota" className="content-section">
          <div className="section-heading">
            <div>
              <span className="section-code">02 / OUR COMMUNITY</span>
              <h2>People of <span className="gradient-text">SI-1B.</span></h2>
              <p>Satu kelas, banyak ide, satu tujuan.</p>
            </div>
            <span className="section-count">{mem.length} MEMBERS</span>
          </div>

          {mem.length ? (
                       <MemberMarquee members={mem} />
          ) : (
            <div className="empty-state">Data anggota belum tersedia.</div>
          )}

          <p className="section-footnote">
            {mem.length} mahasiswa terdaftar · {pengurus.length} pengurus kelas
          </p>
        </section>

        <section id="jadwal" className="content-section">
          <div className="section-heading">
            <div>
              <span className="section-code">03 / ACADEMIC TIMELINE</span>
              <h2>Jadwal <span className="gradient-text">Kuliah.</span></h2>
              <p>Atur ritme, siapkan diri, dan jangan sampai terlambat.</p>
            </div>
            <span className="section-count">{jadwal.length} SESSIONS</span>
          </div>

          <div className="glass-card schedule-panel">
            <div className="table-toolbar">
              <div className="window-dots"><i /><i /><i /></div>
              <span>schedule_database.csv</span>
              <span className="live-label">LIVE DATA</span>
            </div>
            <div className="table-scroll">
              <table>
                <thead>
                  <tr>
                    <th>Hari</th>
                    <th>Waktu</th>
                    <th>Mata Kuliah</th>
                    <th>Dosen</th>
                    <th>Ruang</th>
                  </tr>
                </thead>
                <tbody>
                  {jadwal.map((j, i) => (
                    <tr key={j.id}>
                      <td><span className="day-pill">{j.day}</span></td>
                      <td className="mono">{j.time}</td>
                      <td className="course-name">{j.course}</td>
                      <td>{j.lecturer}</td>
                      <td><span className="room-pill">{j.room}</span></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {!jadwal.length && (
              <div className="empty-state">Belum ada jadwal kuliah.</div>
            )}
            <div className="table-footer">
              <span><i className="status-dot" /> Database terhubung</span>
              <span>END OF SCHEDULE</span>
            </div>
          </div>
        </section>

        <section id="tugas" className="content-section">
          <div className="section-heading">
            <div>
              <span className="section-code">04 / TASK MANAGEMENT</span>
              <h2>Mission <span className="gradient-text">Board.</span></h2>
              <p>Catat deadline, kerjakan tepat waktu, raih targetmu.</p>
            </div>
            <span className="section-count">{tg.length} MISSIONS</span>
          </div>

          {tg.length ? (
            <div className="tasks-list">
              {tg.map((t, i) => (
                <article
                  key={t.id}
                  className="glass-card task-card reveal"
                  style={{ animationDelay: `${i * 80}ms` }}
                >
                  <div className="task-icon">{"</>"}</div>
                  <div className="task-info">
                    <span className="section-code">
                      MISSION / {String(i + 1).padStart(2, "0")}
                    </span>
                    <h3>{t.title}</h3>
                    <p>{t.course}</p>
                  </div>
                  <div className="task-deadline">
                    <span>DEADLINE</span>
                    <b>{t.due}</b>
                  </div>
                  <span className="task-arrow">↗</span>
                </article>
              ))}
            </div>
          ) : (
            <div className="empty-state">Belum ada tugas yang tercatat.</div>
          )}
        </section>

        <section id="kas" className="content-section">
          <div className="section-heading">
            <div>
              <span className="section-code">05 / FINANCIAL TRACKER</span>
              <h2>Class <span className="gradient-text">Treasury.</span></h2>
              <p>Transparansi kas untuk kebersamaan kita.</p>
            </div>
            <span className="section-count">{kl.length} TRANSACTIONS</span>
          </div>

          <div className="treasury-layout">
            <div className="treasury-summary">
              <div className="treasury-orb" aria-hidden="true">Rp</div>
              <span className="section-code">TOTAL BALANCE / IDR</span>
              <strong>Rp {rp(saldo)}</strong>
              <p>Saldo berdasarkan seluruh transaksi yang tercatat.</p>
              <div className="treasury-status">
                <i className="status-dot" /> FINANCIAL DATA SYNCED
              </div>
            </div>

            <div className="glass-card transactions">
              <div className="transactions-heading">
                <h3>Riwayat transaksi</h3>
                <span>{kl.length} RECORDS</span>
              </div>
              {kl.length ? (
                kl.map((k, i) => (
                  <div key={k.id} className="transaction-row">
                    <div className="transaction-icon">
                      {k.amount > 0 ? "↓" : "↑"}
                    </div>
                    <div className="transaction-info">
                      <b>{k.note}</b>
                      <span>TRANSACTION / {String(i + 1).padStart(2, "0")}</span>
                    </div>
                    <strong className={k.amount > 0 ? "in" : "out"}>
                      {k.amount > 0 ? "+" : "−"}
                      Rp {rp(Math.abs(k.amount))}
                    </strong>
                  </div>
                ))
              ) : (
                <div className="empty-state">Belum ada transaksi kas.</div>
              )}
            </div>
          </div>
        </section>

        <footer className="site-footer">
          <a className="footer-brand" href="#home">SI-1B<span>://</span></a>
          <p>Designed for collaboration. Built for the future.</p>
          <a href="/admin" className="footer-admin">ADMIN ACCESS ↗</a>
          <span className="footer-copy">© 2026 SI-1B · DIGITAL CLASSROOM</span>
        </footer>
      </div>
    </main>
  );
}