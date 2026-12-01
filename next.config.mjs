/** @type {import('next').NextConfig} */
// Files that never change under the same name are kept by the browser for a week.
// If you replace one, give the new file a new name.
const WEEK = [{ key: "Cache-Control", value: "public, max-age=604800, stale-while-revalidate=86400" }];

const nextConfig = {
  async headers() {
    return ["/retro/icons/:path*"].map((source) => ({ source, headers: WEEK }));
  },
  images: {
    // resized pictures are kept for 30 days
    minimumCacheTTL: 60 * 60 * 24 * 30,
    // AVIF first (clearer at the same size), WebP for browsers without it
    formats: ["image/avif", "image/webp"],
    // picture widths that match common screens, so pictures stay sharp
    imageSizes: [
      335, 350, 372, 390, 420, 464, 528, 640, 660, 670, 704, 756, 792, 880, 924, 960, 977, 1008, 1050, 1056,
      1170, 1320, 1408, 1512, 1584,
    ],
  },
};

export default nextConfig;
