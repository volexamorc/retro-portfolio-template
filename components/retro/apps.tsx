"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { site } from "@/config/site";
import { archive } from "@/content/archive";
import { projects } from "@/content/projects";

const pad = (n: number) => String(n).padStart(2, "0");

// works: the projects as files in a folder. One tap or click opens one.
export function WorksApp({ onOpen }: { onOpen: (n: number) => void }) {
  const [hover, setHover] = useState<number | null>(null);
  return (
    <>
      <div className="r98-addr">
        <span>Address</span>
        <div className="r98-sunken r98-field">C:\Works</div>
      </div>
      <ul className="r98-pane r98-sunken r98-grid">
        {projects.map((p, i) => (
          <li key={p.title}>
            <button
              type="button"
              className="r98-file"
              onClick={() => onOpen(i)}
              onPointerEnter={(e) => e.pointerType === "mouse" && setHover(i)}
              onPointerLeave={() => setHover(null)}
              aria-label={p.title}
            >
              <span className="r98-thumb">
                <Image src={p.image} alt="" fill sizes="132px" />
              </span>
              <span className="r98-fname">
                <b>{pad(i + 1)}</b> {p.title}
              </span>
            </button>
          </li>
        ))}
      </ul>
      <div className="r98-status">
        <div className="r98-sunken-thin r98-status-main">
          {hover !== null ? projects[hover].title : `${projects.length} object(s)`}
        </div>
      </div>
    </>
  );
}

// one project, like the popup of the modern layout
export function ProjectApp({ n, onGo }: { n: number; onGo: (n: number) => void }) {
  const p = projects[n];
  const scroll = useRef<HTMLDivElement>(null);
  useEffect(() => {
    scroll.current?.scrollTo(0, 0);
  }, [n]);
  const email = site.links.find((l) => l.label === "email")?.href ?? "";
  const walkthrough = `${email}?subject=${encodeURIComponent(`Walkthrough request: ${p.title}`)}`;
  return (
    <>
      <div ref={scroll} className="r98-pane r98-sunken r98-doc r98-text">
        <p className="r98-eyebrow">
          Project {pad(n + 1)} / {pad(projects.length)}
        </p>
        <h2 className="r98-h">{p.title}</h2>
        {p.tags && p.tags.length > 0 && (
          <p className="r98-chips">
            {p.tags.map((t) => (
              <span key={t} className="r98-raised r98-chip">
                {t}
              </span>
            ))}
          </p>
        )}
        <p className="r98-lead">{p.description}</p>
        <hr className="r98-rule" />
        {p.extendedDescription.split("\n\n").map((para, i) => (
          <p key={i}>{para}</p>
        ))}
        {p.githubUrl ? (
          <a
            className="r98-raised r98-btn r98-cta"
            href={p.githubUrl}
            target="_blank"
            rel="noopener noreferrer"
          >
            Open GitHub repository
          </a>
        ) : (
          <>
            <a className="r98-raised r98-btn r98-cta" href={walkthrough}>
              Request a walkthrough
            </a>
            <p className="r98-note">Private repository. Ask and I will walk you through it.</p>
          </>
        )}
        <div className="r98-shots">
          {p.galleryImages.map((src, i) => (
            <a
              key={src}
              href={src}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Open screenshot ${i + 1} full size`}
            >
              <Image src={src} alt="" width={1920} height={1080} sizes="(min-width: 768px) 600px, 96vw" />
            </a>
          ))}
        </div>
      </div>
      <div className="r98-footer">
        <button type="button" className="r98-raised r98-btn" disabled={n === 0} onClick={() => onGo(n - 1)}>
          &lt; Prev
        </button>
        <button
          type="button"
          className="r98-raised r98-btn"
          disabled={n === projects.length - 1}
          onClick={() => onGo(n + 1)}
        >
          Next &gt;
        </button>
      </div>
    </>
  );
}

// a picture on black, fitted to the window width
export function ImageApp({
  src,
  alt,
  w,
  h,
  priority,
}: {
  src: string;
  alt: string;
  w: number;
  h: number;
  priority?: boolean;
}) {
  return (
    <div className="r98-pane r98-sunken r98-viewer">
      <Image
        src={src}
        alt={alt}
        width={w}
        height={h}
        sizes="(min-width: 768px) 560px, 100vw"
        quality={85}
        priority={priority}
      />
    </div>
  );
}

// archive: the same text, in a plain text window
export function ArchiveApp() {
  return (
    <div className="r98-pane r98-sunken r98-doc r98-paper r98-text">
      {archive.map((b, i) => {
        if (b.type === "heading")
          return (
            <h2 key={i} className="r98-h">
              {b.text}
            </h2>
          );
        if (b.type === "image")
          return (
            <p key={i} className="r98-fig">
              <Image
                src={b.src}
                alt={b.alt}
                width={760}
                height={570}
                sizes="(min-width: 768px) 380px, 90vw"
              />
            </p>
          );
        return <p key={i}>{b.text}</p>;
      })}
    </div>
  );
}

// a small message box with buttons
export function DialogApp({
  icon,
  text,
  buttons,
}: {
  icon: string;
  text: string;
  buttons: { label: string; onClick: () => void; primary?: boolean }[];
}) {
  return (
    <div className="r98-dialog">
      <div className="r98-dialog-row">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={`/retro/icons/${icon}-32.png`} alt="" width={32} height={32} draggable={false} />
        <p>{text}</p>
      </div>
      <div className="r98-dialog-btns">
        {buttons.map((b) => (
          <button
            key={b.label}
            type="button"
            className={`r98-raised r98-btn${b.primary ? " is-primary" : ""}`}
            onClick={b.onClick}
            autoFocus={b.primary}
          >
            {b.label}
          </button>
        ))}
      </div>
    </div>
  );
}
