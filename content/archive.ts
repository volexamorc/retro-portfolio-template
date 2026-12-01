import type { ArchiveBlock } from "./types";

// small helpers to write the page below
const heading = (text: string): ArchiveBlock => ({ type: "heading", text });
const p = (text: string): ArchiveBlock => ({ type: "paragraph", text });
// same as p, with extra space above
const pSpaced = (text: string): ArchiveBlock => ({ type: "paragraph", text, spaced: true });
const image = (src: string, alt: string): ArchiveBlock => ({ type: "image", src, alt });

// The text of /archive, top to bottom.
// heading() starts a section, p() is a paragraph, image() adds a picture (files go in public/archive/).
// The first two paragraphs go next to the big title. The rest form the "intro" row.
export const archive: ArchiveBlock[] = [
  p("hi, i'm your name."),
  p(
    "this page is yours: write about what you like, what you are learning, and what you do when you are not working.",
  ),
  p(
    "write it the way you talk. there is no right length. the page lays itself out, with a title, a small list of sections and pictures that keep their shape.",
  ),
  heading("first section"),
  p("each heading becomes a section with a label on the left. put a few paragraphs under it."),
  image("/archive/sample-landscape.jpg", "a landscape photo"),
  p("pictures are never cropped and get a small numbered caption. wide, square and tall photos all work."),
  heading("second section"),
  p("add as many sections as you like. they also appear as links near the top."),
  image("/archive/sample-square.jpg", "a square photo"),
  pSpaced("delete these samples and write your own."),
  image("/archive/sample-portrait.jpg", "a portrait photo"),
];

// shown under the title
export const archiveWritten = "month year";
