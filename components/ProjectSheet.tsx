"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import ImageViewer from "@/components/ImageViewer";
import TechIcon from "@/components/TechIcon";
import { techFor } from "@/config/tech";
import type { Project } from "@/content/types";
import { site } from "@/config/site";

type Props = {
  project: Project;
  index: number;
  total: number;
  open: boolean;
  // asks to close (the parent decides how, and also fixes the address)
  onRequestClose: () => void;
  // called when the closing animation is done
  onExited: () => void;
};

const pad = (n: number) => String(n).padStart(2, "0");

const EXIT_MS = 240; // keep the same as the sheet-down and sheet-fade-out animations in globals.css

// stops the page behind from scrolling, on computers only.
// On phones this makes Safari show and hide its toolbars while the popup slides up, so the dimmed area blocks scrolling instead.
function lockScroll() {
  if (!window.matchMedia("(hover: hover) and (pointer: fine)").matches) return;
  const scrollbar = window.innerWidth - document.documentElement.clientWidth;
  document.documentElement.style.overflow = "hidden";
  if (scrollbar > 0) document.body.style.paddingRight = `${scrollbar}px`;
}
function unlockScroll() {
  document.documentElement.style.overflow = "";
  document.body.style.paddingRight = "";
}

const isPhoneLayout = () => !window.matchMedia("(min-width: 768px)").matches;

// showModal() needs iOS 15.4 or newer. Older in-app browsers get a plain open dialog.
function openDialog(d: HTMLDialogElement) {
  if (d.open) return;
  if (typeof d.showModal === "function") d.showModal();
  else d.setAttribute("open", "");
}
function closeDialog(d: HTMLDialogElement) {
  if (!d.open) return;
  if (typeof d.close === "function") d.close();
  else d.removeAttribute("open");
}

function GalleryShot({
  src,
  alt,
  n,
  total,
  onOpen,
}: {
  src: string;
  alt: string;
  n: number;
  total: number;
  onOpen: () => void;
}) {
  const [loaded, setLoaded] = useState(false);
  return (
    <figure>
      <button type="button" className="shot" aria-label={`View screenshot ${n} full size`} onClick={onOpen}>
        <Image
          src={src}
          alt={alt}
          width={1920}
          height={1080}
          sizes="(min-width: 768px) 700px, 96vw"
          quality={90} // screenshots have small text, so keep the quality high
          data-loaded={loaded}
          onLoad={() => setLoaded(true)}
        />
      </button>
      <figcaption className="shot-cap">
        {pad(n)} / {pad(total)}
      </figcaption>
    </figure>
  );
}

