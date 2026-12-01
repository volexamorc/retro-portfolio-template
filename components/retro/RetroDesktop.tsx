"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { site } from "@/config/site";
import { projects } from "@/content/projects";
import Win, { type Kind, type WinState } from "./Win";
import { ArchiveApp, DialogApp, ImageApp, ProjectApp, WorksApp } from "./apps";
import "./retro.css";

const ICON_W = 88;
const ICON_H = 104;
const POS_KEY = "vx-r98-icons";
const PHONE_QUERY = "(max-width: 767px), (max-height: 480px)";

const SIZE: Record<Kind, [number, number]> = {
  works: [780, 560],
  project: [680, 620],
  about: [560, 660],
  photo: [440, 500],
  archive: [640, 620],
  bin: [340, 170],
  shutdown: [380, 180],
};
const ICON16: Record<Kind, string> = {
  works: "works",
  project: "doc",
  about: "photo",
  photo: "photo",
  archive: "pad",
  bin: "bin",
  shutdown: "shutdown",
};

const titleOf = (w: WinState) =>
  ({
    works: "Works",
    project: projects[w.n]?.title ?? "Project",
    about: "Image Viewer",
    photo: "Image Viewer",
    archive: "archive.txt - WordPad",
    bin: "Recycle Bin",
    shutdown: "Shut Down",
  })[w.kind];

type IconDef = { id: string; label: string; aria?: string; icon: string; act: () => void };
type Pos = Record<string, { x: number; y: number }>;

const clamp = (v: number, lo: number, hi: number) => Math.min(Math.max(v, lo), Math.max(lo, hi));

// where each desktop icon sits: the saved spot or the default one
function iconPositions(vw: number, vh: number, tbh: number): Pos {
  let saved: Record<string, { fx: number; fy: number }> = {};
  try {
    saved = JSON.parse(localStorage.getItem(POS_KEY) || "{}");
  } catch {}
  const deskH = vh - tbh;
  const defaults: Pos = {
    about: { x: 8, y: 12 },
    works: { x: 8, y: 12 + 100 },
    archive: { x: 8, y: 12 + 200 },
    photo: { x: 8, y: 12 + 300 },
    layout: { x: vw - ICON_W - 8, y: 12 },
    bin: { x: vw - ICON_W - 8, y: deskH - ICON_H - 8 },
  };
  const out: Pos = {};
  for (const id of Object.keys(defaults)) {
    const s = saved[id];
    const p = s ? { x: s.fx * (vw - ICON_W), y: s.fy * (deskH - ICON_H) } : defaults[id];
    out[id] = { x: clamp(p.x, 0, vw - ICON_W), y: clamp(p.y, 0, deskH - ICON_H) };
  }
  return out;
}

const topVisible = (ws: WinState[]) => ws.filter((w) => !w.min).sort((a, b) => b.z - a.z)[0];

