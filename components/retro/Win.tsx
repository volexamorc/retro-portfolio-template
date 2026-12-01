"use client";

import { useRef } from "react";

export type Kind = "works" | "project" | "about" | "photo" | "archive" | "bin" | "shutdown";

export type WinState = {
  kind: Kind;
  // which project is shown (project window only)
  n: number;
  z: number;
  min: boolean;
  max: boolean;
  x: number;
  y: number;
  w: number;
  h: number;
};

type Props = {
  win: WinState;
  title: string;
  icon: string;
  active: boolean;
  phone: boolean;
  hidden: boolean;
  onFocus: () => void;
  onClose: () => void;
  onMin: () => void;
  onMax: () => void;
  onMove: (x: number, y: number) => void;
  children: React.ReactNode;
};

// one window: title bar with buttons. Drag it by the title on a computer. Full screen on a phone.
export default function Win({
  win,
  title,
  icon,
  active,
  phone,
  hidden,
  onFocus,
  onClose,
  onMin,
  onMax,
  onMove,
  children,
}: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const drag = useRef<{
    id: number;
    sx: number;
    sy: number;
    ox: number;
    oy: number;
    x: number;
    y: number;
  } | null>(null);

  const down = (e: React.PointerEvent<HTMLDivElement>) => {
    if (phone || win.max || (e.pointerType === "mouse" && e.button !== 0)) return;
    if ((e.target as HTMLElement).closest("button")) return;
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {}
    drag.current = {
      id: e.pointerId,
      sx: e.clientX,
      sy: e.clientY,
      ox: win.x,
      oy: win.y,
      x: win.x,
      y: win.y,
    };
  };
  const move = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId || !ref.current) return;
    d.x = Math.min(Math.max(d.ox + e.clientX - d.sx, 80 - win.w), window.innerWidth - 80);
    d.y = Math.min(Math.max(d.oy + e.clientY - d.sy, 0), window.innerHeight - 90);
    ref.current.style.left = `${d.x}px`;
    ref.current.style.top = `${d.y}px`;
  };
  const up = (e: React.PointerEvent<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    drag.current = null;
    if (d.x !== win.x || d.y !== win.y) onMove(d.x, d.y);
  };

  const showMax = !phone && win.kind !== "bin" && win.kind !== "shutdown";
  const showMin = !phone;

  return (
    <div
      ref={ref}
      className={`r98-win${active ? " is-active" : ""}${win.max ? " is-max" : ""}`}
      style={{ left: win.x, top: win.y, width: win.w, height: win.h, zIndex: win.z }}
      hidden={hidden}
      role="dialog"
      aria-label={title}
      tabIndex={-1}
      data-kind={win.kind}
      onPointerDownCapture={onFocus}
    >
      <div
        className="r98-title"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onDoubleClick={showMax ? onMax : undefined}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/retro/icons/${icon}-16.png`} alt="" width={16} height={16} draggable={false} />
        <span className="r98-title-text">{title}</span>
        {showMin && (
          <button type="button" className="r98-raised r98-tbtn" aria-label="Minimize" onClick={onMin}>
            <svg width="8" height="8" viewBox="0 0 8 8" aria-hidden="true">
              <rect x="0" y="6" width="6" height="2" fill="#000" />
            </svg>
          </button>
        )}
        {showMax && (
          <button
            type="button"
            className="r98-raised r98-tbtn"
            aria-label={win.max ? "Restore" : "Maximize"}
            onClick={onMax}
          >
            <svg width="9" height="8" viewBox="0 0 9 8" aria-hidden="true">
              {win.max ? (
                <path d="M2.5 0.5h6v5h-2M0.5 2.5h6v5h-6z" fill="none" stroke="#000" />
              ) : (
                <path d="M0.5 0.5h8v7h-8z" fill="none" stroke="#000" strokeWidth="1" />
              )}
              {!win.max && <rect x="0" y="0" width="9" height="2" fill="#000" />}
            </svg>
          </button>
        )}
        <button type="button" className="r98-raised r98-tbtn r98-close" aria-label="Close" onClick={onClose}>
          <svg width="8" height="7" viewBox="0 0 8 7" aria-hidden="true">
            <path
              d="M0 0h2v1h1v1h2V1h1V0h2v1H7v1H6v1H5v1h1v1h1v1h1v1H6V6H5V5H3v1H2v1H0V6h1V5h1V4h1V3H2V2H1V1H0z"
              transform="scale(1 .875)"
              fill="#000"
            />
          </svg>
        </button>
      </div>
      <div className="r98-body">{children}</div>
    </div>
  );
}
