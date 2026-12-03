"use client";
import { useEffect, useRef, useState } from "react";
import MemberCard, { type Member } from "./member-card";

type Item = { m: Member; i: number };

function Row({ items, speed, offset }: { items: Item[]; speed: number; offset: number }) {
  const ref = useRef<HTMLDivElement>(null);
  const paused = useRef(false);
  const moved = useRef(false);
  const [dup, setDup] = useState(false);

  // Gandakan kartu hanya kalau isi satu baris lebih lebar dari layar.
  useEffect(() => {
    const el = ref.current!;
    setDup(el.scrollWidth > el.clientWidth + 1);
  }, [items.length]);

  useEffect(() => {
    const el = ref.current!;
     const reduce = false;
    let raf = 0, last = performance.now(), pos = 0, timer = 0;
    let drag = false, lastX = 0, travel = 0;

    // Jarak satu putaran penuh = posisi kartu pertama salinan dikurangi kartu pertama asli.
    const period = () => {
      const c = el.querySelectorAll<HTMLElement>(":scope > .member-card");
      return c.length > items.length ? c[items.length].offsetLeft - c[0].offsetLeft : 0;
    };
    const pause = () => { paused.current = true; clearTimeout(timer); };
    const later = (ms: number) => { clearTimeout(timer); timer = window.setTimeout(() => { paused.current = false; }, ms); };

    if (dup) { el.scrollLeft = offset; pos = el.scrollLeft; }

    const tick = (now: number) => {
      const dt = Math.min(now - last, 64);
      last = now;
      const p = dup ? period() : 0;
      if (p > 0) {
        if (paused.current) {
          if (el.scrollLeft >= p) el.scrollLeft -= p;
          pos = el.scrollLeft;
        } else if (!reduce) {
          pos += (speed * dt) / 1000;
          if (pos >= p) pos -= p;
          el.scrollLeft = pos;
        }
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const onScroll = () => {
      const p = period();
      if (paused.current && p > 0 && el.scrollLeft <= 0) el.scrollLeft = p - 1; // geser ke kanan melewati awal
    };
    const down = (e: PointerEvent) => {
      if (e.pointerType !== "mouse" || e.button !== 0 || (e.target as HTMLElement).closest("dialog")) return;
      drag = true; lastX = e.clientX; travel = 0; moved.current = false; pause();
    };
    const move = (e: PointerEvent) => {
      if (!drag) return;
      const dx = e.clientX - lastX;
      lastX = e.clientX;
      travel += Math.abs(dx);
      if (travel > 5) moved.current = true;
      el.scrollLeft -= dx;
    };
    const up = () => {
      if (!drag) return;
      drag = false;
      setTimeout(() => { moved.current = false; }, 0);
      later(1500);
    };
    const enter = (e: PointerEvent) => { if (e.pointerType === "mouse") pause(); };
    const leave = (e: PointerEvent) => { if (e.pointerType === "mouse" && !drag) later(300); };
    const touchStart = () => pause();
    const touchEnd = () => later(2200);
    const wheel = () => { pause(); later(1500); };
    const focusIn = () => pause();
    const focusOut = () => later(800);

    el.addEventListener("scroll", onScroll);
    el.addEventListener("pointerdown", down);
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("touchstart", touchStart, { passive: true });
    el.addEventListener("touchend", touchEnd);
    el.addEventListener("touchcancel", touchEnd);
    el.addEventListener("wheel", wheel, { passive: true });
    el.addEventListener("focusin", focusIn);
    el.addEventListener("focusout", focusOut);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", up);

    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("touchstart", touchStart);
      el.removeEventListener("touchend", touchEnd);
      el.removeEventListener("touchcancel", touchEnd);
      el.removeEventListener("wheel", wheel);
      el.removeEventListener("focusin", focusIn);
      el.removeEventListener("focusout", focusOut);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", up);
    };
  }, [dup, speed, offset, items.length]);

  return (
    <div
      ref={ref}
      className="marquee-row"
      onClickCapture={(e) => { if (moved.current) { e.stopPropagation(); e.preventDefault(); } }}
    >
      {items.map(({ m, i }) => <MemberCard key={m.id} m={m} index={i} />)}
      {dup && items.map(({ m, i }) => <MemberCard key={`d${m.id}`} m={m} index={i} focusable={false} />)}
    </div>
  );
}

export default function MemberMarquee({ members }: { members: Member[] }) {
  const n = members.length;
  const rows = n <= 6 ? 1 : n <= 12 ? 2 : 3;
  const groups: Item[][] = Array.from({ length: rows }, () => []);
  members.forEach((m, i) => groups[i % rows].push({ m, i }));

  return (
    <div className="marquee">
      {groups.map((g, r) => (
        <Row key={r} items={g} speed={34 + r * 8} offset={r * 140} />
      ))}
    </div>
  );
}