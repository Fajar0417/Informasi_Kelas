"use client";
import { useRef, useState } from "react";

export default function Modal({
  label, title, className, children,
}: {
  label: React.ReactNode;
  title: string;
  className?: string;
  children: React.ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [n, setN] = useState(0);

  return (
    <>
      <button
        type="button"
        className={className}
        onClick={() => {
          setN((v) => v + 1); // isi form dibuat ulang setiap dibuka, jadi selalu bersih dan terbaru
          ref.current?.showModal();
        }}
      >
        {label}
      </button>
      <dialog
        ref={ref}
        onClick={(e) => { if (e.target === ref.current) ref.current?.close(); }}
        onSubmit={() => setTimeout(() => ref.current?.close(), 0)}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white p-0 text-slate-900 shadow-xl backdrop:bg-slate-900/50"
      >
        <div className="flex items-center justify-between border-b border-slate-200 px-4 py-3">
          <h2 className="font-semibold">{title}</h2>
          <button type="button" onClick={() => ref.current?.close()} aria-label="Tutup" className="h-9 w-9 rounded-full text-2xl leading-none text-slate-500">×</button>
        </div>
        <div key={n} className="max-h-[75svh] overflow-y-auto">{children}</div>
      </dialog>
    </>
  );
}