import type { Viewport } from "next";
import localFont from "next/font/local";
import ArchiveContent, { splitArchive } from "@/components/ArchiveContent";
import BackLink from "@/components/BackLink";
import { archive, archiveWritten } from "@/content/archive";

export const viewport: Viewport = { themeColor: "#ffffff" };

// Geist Mono is used for the small labels. Geist Sans is loaded in app/layout.tsx.
const label = localFont({
  src: "../fonts/GeistMonoVF.woff",
  variable: "--font-label",
  weight: "100 900",
  display: "swap",
});

const pad = (n: number) => String(n).padStart(2, "0");

export default function ArchivePage() {
  const { intro, sections, total } = splitArchive(archive);
  const lead = intro.slice(0, 2); // shown next to the big title
  const rest = intro.slice(2); // shown as the first row

  // pictures are numbered across the whole page (01 / 20)
  let seen = 1;
  const firstImage = (blocks: typeof intro) => {
    const start = seen;
    seen += blocks.filter((b) => b.type === "image").length;
    return start;
  };
  const restFirst = firstImage(rest);

  return (
    <div className={`${label.variable} arc`}>
      <header className="arc-bar">
        <div className="arc-bar-in">
          <BackLink tone="ink" mono />
          <span className="arc-l">archive</span>
        </div>
      </header>

      <main>
        <div className="arc-top">
          <h1 className="arc-title">archive</h1>
          <div className="arc-intro">
            <ArchiveContent blocks={lead} firstImage={1} total={total} />
            <dl className="arc-facts">
              <div>
                <dt className="arc-l">sections</dt>
                <dd>
                  <nav aria-label="Sections" className="arc-jump">
                    {sections.map((s) => (
                      <a key={s.slug} href={`#${s.slug}`}>
                        {s.title}
                      </a>
                    ))}
                  </nav>
                </dd>
              </div>
              <div>
                <dt className="arc-l">written</dt>
                <dd>{archiveWritten}</dd>
              </div>
            </dl>
          </div>
        </div>

        {/* the text comes from content/archive.ts */}
        <article>
          {rest.length > 0 && (
            <section className="arc-sec">
              <h2 className="arc-l">intro</h2>
              <div className="arc-body">
                <ArchiveContent blocks={rest} firstImage={restFirst} total={total} />
              </div>
            </section>
          )}
          {sections.map((s, i) => (
            <section key={s.slug} id={s.slug} className="arc-sec">
              <h2 className="arc-l">
                {pad(i + 1)} / {s.title}
              </h2>
              <div className="arc-body">
                <ArchiveContent blocks={s.blocks} firstImage={firstImage(s.blocks)} total={total} />
              </div>
            </section>
          ))}
        </article>
      </main>
    </div>
  );
}
