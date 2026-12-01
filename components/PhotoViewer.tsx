"use client";

import { useEffect, useRef } from "react";

type Props = { src: string; alt: string; onClose: () => void };

// the home photo, full screen. The back button, Esc, or a tap outside the photo closes it.
export default function PhotoViewer({ src, alt, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const openedAt = useRef(0);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    openedAt.current = Date.now();
    if (!d.open) {
      if (typeof d.showModal === "function") d.showModal();
      else d.setAttribute("open", "");
    }
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  // on phones the tap that opens this also sends a click here, so ignore clicks for a moment
  const close = () => {
    if (Date.now() - openedAt.current < 400) return;
    ref.current?.close();
  };

  return (
    <dialog
      ref={ref}
      aria-label={alt}
      className="fixed inset-0 m-0 h-dvh max-h-none w-screen max-w-none border-0 bg-black p-0 text-neutral-200 backdrop:bg-black"
      // stops the events from reaching the icon behind
      onPointerDown={(e) => e.stopPropagation()}
      onPointerUp={(e) => e.stopPropagation()}
      onPointerMove={(e) => e.stopPropagation()}
      onCancel={(e) => e.stopPropagation()}
      onClose={(e) => {
        e.stopPropagation();
        onClose();
      }}
    >
      {/* focus starts here, so no outline shows on the back button */}
      <div className="flex h-full flex-col outline-none" tabIndex={-1} autoFocus>
        <div className="border-b border-neutral-800 bg-black/90 px-6 py-4">
          <button
            type="button"
            onClick={() => ref.current?.close()}
            aria-label="Back"
            // extra padding makes a bigger tap area
            className="-my-3 inline-flex items-center gap-2 py-3 pr-4 text-sm text-neutral-400 transition-colors hover:text-white active:opacity-60"
          >
            <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.5">
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            back
          </button>
        </div>
        <div
          className="flex min-h-0 flex-1 items-center justify-center p-4 sm:p-8"
          onClick={(e) => {
            if (e.target === e.currentTarget) close();
          }}
        >
          {/* plain img so the whole original photo is shown */}
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={src}
            alt={alt}
            draggable={false}
            className="max-h-full max-w-full rounded-sm object-contain shadow-2xl"
          />
        </div>
      </div>
    </dialog>
  );
}
