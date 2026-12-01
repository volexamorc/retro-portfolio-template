"use client";

import { Fragment } from "react";
import DesktopIcon from "@/components/DesktopIcon";
import { desktopIcons } from "@/config/desktop-icons";
import { site } from "@/config/site";
import { useCanvasSize } from "@/hooks/useCanvasSize";

export default function Home() {
  const canvas = useCanvasSize();

  return (
    <div className="relative min-h-screen bg-white text-neutral-800 overflow-hidden">
      {/* name and role */}
      <div
        className="px-6 py-4 text-sm text-neutral-600"
        style={{ fontFamily: "var(--font-geist-sans), sans-serif", letterSpacing: "0.06em" }}
      >
        <span className="font-bold text-neutral-900">{site.name}</span>
        <span className="mx-1.5">—</span>
        <span>{site.role}</span>
      </div>

      {/* area where the folders sit */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="relative pointer-events-auto" style={{ width: canvas.width, height: canvas.height }}>
          {desktopIcons.map((icon) => (
            <DesktopIcon key={icon.id} {...icon} canvasWidth={canvas.width} canvasHeight={canvas.height} />
          ))}
        </div>
      </div>

      {/* links at the bottom */}
      <div
        className="absolute left-0 right-0 flex items-center justify-center gap-2.5 text-sm text-neutral-600 flex-wrap px-4"
        style={{
          fontFamily: "var(--font-geist-sans), sans-serif",
          letterSpacing: "0.06em",
          bottom: "calc(env(safe-area-inset-bottom, 0px) + 2.5rem)",
        }}
      >
        {site.links.map((link, i) => (
          <Fragment key={link.label}>
            {i > 0 && <span>/</span>}
            <a
              href={link.href}
              {...(link.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              // extra padding makes a bigger tap area without moving anything
              className="-mx-1 -my-3 inline-block px-1 py-3 transition-colors hover:text-neutral-900"
            >
              {link.label}
            </a>
          </Fragment>
        ))}
      </div>
    </div>
  );
}
