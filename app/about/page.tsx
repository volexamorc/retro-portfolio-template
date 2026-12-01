import type { Viewport } from "next";
import Image from "next/image";
import BackLink from "@/components/BackLink";
import { site } from "@/config/site";

export const viewport: Viewport = { themeColor: "#000000" };

// one picture (a CV, a poster or a portrait). Replace public/about/about.jpg with yours.
export default function AboutPage() {
  return (
    <div className="min-h-dvh bg-black text-neutral-100 antialiased">
      <div className="px-6 py-4">
        <BackLink tone="dark" mono />
        <p className="mt-3 text-xs font-mono uppercase tracking-wider text-white">{site.name}</p>
      </div>

      {/* big originals are fine, they get resized */}
      <main className="px-6 pb-16 flex justify-center">
        <Image
          src="/about/about.jpg"
          alt={site.name}
          width={1500}
          height={2000}
          sizes="(min-width: 768px) 672px, 100vw"
          quality={85}
          priority
          className="w-full max-w-2xl h-auto shadow-2xl"
        />
      </main>
    </div>
  );
}
