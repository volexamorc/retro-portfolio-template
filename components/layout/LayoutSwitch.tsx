"use client";

import { useEffect, useRef } from "react";
import { switchLayout } from "@/lib/layout";
import "./layout-switch.css";

const W = 110; // same size as the other home icons
const H = 100;
const POS_KEY = "vx-switch-pos2";

// same spread as the home icons
const dampen = (p: number) => 0.5 + (p - 0.5) * 0.55;

// the "?" icon on the home screen. It opens the retro layout.
// Drag it anywhere, tap to switch. Keyboard: Enter or Space switches, arrow keys move it.
export default function LayoutSwitch() {
  const ref = useRef<HTMLButtonElement>(null);
  const drag = useRef<{ id: number; sx: number; sy: number; ox: number; oy: number; moved: boolean } | null>(
    null,
  );
  const swallow = useRef(false);

  const place = (x: number, y: number, save = false) => {
    const el = ref.current;
    if (!el) return;
    const cx = Math.min(Math.max(0, x), Math.max(0, window.innerWidth - W));
    const cy = Math.min(Math.max(0, y), Math.max(0, window.innerHeight - H));
    el.style.transform = `translate3d(${cx}px, ${cy}px, 0)`;
    el.dataset.x = String(cx);
    el.dataset.y = String(cy);
    if (save) {
      try {
        localStorage.setItem(
          POS_KEY,
          JSON.stringify({ fx: cx / window.innerWidth, fy: cy / window.innerHeight }),
        );
      } catch {}
    }
  };

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const apply = () => {
      let saved: { fx: number; fy: number } | null = null;
      try {
        saved = JSON.parse(localStorage.getItem(POS_KEY) || "null");
      } catch {}
      if (saved) place(saved.fx * window.innerWidth, saved.fy * window.innerHeight);
      else place(window.innerWidth * dampen(0.85) - W / 2, window.innerHeight * dampen(0.85) - H / 2);
    };
    apply();
    el.dataset.ready = "true";
    window.addEventListener("resize", apply);
    return () => window.removeEventListener("resize", apply);
  }, []);

  const down = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (drag.current || (e.pointerType === "mouse" && e.button !== 0)) return;
    const el = e.currentTarget;
    try {
      el.setPointerCapture(e.pointerId);
    } catch {}
    drag.current = {
      id: e.pointerId,
      sx: e.clientX,
      sy: e.clientY,
      ox: Number(el.dataset.x || 0),
      oy: Number(el.dataset.y || 0),
      moved: false,
    };
    el.dataset.selected = "true";
  };
  const move = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const dx = e.clientX - d.sx;
    const dy = e.clientY - d.sy;
    if (!d.moved && Math.hypot(dx, dy) < 6) return;
    d.moved = true;
    place(d.ox + dx, d.oy + dy);
  };
  const up = (e: React.PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    const el = e.currentTarget;
    delete el.dataset.selected;
    if (d.moved) {
      // a drag is not a tap: ignore the click that follows it
      swallow.current = true;
      window.setTimeout(() => (swallow.current = false), 80);
      if (e.type === "pointerup") place(Number(el.dataset.x), Number(el.dataset.y), true);
    }
  };
  const key = (e: React.KeyboardEvent<HTMLButtonElement>) => {
    const step = e.shiftKey ? 64 : 16;
    const x = Number(e.currentTarget.dataset.x || 0);
    const y = Number(e.currentTarget.dataset.y || 0);
    const moves: Record<string, [number, number]> = {
      ArrowLeft: [-step, 0],
      ArrowRight: [step, 0],
      ArrowUp: [0, -step],
      ArrowDown: [0, step],
    };
    if (moves[e.key]) {
      e.preventDefault();
      place(x + moves[e.key][0], y + moves[e.key][1], true);
    }
  };

  return (
    <button
      ref={ref}
      type="button"
      className="layout-switch"
      aria-label="Switch the whole site to the retro layout. Drag to move this icon."
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onKeyDown={key}
      onClick={() => !swallow.current && switchLayout("2")}
      onContextMenu={(e) => e.preventDefault()}
    >
      <span className="layout-switch-box">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/retro/icons/sheet-32.png" alt="" width={64} height={64} draggable={false} />
      </span>
    </button>
  );
}
