
"use client";

import { useEffect, useRef } from "react";

type Star = {
  x: number;
  y: number;
  z: number;
  t: number;
};

type Shoot = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
};

export default function Particles() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      return;
    }

    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");

    if (!canvas || !ctx) return;

    let w = 0;
    let h = 0;
    let raf = 0;
    let mx = 0;
    let my = 0;
    let lastShoot = 0;

    let stars: Star[] = [];
    let shoots: Shoot[] = [];

    const resize = () => {
      const d = Math.min(window.devicePixelRatio || 1, 2);

      w = window.innerWidth;
      h = window.innerHeight;

      canvas.width = Math.floor(w * d);
      canvas.height = Math.floor(h * d);
      ctx.setTransform(d, 0, 0, d, 0, 0);

      const count = Math.min(
        180,
        Math.max(35, Math.floor((w * h) / 6500))
      );

      stars = Array.from({ length: count }, () => ({
        x: Math.random() * w,
        y: Math.random() * h,
        z: Math.random() * 0.9 + 0.1,
        t: Math.random() * Math.PI * 2,
      }));
    };

    const draw = (time: number) => {
      ctx.clearRect(0, 0, w, h);

      for (const s of stars) {
        s.y -= s.z * 0.2;
        s.x += s.z * 0.06;

        if (s.y < 0) {
          s.y = h;
          s.x = Math.random() * w;
        }

        if (s.x > w) s.x = 0;

        ctx.globalAlpha =
          0.25 + 0.65 * Math.abs(Math.sin(time / 1000 + s.t));

        ctx.fillStyle = s.z > 0.7 ? "#67e8f9" : "#cbd5e1";

        ctx.beginPath();
        ctx.arc(
          s.x + mx * s.z * 18,
          s.y + my * s.z * 18,
          s.z * 1.4,
          0,
          Math.PI * 2
        );
        ctx.fill();
      }

      ctx.globalAlpha = 1;

      if (
        time - lastShoot > 1800 &&
        Math.random() < 0.025 &&
        shoots.length < 2
      ) {
        shoots.push({
          x: Math.random() * w,
          y: Math.random() * h * 0.5,
          vx: 5 + Math.random() * 3,
          vy: 2 + Math.random() * 2,
          life: 1,
        });

        lastShoot = time;
      }

      shoots = shoots.filter((s) => s.life > 0);

      for (const s of shoots) {
        s.x += s.vx;
        s.y += s.vy;
        s.life -= 0.025;

        const gradient = ctx.createLinearGradient(
          s.x,
          s.y,
          s.x - s.vx * 10,
          s.y - s.vy * 10
        );

        gradient.addColorStop(
          0,
          `rgba(103,232,249,${Math.max(0, s.life)})`
        );
        gradient.addColorStop(1, "rgba(103,232,249,0)");

        ctx.strokeStyle = gradient;
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.moveTo(s.x, s.y);
        ctx.lineTo(s.x - s.vx * 10, s.y - s.vy * 10);
        ctx.stroke();
      }

      raf = requestAnimationFrame(draw);
    };

    const move = (e: MouseEvent) => {
      mx = e.clientX / Math.max(w, 1) - 0.5;
      my = e.clientY / Math.max(h, 1) - 0.5;
    };

    resize();
    raf = requestAnimationFrame(draw);

    window.addEventListener("resize", resize);
    window.addEventListener("mousemove", move);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("mousemove", move);
    };
  }, []);

  return (
    <canvas
      ref={ref}
      className="particles"
      aria-hidden="true"
    />
  );
}