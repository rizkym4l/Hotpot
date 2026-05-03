"use client";

import { useEffect, useRef } from "react";

class Ember {
  x = 0;
  y = 0;
  r = 0;
  vy = 0;
  vx = 0;
  life = 0;
  maxLife = 0;
  hue = 0;

  constructor(private width: number, private height: number) {
    this.reset(true);
  }

  reset(init: boolean) {
    this.x = Math.random() * this.width;
    this.y = init ? Math.random() * this.height : this.height + 10;
    this.r = Math.random() * 1.8 + 0.5;
    this.vy = -(Math.random() * 1.2 + 0.35);
    this.vx = (Math.random() - 0.5) * 0.6;
    this.life = 0;
    this.maxLife = Math.random() * 200 + 90;
    this.hue = Math.random() * 22;
  }

  resize(w: number, h: number) {
    this.width = w;
    this.height = h;
  }

  tick() {
    this.x += this.vx + Math.sin(this.life * 0.04) * 0.25;
    this.y += this.vy;
    this.life++;
    if (this.life > this.maxLife) this.reset(false);
  }

  draw(ctx: CanvasRenderingContext2D) {
    const p = this.life / this.maxLife;
    const a = p < 0.2 ? p / 0.2 : 1 - (p - 0.2) / 0.8;
    const s = this.r * (1 - p * 0.4);
    ctx.save();
    ctx.globalAlpha = a * 0.6;
    const g = ctx.createRadialGradient(this.x, this.y, 0, this.x, this.y, s * 2.4);
    g.addColorStop(0, `hsla(${this.hue + 10},100%,80%,1)`);
    g.addColorStop(0.5, `hsla(${this.hue},95%,55%,.8)`);
    g.addColorStop(1, `hsla(${this.hue},90%,35%,0)`);
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(this.x, this.y, s * 2.4, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

export function EmberCanvas({ count = 70 }: { count?: number }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = window.innerWidth;
    let h = window.innerHeight;
    const setSize = () => {
      w = window.innerWidth;
      h = window.innerHeight;
      canvas.width = w;
      canvas.height = h;
      embers.forEach((e) => e.resize(w, h));
    };

    const embers = Array.from({ length: count }, () => new Ember(w, h));
    setSize();
    window.addEventListener("resize", setSize);

    let raf = 0;
    const loop = () => {
      ctx.clearRect(0, 0, w, h);
      embers.forEach((e) => {
        e.tick();
        e.draw(ctx);
      });
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", setSize);
    };
  }, [count]);

  return (
    <canvas
      ref={ref}
      aria-hidden
      className="pointer-events-none absolute inset-0 z-[1] h-full w-full"
    />
  );
}
