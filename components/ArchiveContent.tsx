import Image from "next/image";
import type { ArchiveBlock } from "@/content/types";
import { publicImageSize } from "@/lib/image-size";

const pad = (n: number) => String(n).padStart(2, "0");

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

type Section = { title: string; slug: string; blocks: ArchiveBlock[] };

// splits the archive into the opening paragraphs and one section per heading. Also counts the pictures.
export function splitArchive(blocks: ArchiveBlock[]) {
  const intro: ArchiveBlock[] = [];
  const sections: Section[] = [];
  for (const block of blocks) {
    if (block.type === "heading") sections.push({ title: block.text, slug: slugify(block.text), blocks: [] });
    else (sections.length ? sections[sections.length - 1].blocks : intro).push(block);
  }
  const total = blocks.filter((b) => b.type === "image").length;
  return { intro, sections, total };
}

// a picture that keeps its shape (never cropped), max 560px wide and 460px tall, with a caption.
// Its space is reserved, so the page does not jump while pictures load.
function ArchiveImage({ src, alt, n, total }: { src: string; alt: string; n: number; total: number }) {
  const size = publicImageSize(src);
  const caption = (
    <figcaption className="arc-cap" aria-hidden>
      <span>
        {pad(n)} / {pad(total)}
      </span>
      <span>{alt}</span>
    </figcaption>
  );
  if (!size) {
    // size unknown (not a JPEG or PNG): show a plain img
    return (
      <figure className="arc-fig">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          style={{ width: "auto", height: "auto", maxWidth: "min(100%, 560px)", maxHeight: 460 }}
        />
        {caption}
      </figure>
    );
  }
  const { width, height } = size;
  // the width the picture is shown at, so the browser picks a matching copy
  const shown = Math.round(Math.min(560, (460 * width) / height));
  return (
    <figure className="arc-fig">
      <div
        style={{
          width: `min(100%, 560px, calc(460px * ${width} / ${height}))`,
          aspectRatio: `${width} / ${height}`,
        }}
      >
        <Image
          src={src}
          alt={alt}
          width={width}
          height={height}
          sizes={`(min-width: 761px) ${shown}px, min(calc(100vw - 32px), ${shown}px)`}
          quality={90}
          className="h-auto w-full"
        />
      </div>
      {caption}
    </figure>
  );
}

// paragraphs and pictures from a list of blocks. firstImage is the number of the first picture.
export default function ArchiveContent({
  blocks,
  firstImage,
  total,
}: {
  blocks: ArchiveBlock[];
  firstImage: number;
  total: number;
}) {
  let n = firstImage;
  return (
    <>
      {blocks.map((block, i) => {
        switch (block.type) {
          case "paragraph":
            return (
              <p key={i} className={block.spaced ? "arc-spaced" : undefined}>
                {block.text}
              </p>
            );
          case "image":
            return <ArchiveImage key={i} src={block.src} alt={block.alt} n={n++} total={total} />;
          default:
            return null;
        }
      })}
    </>
  );
}
