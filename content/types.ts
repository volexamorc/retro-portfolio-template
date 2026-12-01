// one project on the works page
export type Project = {
  title: string;
  // short summary, shown at the top of the popup
  description: string;
  // long text in the popup, paragraphs separated by a blank line
  extendedDescription: string;
  // cover picture (a path inside /public)
  image: string;
  // link to the public code. Leave it out for private projects: the popup then offers a walkthrough by email
  githubUrl?: string;
  // tools and methods shown as labels. Each one must appear in the text
  tags?: string[];
  // screenshots in the popup, in order
  galleryImages: string[];
};

// one block of the archive page
export type ArchiveBlock =
  | { type: "heading"; text: string }
  | { type: "paragraph"; text: string; spaced?: boolean }
  | { type: "image"; src: string; alt: string };
