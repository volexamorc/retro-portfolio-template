"use client";

import { useEffect, useRef, useState } from "react";

type Props = { src: string; alt: string; onClose: () => void };

// full-size screenshot. Tap to zoom. Esc or the X closes it.
export default function ImageViewer({ src, alt, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const [zoom, setZoom] = useState(false);

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) {
      if (typeof d.showModal === "function") d.showModal();
      else d.setAttribute("open", "");
    }
  }, []);

  return (
    <dialog
      ref={ref}
      className="viewer"
      data-zoom={zoom}
      aria-label={alt}
      // stops the event from also closing the popup behind
      onCancel={(e) => e.stopPropagation()}
      onClose={(e) => {
        e.stopPropagation();
        onClose();
      }}
    >
      <span className="viewer-hint">{zoom ? "tap to fit" : "tap to zoom"}</span>
      <button
        type="button"
        className="viewer-close"
        aria-label="Close full size"
        onClick={() => ref.current?.close()}
      >
        <span>
          <svg
            width="14"
            height="14"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.6"
            strokeLinecap="round"
          >
            <path d="M6 18L18 6M6 6l12 12" />
          </svg>
        </span>
      </button>
      <div className="viewer-scroll">
        {/* plain img so the original file is shown, not a resized copy */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={alt} draggable={false} onClick={() => setZoom((z) => !z)} />
      </div>
    </dialog>
  );
}
