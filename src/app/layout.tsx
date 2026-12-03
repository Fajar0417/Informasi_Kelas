import "./globals.css";
import type { Metadata } from "next";
import Particles from "./particles";

export const metadata: Metadata = {
  title: "SI-1B · Sistem Informasi BSI",
  description: "Website kelas SI-1B: jadwal, tugas, kas, dan pengumuman.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="id">
      <body>
        
        <Particles />
        {children}
      </body>
    </html>
  );
}