// the project popup. It is a real <dialog>, so focus stays inside, Esc works and the page behind is blocked.
// Phone: a bottom sheet (drag the handle down, tap the X or outside, or use the back gesture). Computer: a centered panel.
export default function ProjectSheet({ project, index, total, open, onRequestClose, onExited }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const [galleryReady, setGalleryReady] = useState(false);
  const [viewer, setViewer] = useState<{ src: string; alt: string } | null>(null);

  // opening and closing are CSS animations (globals.css), switched by the data-closing attribute
  useEffect(() => {
    const d = dialogRef.current;
    if (!d) return;
    if (open) {
      openDialog(d);
      d.scrollTop = 0; // the container itself should never scroll
      lockScroll();
      // focus starts on the panel, so no outline flashes on the X
      panelRef.current?.focus({ preventScroll: true });
      return;
    }
    const t = setTimeout(() => {
      closeDialog(d);
      unlockScroll();
      onExited();
    }, EXIT_MS);
    return () => clearTimeout(t);
  }, [open, onExited]);

  useEffect(() => unlockScroll, []);

  // the popup shows the text first so it opens at once. The screenshots are added right after.
  useEffect(() => {
    const id = requestAnimationFrame(() => requestAnimationFrame(() => setGalleryReady(true)));
    return () => cancelAnimationFrame(id);
  }, []);

  // drag the handle down to close. The popup follows the finger. A fast flick or a long pull closes it,
  // anything else springs back.
  const drag = useRef<{
    id: number;
    y0: number;
    h: number;
    y: number;
    hist: { y: number; t: number }[];
  } | null>(null);

  const onPointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    const panel = panelRef.current;
    if (drag.current || !panel || !isPhoneLayout() || (e.target as HTMLElement).closest("button")) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      id: e.pointerId,
      y0: e.clientY,
      h: panel.offsetHeight,
      y: 0,
      hist: [{ y: e.clientY, t: performance.now() }],
    };
    panel.style.transition = "none";
  };
  const onPointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = drag.current;
    const panel = panelRef.current;
    if (!s || !panel || e.pointerId !== s.id) return;
    s.y = Math.max(0, e.clientY - s.y0); // it only moves down
    panel.style.transform = `translate3d(0, ${s.y}px, 0)`;
    if (scrimRef.current) scrimRef.current.style.opacity = String(1 - Math.min(1, s.y / s.h));
    const now = performance.now();
    s.hist.push({ y: e.clientY, t: now });
    while (s.hist.length > 2 && now - s.hist[0].t > 100) s.hist.shift();
  };
  const onPointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    const s = drag.current;
    const panel = panelRef.current;
    if (!s || !panel || e.pointerId !== s.id) return;
    drag.current = null;
    const now = performance.now();
    const recent = s.hist.filter((p) => now - p.t <= 100); // a finger that rested before lifting is not a flick
    const first = recent[0];
    const last = recent[recent.length - 1];
    const v = recent.length >= 2 && last.t > first.t ? (last.y - first.y) / (last.t - first.t) : 0; // px per ms
    if (s.y > s.h * 0.3 || (v > 0.5 && s.y > 16)) {
      onRequestClose(); // the closing animation continues from here
    } else {
      panel.style.transition = "transform 320ms var(--ease-drawer)";
      panel.style.transform = "translate3d(0, 0, 0)";
      if (scrimRef.current) {
        scrimRef.current.style.transition = "opacity 320ms ease-out";
        scrimRef.current.style.opacity = "1";
      }
      setTimeout(() => {
        if (panelRef.current) {
          panelRef.current.style.transition = "";
          panelRef.current.style.transform = "";
        }
        if (scrimRef.current) {
          scrimRef.current.style.transition = "";
          scrimRef.current.style.opacity = "";
        }
      }, 340);
    }
  };

  const gallery = project.galleryImages ?? [];
  const tags = project.tags ?? [];
  const logoTags = tags.filter((tag) => techFor(tag)); // tools that have a logo
  const plainTags = tags.filter((tag) => !techFor(tag)); // everything else stays as text
  const email = site.links.find((l) => l.label === "email")?.href ?? "";
  const walkthroughHref = `${email}?subject=${encodeURIComponent(`Walkthrough request: ${project.title}`)}`;

  return (
    <dialog
      ref={dialogRef}
      className="sheet"
      data-closing={!open}
      aria-label={project.title}
      onCancel={(e) => {
        e.preventDefault(); // Esc: close with the animation
        onRequestClose();
      }}
    >
      <div ref={scrimRef} className="sheet-scrim" onClick={onRequestClose} />
      <div ref={panelRef} className="sheet-panel" tabIndex={-1}>
        <div
          className="sheet-head"
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={onPointerUp}
        >
          <span className="sheet-grabber" aria-hidden />
          <span className="sheet-count">
            {pad(index + 1)} / {pad(total)}
          </span>
          <button type="button" className="sheet-close" aria-label="Close" onClick={onRequestClose}>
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
        </div>

        <div className="sheet-body">
          <div className="sheet-info">
            <p className="sheet-eyebrow">Project {pad(index + 1)}</p>
            <h2 className="sheet-title">{project.title}</h2>
            {logoTags.length > 0 && (
              <ul className="sheet-stack" aria-label="Built with">
                {logoTags.map((tag) => (
                  <li key={tag}>
                    <TechIcon tag={tag} size={44} />
                    <span>{tag}</span>
                  </li>
                ))}
              </ul>
            )}
            {plainTags.length > 0 && (
              <div className="sheet-tags card-meta" aria-label="Methods">
                {plainTags.map((tag) => (
                  <span key={tag} className="chip">
                    {tag}
                  </span>
                ))}
              </div>
            )}
            <p className="sheet-lead">{project.description}</p>
            <hr className="sheet-rule" />
            <div className="sheet-text">
              {project.extendedDescription.split("\n\n").map((paragraph, i) => (
                <p key={i}>{paragraph}</p>
              ))}
            </div>
            {project.githubUrl ? (
              <a className="sheet-cta" href={project.githubUrl} target="_blank" rel="noopener noreferrer">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden>
                  <path d="M12 2A10 10 0 0 0 2 12c0 4.42 2.87 8.17 6.84 9.5.5.08.66-.23.66-.5v-1.69c-2.77.6-3.36-1.34-3.36-1.34-.46-1.16-1.11-1.47-1.11-1.47-.9-.62.07-.6.07-.6 1 .07 1.53 1.03 1.53 1.03.9 1.52 2.34 1.07 2.91.83.1-.65.35-1.09.63-1.34-2.22-.25-4.55-1.11-4.55-4.94 0-1.1.39-1.99 1.03-2.69-.1-.25-.45-1.27.1-2.64 0 0 .84-.27 2.75 1.02.79-.22 1.65-.33 2.5-.33.85 0 1.71.11 2.5.33 1.91-1.29 2.75-1.02 2.75-1.02.55 1.37.2 2.39.1 2.64.64.7 1.03 1.59 1.03 2.69 0 3.84-2.34 4.68-4.57 4.93.36.31.68.92.68 1.85V21c0 .27.16.59.67.5C19.14 20.16 22 16.42 22 12A10 10 0 0 0 12 2z" />
                </svg>
                Open GitHub Repository
              </a>
            ) : (
              <>
                <a className="sheet-cta" href={walkthroughHref}>
                  <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden
                  >
                    <rect x="3" y="5" width="18" height="14" rx="2" />
                    <path d="M3 7l9 6 9-6" />
                  </svg>
                  Request a walkthrough
                </a>
                <p className="sheet-note">
                  <svg
                    width="12"
                    height="12"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.4"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden
                  >
                    <rect x="5" y="11" width="14" height="10" rx="2" />
                    <path d="M8 11V8a4 4 0 0 1 8 0v3" />
                  </svg>
                  Source code is in a private repository.
                </p>
              </>
            )}
          </div>

          <div className="sheet-gallery">
            {!galleryReady ? null : gallery.length > 0 ? (
              gallery.map((src, i) => (
                <GalleryShot
                  key={src}
                  src={src}
                  alt={`${project.title} screenshot ${i + 1}`}
                  n={i + 1}
                  total={gallery.length}
                  onOpen={() => setViewer({ src, alt: `${project.title} screenshot ${i + 1}` })}
                />
              ))
            ) : (
              <p className="sheet-empty">No preview screenshots added yet.</p>
            )}
          </div>
        </div>
      </div>

      {viewer && <ImageViewer src={viewer.src} alt={viewer.alt} onClose={() => setViewer(null)} />}
    </dialog>
  );
}