export default function RetroDesktop({ initialPath, onExit }: { initialPath: string; onExit: () => void }) {
  const [phone, setPhone] = useState(() => window.matchMedia(PHONE_QUERY).matches);
  const tb = phone ? 52 : 40;
  const tbh = tb; // CSS adds the phone safe-area padding on top
  const zRef = useRef(1);
  const pushed = useRef(0);

  const makeWin = useCallback((kind: Kind, n: number, count: number, isPhone: boolean): WinState => {
    const vw = window.innerWidth;
    const vh = window.innerHeight - (isPhone ? 52 : 40);
    const [dw, dh] = SIZE[kind];
    const w = Math.min(dw, vw - 16);
    const h = Math.min(dh, vh - 16);
    const k = count % 6;
    return {
      kind,
      n,
      z: ++zRef.current,
      min: false,
      max: false,
      w,
      h,
      x: clamp((vw - w) / 2 + (k - 2) * 28, 8, vw - w - 8),
      y: clamp(24 + k * 28, 8, vh - h - 8),
    };
  }, []);

  const [wins, setWins] = useState<WinState[]>(() => {
    const ws: WinState[] = [];
    const first: Kind | null =
      initialPath === "/works"
        ? "works"
        : initialPath === "/about"
          ? "about"
          : initialPath === "/archive"
            ? "archive"
            : null;
    const isPhone = window.matchMedia(PHONE_QUERY).matches;
    if (first) ws.push(makeWin(first, 0, 0, isPhone));
    const m = /^#project-(\d+)$/.exec(window.location.hash);
    if (first === "works" && m && Number(m[1]) >= 1 && Number(m[1]) <= projects.length)
      ws.push(makeWin("project", Number(m[1]) - 1, 1, isPhone));
    return ws;
  });
  const winsRef = useRef(wins);
  winsRef.current = wins;

  const [pos, setPos] = useState<Pos>(() =>
    iconPositions(window.innerWidth, window.innerHeight, phone ? 52 : 40),
  );
  const [sel, setSel] = useState("");
  const [menu, setMenu] = useState(false);
  const [contact, setContact] = useState(false);
  const [time, setTime] = useState("");
  const rootRef = useRef<HTMLDivElement>(null);

  // phone or computer, and keep the icons on screen when the window is resized or rotated
  useEffect(() => {
    const onResize = () => {
      const p = window.matchMedia(PHONE_QUERY).matches;
      setPhone(p);
      setPos(iconPositions(window.innerWidth, window.innerHeight, p ? 52 : 40));
    };
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);

  useEffect(() => {
    const fmt = () =>
      setTime(new Intl.DateTimeFormat(undefined, { hour: "numeric", minute: "2-digit" }).format(new Date()));
    fmt();
    const id = window.setInterval(fmt, 15000);
    return () => window.clearInterval(id);
  }, []);

  const open = useCallback(
    (kind: Kind, n = 0) => {
      const cur = winsRef.current;
      const ex = cur.find((w) => w.kind === kind);
      const z = ++zRef.current;
      if (ex)
        setWins((ws) =>
          ws.map((w) => (w.kind === kind ? { ...w, min: false, z, n: kind === "project" ? n : w.n } : w)),
        );
      else {
        const nw = makeWin(kind, n, cur.length, phone);
        setWins((ws) => [...ws, nw]);
        // on a phone the back button closes the top window instead of leaving the site
        if (phone) {
          try {
            window.history.pushState(window.history.state, "");
            pushed.current++;
          } catch {}
        }
      }
      setMenu(false);
      setContact(false);
      setSel("");
    },
    [makeWin, phone],
  );

  const close = useCallback((kind: Kind) => {
    if (pushed.current > 0 && topVisible(winsRef.current)?.kind === kind) window.history.back();
    else setWins((ws) => ws.filter((w) => w.kind !== kind));
  }, []);

  useEffect(() => {
    const onPop = () => {
      if (pushed.current <= 0) return;
      pushed.current--;
      const top = topVisible(winsRef.current);
      if (top) setWins((ws) => ws.filter((w) => w.kind !== top.kind));
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const focus = (kind: Kind) => {
    const z = ++zRef.current;
    setWins((ws) => ws.map((w) => (w.kind === kind ? { ...w, z, min: false } : w)));
  };
  const patch = (kind: Kind, p: Partial<WinState>) =>
    setWins((ws) => ws.map((w) => (w.kind === kind ? { ...w, ...p } : w)));

  // the address shows the project on top as #project-N, so it can be shared
  const top = topVisible(wins);
  const topKey = top ? `${top.kind}:${top.n}` : "";
  useEffect(() => {
    const t = topVisible(winsRef.current);
    const base = window.location.pathname + window.location.search;
    try {
      if (t?.kind === "project")
        window.history.replaceState(window.history.state, "", `${base}#project-${t.n + 1}`);
      else if (window.location.hash.startsWith("#project-"))
        window.history.replaceState(window.history.state, "", base);
    } catch {}
  }, [topKey]);

  // Esc closes the menu first, then the top window
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape" || e.defaultPrevented) return;
      if (menu) setMenu(false);
      else if (top) close(top.kind);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menu, top, close]);

  // a press outside the Start menu closes it
  useEffect(() => {
    if (!menu) return;
    const onDown = (e: PointerEvent) => {
      if (!(e.target as HTMLElement).closest(".r98-menu, .r98-start")) setMenu(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [menu]);

  // move keyboard focus into a window when it opens
  useEffect(() => {
    if (top && rootRef.current)
      rootRef.current
        .querySelector<HTMLElement>(`.r98-win[data-kind="${top.kind}"]`)
        ?.focus({ preventScroll: true });
  }, [top?.kind]); // eslint-disable-line react-hooks/exhaustive-deps

  const icons: IconDef[] = [
    { id: "about", label: "", aria: "about me", icon: "computer", act: () => open("about") },
    { id: "works", label: "works", icon: "works", act: () => open("works") },
    { id: "archive", label: "archive", icon: "folder", act: () => open("archive") },
    { id: "photo", label: "", aria: "photo", icon: "photo", act: () => open("photo") },
    // the terminal icon is only for looks: pressing it does nothing
    {
      id: "layout",
      label: "",
      aria: "Terminal (not available in this template)",
      icon: "prompt",
      act: () => {},
    },
    { id: "bin", label: "Recycle Bin", icon: "bin", act: () => open("bin") },
  ];

  const renderApp = (w: WinState) => {
    switch (w.kind) {
      case "works":
        return <WorksApp onOpen={(n) => open("project", n)} />;
      case "project":
        return <ProjectApp n={w.n} onGo={(n) => patch("project", { n })} />;
      case "about":
        return <ImageApp src="/about/about.jpg" alt={site.name} w={1500} h={2000} priority />;
      case "photo":
        return <ImageApp src="/home/photo.jpg" alt={site.name} w={1000} h={1000} />;
      case "archive":
        return <ArchiveApp />;
      case "bin":
        return (
          <DialogApp
            icon="info"
            text="The Recycle Bin is empty. Nothing here was ever thrown away."
            buttons={[{ label: "OK", primary: true, onClick: () => close("bin") }]}
          />
        );
      case "shutdown":
        return (
          <DialogApp
            icon="warn"
            text="Are you sure you want to shut down and go back to the modern layout?"
            buttons={[
              { label: "Yes", primary: true, onClick: onExit },
              { label: "No", onClick: () => close("shutdown") },
            ]}
          />
        );
    }
  };

  return (
    <div
      ref={rootRef}
      className={`r98${phone ? " is-phone" : ""}`}
      onPointerDown={(e) => e.target === e.currentTarget && (setSel(""), setMenu(false))}
    >
      {icons.map((ic) => (
        <DeskIcon
          key={ic.id}
          def={ic}
          pos={pos[ic.id]}
          selected={sel === ic.id}
          onSelect={() => setSel(ic.id)}
          onMoved={(x, y) => {
            setPos((p) => ({ ...p, [ic.id]: { x, y } }));
            try {
              const saved = JSON.parse(localStorage.getItem(POS_KEY) || "{}");
              const deskH = window.innerHeight - tbh;
              saved[ic.id] = { fx: x / (window.innerWidth - ICON_W), fy: y / (deskH - ICON_H) };
              localStorage.setItem(POS_KEY, JSON.stringify(saved));
            } catch {}
          }}
        />
      ))}

      {wins.map((w) => (
        <Win
          key={w.kind}
          win={w}
          title={titleOf(w)}
          icon={ICON16[w.kind]}
          active={top?.kind === w.kind}
          phone={phone}
          hidden={w.min || (phone && top?.kind !== w.kind)}
          onFocus={() => top?.kind !== w.kind && focus(w.kind)}
          onClose={() => close(w.kind)}
          onMin={() => patch(w.kind, { min: true })}
          onMax={() => patch(w.kind, { max: !w.max })}
          onMove={(x, y) => patch(w.kind, { x, y })}
        >
          {renderApp(w)}
        </Win>
      ))}

      {menu && (
        <div className="r98-menu r98-raised" role="menu" aria-label="Start menu">
          <div className="r98-menu-band" aria-hidden="true">
            <span>
              {site.name.split(" ")[0].toLowerCase()}
              <i>OS</i>
            </span>
          </div>
          <ul>
            <MenuItem icon="works" label="Works" onClick={() => open("works")} />
            <MenuItem icon="folder" label="Archive" onClick={() => open("archive")} />
            <MenuItem icon="computer" label="About me" onClick={() => open("about")} />
            <li className="r98-sep" role="separator" />
            <MenuItem
              icon="contact"
              label="Contact"
              arrow={contact ? "down" : "right"}
              onClick={() => setContact((c) => !c)}
              expanded={contact}
            />
            {contact &&
              site.links.map((l) => (
                <li key={l.label} role="none">
                  <a
                    role="menuitem"
                    className="r98-mi r98-sub"
                    href={l.href}
                    {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    onClick={() => setMenu(false)}
                  >
                    {l.label}
                  </a>
                </li>
              ))}
            <li className="r98-sep" role="separator" />
            <MenuItem icon="layout" label="Back to the modern layout" onClick={onExit} />
            <MenuItem icon="shutdown" label="Shut Down..." onClick={() => open("shutdown")} />
          </ul>
        </div>
      )}

      <div className="r98-taskbar r98-raised">
        <button
          type="button"
          className={`r98-raised r98-start${menu ? " is-down" : ""}`}
          aria-haspopup="menu"
          aria-expanded={menu}
          onClick={() => setMenu((m) => !m)}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src="/retro/icons/windows-16.png" alt="" width={16} height={16} draggable={false} />
          <b>Start</b>
        </button>
        <span className="r98-grip" aria-hidden="true" />
        <div className="r98-tasks">
          {[...wins]
            .sort((a, b) => a.z - b.z)
            .map((w) => (
              <button
                key={w.kind}
                type="button"
                className={`r98-raised r98-task${top?.kind === w.kind ? " is-down" : ""}`}
                onClick={() =>
                  top?.kind === w.kind && !phone ? patch(w.kind, { min: true }) : focus(w.kind)
                }
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={`/retro/icons/${ICON16[w.kind]}-16.png`}
                  alt=""
                  width={16}
                  height={16}
                  draggable={false}
                />
                <span>{titleOf(w)}</span>
              </button>
            ))}
        </div>
        <div className="r98-sunken-thin r98-tray">
          {!phone &&
            site.links.map((l) => (
              <a
                key={l.label}
                href={l.href}
                {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              >
                {l.label}
              </a>
            ))}
          <time>{time}</time>
        </div>
      </div>
    </div>
  );
}

function MenuItem({
  icon,
  label,
  onClick,
  href,
  arrow,
  expanded,
}: {
  icon: string;
  label: string;
  onClick?: () => void;
  href?: string;
  arrow?: "right" | "down";
  expanded?: boolean;
}) {
  const inner = (
    <>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/retro/icons/${icon}-32.png`} alt="" width={32} height={32} draggable={false} />
      <span>{label}</span>
      {arrow && (
        <i className="r98-arrow" aria-hidden="true">
          {arrow === "right" ? "▸" : "▾"}
        </i>
      )}
    </>
  );
  return (
    <li role="none">
      {href ? (
        <a role="menuitem" className="r98-mi" href={href} target="_blank" rel="noopener noreferrer">
          {inner}
        </a>
      ) : (
        <button type="button" role="menuitem" className="r98-mi" onClick={onClick} aria-expanded={expanded}>
          {inner}
        </button>
      )}
    </li>
  );
}

// a desktop icon: drag it anywhere (the spot is remembered), tap or click to open
function DeskIcon({
  def,
  pos,
  selected,
  onSelect,
  onMoved,
}: {
  def: IconDef;
  pos: { x: number; y: number };
  selected: boolean;
  onSelect: () => void;
  onMoved: (x: number, y: number) => void;
}) {
  const ref = useRef<HTMLButtonElement>(null);
  const d = useRef<{
    id: number;
    sx: number;
    sy: number;
    ox: number;
    oy: number;
    x: number;
    y: number;
    moved: boolean;
  } | null>(null);
  const swallow = useRef(false);
  const x = pos?.x ?? 0;
  const y = pos?.y ?? 0;

  return (
    <button
      ref={ref}
      type="button"
      className={`r98-icon${selected ? " is-sel" : ""}`}
      style={{ transform: `translate3d(${x}px, ${y}px, 0)` }}
      aria-label={def.aria ?? def.label}
      onPointerDown={(e) => {
        if (d.current || (e.pointerType === "mouse" && e.button !== 0)) return;
        try {
          e.currentTarget.setPointerCapture(e.pointerId);
        } catch {}
        d.current = { id: e.pointerId, sx: e.clientX, sy: e.clientY, ox: x, oy: y, x, y, moved: false };
        onSelect();
      }}
      onPointerMove={(e) => {
        const s = d.current;
        if (!s || s.id !== e.pointerId || !ref.current) return;
        const dx = e.clientX - s.sx;
        const dy = e.clientY - s.sy;
        if (!s.moved && Math.hypot(dx, dy) < 6) return;
        s.moved = true;
        const tbh = window.innerWidth < 768 || window.innerHeight <= 480 ? 52 : 40;
        s.x = clamp(s.ox + dx, 0, window.innerWidth - ICON_W);
        s.y = clamp(s.oy + dy, 0, window.innerHeight - tbh - ICON_H);
        ref.current.style.transform = `translate3d(${s.x}px, ${s.y}px, 0)`;
      }}
      onPointerUp={(e) => {
        const s = d.current;
        if (!s || s.id !== e.pointerId) return;
        d.current = null;
        if (s.moved) {
          // a drag is not a tap: ignore the click that follows it
          swallow.current = true;
          window.setTimeout(() => (swallow.current = false), 80);
          onMoved(s.x, s.y);
        }
      }}
      onPointerCancel={() => {
        d.current = null;
        if (ref.current) ref.current.style.transform = `translate3d(${x}px, ${y}px, 0)`;
      }}
      // open on click (not on pointer up), so the click after a tap cannot hit the new window
      onClick={() => !swallow.current && def.act()}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={`/retro/icons/${def.icon}-32.png`} alt="" width={64} height={64} draggable={false} />
      {def.label && <span className="r98-ilabel">{def.label}</span>}
    </button>
  );
}
