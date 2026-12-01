"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import BackLink from "@/components/BackLink";
import ProjectCard from "@/components/ProjectCard";
import ProjectSheet from "@/components/ProjectSheet";
import { projects } from "@/content/projects";

const HASH = /^#project-(\d+)$/;
const fromHash = () => {
  const m = HASH.exec(window.location.hash);
  const n = m ? Number(m[1]) - 1 : -1;
  return n >= 0 && n < projects.length ? n : null;
};

// the works page. Opening a project adds #project-N to the address, so the phone back button closes the popup.
export default function WorksGallery() {
  const [shown, setShown] = useState<number | null>(null); // which project the popup shows
  const [open, setOpen] = useState(false); // false while the popup closes
  const pushed = useRef(false);
  const sentinel = useRef<HTMLDivElement>(null);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const sync = () => {
      const n = fromHash();
      if (n === null) {
        pushed.current = false;
        setOpen(false);
      } else {
        setShown(n);
        setOpen(true);
      }
    };
    sync();
    window.addEventListener("popstate", sync);
    window.addEventListener("hashchange", sync);
    return () => {
      window.removeEventListener("popstate", sync);
      window.removeEventListener("hashchange", sync);
    };
  }, []);

  // the line under the bar shows once the page scrolls
  useEffect(() => {
    const el = sentinel.current;
    if (!el) return;
    const io = new IntersectionObserver(([entry]) => setScrolled(!entry.isIntersecting));
    io.observe(el);
    return () => io.disconnect();
  }, []);

  const openProject = (i: number) => {
    setShown(i);
    setOpen(true);
    window.history.pushState(null, "", `#project-${i + 1}`);
    pushed.current = true;
  };

  const closeProject = useCallback(() => {
    if (pushed.current) {
      pushed.current = false;
      window.history.back(); // the popstate event then closes the popup
    } else {
      setOpen(false);
      window.history.replaceState(null, "", window.location.pathname + window.location.search);
    }
  }, []);

  const onExited = useCallback(() => setShown(null), []);

  return (
    <div className="ui-apple min-h-dvh antialiased">
      <div ref={sentinel} aria-hidden className="absolute top-0 h-px w-px" />
      <header className="works-bar" data-scrolled={scrolled}>
        <div className="mx-auto flex max-w-6xl items-center justify-between px-5 py-4 sm:px-8">
          <BackLink tone="ink" mono />
          <span className="text-[13px] font-medium tabular-nums text-[color:var(--label-4)]">
            {String(projects.length).padStart(2, "0")} projects
          </span>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-5 pb-24 pt-8 sm:px-8 sm:pt-12">
        <h1 className="works-heading">Selected Projects</h1>

        {/* projects come from content/projects.ts */}
        <div className="works-grid">
          {projects.map((project, idx) => (
            <ProjectCard
              key={project.title}
              project={project}
              index={idx}
              onSelect={() => openProject(idx)}
            />
          ))}
        </div>
      </main>

      {shown !== null && (
        <ProjectSheet
          key={shown}
          project={projects[shown]}
          index={shown}
          total={projects.length}
          open={open}
          onRequestClose={closeProject}
          onExited={onExited}
        />
      )}
    </div>
  );
}
