import type { Viewport } from "next";
import localFont from "next/font/local";
import WorksGallery from "@/components/WorksGallery";

// white browser bar on phones
export const viewport: Viewport = { themeColor: "#ffffff" };

// Geist Mono is used for the small labels. Geist Sans is loaded in app/layout.tsx.
const label = localFont({
  src: "../fonts/GeistMonoVF.woff",
  variable: "--font-label",
  weight: "100 900",
  display: "swap",
});

export default function WorksPage() {
  return (
    <div className={label.variable}>
      <WorksGallery />
    </div>
  );
}
