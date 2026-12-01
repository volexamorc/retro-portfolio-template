import Image from "next/image";
import type { Project } from "@/content/types";

type Props = { project: Project; index: number; onSelect: () => void };

const pad = (n: number) => String(n).padStart(2, "0");
// the card shows the title up to a colon or "Using", the popup shows the full title
const shortTitle = (t: string) => t.split(/:| Using /)[0].trim();
// tells the browser how wide the card is, so it picks a matching picture size (see imageSizes in next.config.mjs)
const SIZES =
  "(min-width: 1024px) calc((min(100vw, 1152px) - 96px) / 2), (min-width: 640px) calc(100vw - 64px), calc(100vw - 40px)";
const QUALITY = 95; // the covers are flat colors, so files stay small

// one project: a landscape cover with a small caption
export default function ProjectCard({ project, index, onSelect }: Props) {
  const tools = (project.tags ?? []).join(" / ");

  return (
    <article className="card">
      <div className="card-media">
        <Image
          src={project.image}
          alt=""
          fill
          sizes={SIZES}
          quality={QUALITY}
          priority={index < 2} // load the first row first
        />
      </div>
      <div className="card-body">
        <h2 className="card-title">
          <span className="card-num" aria-hidden>
            {pad(index + 1)}
          </span>
          {/* a real link to #project-N, so it still works before the page finishes loading and can be shared */}
          <a
            href={`#project-${index + 1}`}
            className="card-hit"
            draggable={false}
            onClick={(e) => {
              if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
              e.preventDefault();
              onSelect();
            }}
          >
            {shortTitle(project.title)}
          </a>
        </h2>
        {tools && <p className="card-tools">{tools}</p>}
      </div>
    </article>
  );
}
