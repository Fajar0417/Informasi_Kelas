import { db } from "./index";
import { announcements, kas, members, schedule, tasks } from "./schema";

async function main() {
  await db.insert(announcements).values([
    { title: "Kuis Basis Data Kamis depan", body: "Materi: normalisasi dan ERD. Bawa laptop.", important: true },
    { title: "Iuran kas Oktober", body: "Transfer ke bendahara sebelum tanggal 15." },
  ]);
  await db.insert(members).values([
    { name: "Bagas Pratama", nim: "2024002", role: "Ketua kelas" },
    { name: "Citra Lestari", nim: "2024003", role: "Wakil ketua" },
    { name: "Gita Ramadhani", nim: "2024007", role: "Sekretaris" },
    { name: "Intan Permata", nim: "2024009", role: "Bendahara" },
    { name: "Aisyah Putri", nim: "2024001" },
    { name: "Dimas Saputra", nim: "2024004" },
  ]);
  await db.insert(schedule).values([
    { day: "Senin", time: "08:00–10:30", course: "Basis Data", lecturer: "Dr. Rina Sari, M.Kom.", room: "R.301" },
    { day: "Selasa", time: "08:00–10:30", course: "Pemrograman Web", lecturer: "Budi Hartono, M.T.I.", room: "Lab 2" },
    { day: "Rabu", time: "09:00–11:30", course: "Analisis dan Perancangan SI", lecturer: "Sinta Maharani, M.Kom.", room: "R.302" },
  ]);
  await db.insert(tasks).values([
    { title: "Proyek website toko online", course: "Pemrograman Web", due: "12 Okt" },
    { title: "Laporan ERD studi kasus", course: "Basis Data", due: "15 Okt" },
  ]);
  await db.insert(kas).values([
    { note: "Saldo awal semester", amount: 300000 },
    { note: "Fotokopi materi", amount: -45000 },
  ]);
  console.log("Seed selesai");
}
main();
