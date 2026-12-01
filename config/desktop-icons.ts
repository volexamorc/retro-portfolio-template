import type { DesktopIconConfig } from "@/components/DesktopIcon";

// The icons on the home screen. x and y are positions from 0 to 1.
// To add a folder, add a line here and create a page for it in app/.
export const desktopIcons: DesktopIconConfig[] = [
  { id: "about", label: "", href: "/about", color: "gray", defaultXPercent: 0.15, defaultYPercent: 0.22 },
  {
    id: "works",
    label: "works",
    href: "/works",
    color: "blue",
    defaultXPercent: 0.85,
    defaultYPercent: 0.12,
  },
  {
    id: "photo",
    label: "",
    href: "#",
    color: "gray",
    defaultXPercent: 0.5,
    defaultYPercent: 0.5,
    thumbnailSrc: "/home/photo.jpg",
    mode: "image",
  },
  {
    id: "archive",
    label: "archive",
    href: "/archive",
    color: "yellow",
    defaultXPercent: 0.15,
    defaultYPercent: 0.85,
  },
];
