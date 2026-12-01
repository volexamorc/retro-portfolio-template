"use client";

import Image from "next/image";
import { useCallback, useRef, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import PhotoViewer from "./PhotoViewer";

const DRAG_THRESHOLD = 6; // pixels to move before a tap counts as a drag
const ICON_WIDTH = 110;
const ICON_HEIGHT = 100;

// how far icons spread toward the screen edges (1 = all the way). Lower pulls them to the center.
const SPREAD_FACTOR = 0.55;
const dampen = (percent: number) => 0.5 + (percent - 0.5) * SPREAD_FACTOR;

type Props = {
  id: string;
  label: string;
  href: string;
  color: "yellow" | "blue" | "gray" | "black";
  // position from 0 to 1 inside the icon area
  defaultXPercent: number;
  defaultYPercent: number;
  thumbnailSrc?: string;
  mode?: "route" | "image";
  canvasWidth: number;
  canvasHeight: number;
};

// what config/desktop-icons.ts gives (the page adds the area size)
export type DesktopIconConfig = Omit<Props, "canvasWidth" | "canvasHeight">;

// Folder pictures: the small originals enlarged 8x so they stay sharp.
// They are CSS backgrounds, not <img>, so long-press does not offer "Save image" on phones.
const FOLDER_IMAGES: Record<Props["color"], string> = {
  yellow: "/home/folder-yellow.png",
  blue: "/home/folder-gray.png",
  gray: "/home/file-open.png",
  black: "/home/folder-black.png",
};

function FolderImage({ color }: { color: Props["color"] }) {
  return (
    <div
      style={{
        width: 80,
        height: 64,
        backgroundImage: `url(${FOLDER_IMAGES[color]})`,
        backgroundSize: "contain",
        backgroundRepeat: "no-repeat",
        backgroundPosition: "center",
        WebkitTouchCallout: "none", // blocks iOS Safari's long-press menu
        WebkitUserSelect: "none",
        userSelect: "none",
      }}
      onContextMenu={(e) => e.preventDefault()} // blocks desktop right-click save
      draggable={false}
    />
  );
}

export default function DesktopIcon({
  label,
  href,
  color,
  defaultXPercent,
  defaultYPercent,
  thumbnailSrc,
  mode = "route",
  canvasWidth,
  canvasHeight,
}: Props) {
  const router = useRouter();
  const [pos, setPos] = useState<{ x: number; y: number } | null>(null);
  const [selected, setSelected] = useState(false);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const dragInfo = useRef({ startX: 0, startY: 0, moved: false, dragging: false });

  // icons can be dragged anywhere on the screen, not only inside the icon area
  const clamp = (p: { x: number; y: number }) => {
    const offsetX = (window.innerWidth - canvasWidth) / 2;
    const offsetY = (window.innerHeight - canvasHeight) / 2;
    return {
      x: Math.min(Math.max(p.x, -offsetX), window.innerWidth - offsetX - ICON_WIDTH),
      y: Math.min(Math.max(p.y, -offsetY), window.innerHeight - offsetY - ICON_HEIGHT),
    };
  };

  const computeDefault = useCallback(() => {
    // start position, pulled toward the center (see SPREAD_FACTOR)
    const offsetX = (window.innerWidth - canvasWidth) / 2;
    const offsetY = (window.innerHeight - canvasHeight) / 2;
    return {
      x: window.innerWidth * dampen(defaultXPercent) - offsetX - ICON_WIDTH / 2,
      y: window.innerHeight * dampen(defaultYPercent) - offsetY - ICON_HEIGHT / 2,
    };
  }, [canvasWidth, canvasHeight, defaultXPercent, defaultYPercent]);

  // positions are not saved: every load starts with the default layout
  useEffect(() => {
    setPos(computeDefault());
  }, [computeDefault]);

  const savePos = (next: { x: number; y: number }) => {
    setPos(next); // only kept in memory
  };

  const handlePointerDown = (e: React.PointerEvent) => {
    (e.target as HTMLElement).setPointerCapture(e.pointerId);
    dragInfo.current = { startX: e.clientX, startY: e.clientY, moved: false, dragging: true };
    setSelected(true);
  };

  const handlePointerMove = (e: React.PointerEvent) => {
    if (!dragInfo.current.dragging || !pos) return;
    const dx = e.clientX - dragInfo.current.startX;
    const dy = e.clientY - dragInfo.current.startY;
    if (Math.abs(dx) > DRAG_THRESHOLD || Math.abs(dy) > DRAG_THRESHOLD) {
      dragInfo.current.moved = true;
      savePos(clamp({ x: pos.x + dx, y: pos.y + dy }));
      dragInfo.current.startX = e.clientX;
      dragInfo.current.startY = e.clientY;
    }
  };

  const handlePointerUp = () => {
    const wasDrag = dragInfo.current.moved;
    dragInfo.current.dragging = false;
    if (!wasDrag) {
      if (mode === "image") {
        setLightboxOpen(true);
      } else {
        router.push(href);
      }
    }
  };

  if (!pos) return null; // wait until the position is known, to avoid a flash at (0,0)

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onBlur={() => setSelected(false)}
      style={{
        position: "absolute",
        left: pos.x,
        top: pos.y,
        touchAction: "none",
        cursor: "pointer",
        userSelect: "none",
      }}
      className="flex flex-col items-center w-[110px]"
    >
      <div
        className={`p-1 rounded-sm ${selected ? "border border-dashed border-neutral-500" : "border border-transparent"}`}
      >
        {thumbnailSrc ? (
          // shown at 80px, so Next sends a small copy. It loads first because it is the biggest picture.
          <Image
            src={thumbnailSrc}
            alt={label || "photo"}
            width={80}
            height={80}
            priority
            className="w-20 h-20 object-cover shadow-md border border-neutral-200"
            style={{
              WebkitTouchCallout: "none",
              WebkitUserSelect: "none",
              userSelect: "none",
              objectPosition: "center",
            }}
            draggable={false}
            onContextMenu={(e) => e.preventDefault()}
          />
        ) : (
          <FolderImage color={color} />
        )}
      </div>
      {label && (
        <span
          className="mt-1 text-sm font-bold text-neutral-800 px-1 text-center leading-tight"
          style={{ fontFamily: "var(--font-geist-sans), sans-serif", letterSpacing: "0.06em" }}
        >
          {label}
        </span>
      )}

      {lightboxOpen && thumbnailSrc && (
        <PhotoViewer src={thumbnailSrc} alt={label || "photo"} onClose={() => setLightboxOpen(false)} />
      )}
    </div>
  );
}
