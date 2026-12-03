import "../globals.css";
import Particles from "../particles";

export default function SiteLayout({ children }: { children: React.ReactNode }) {
  return (
    <>
      <div className="nebula" aria-hidden="true" />
      <Particles />
      {children}
    </>
  );
}