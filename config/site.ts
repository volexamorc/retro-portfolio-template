// Main settings. Edit these first: name, role, links and web address.
export const site = {
  name: "Your Name",
  role: "Your Role",
  description: "Portfolio of Your Name: selected projects and a few personal notes.",

  // your site address (used when the link is shared)
  url: "https://www.example.com",
  // picture shown when the link is shared (1200 x 630)
  ogImage: "/og.jpg",
  favicon: "/favicon.svg",

  // links at the bottom of the home page, in order
  links: [
    { label: "linkedin", href: "https://www.linkedin.com/in/your-name", external: true },
    { label: "github", href: "https://github.com/your-name", external: true },
    { label: "instagram", href: "https://www.instagram.com/your-name", external: true },
    { label: "email", href: "mailto:hello@example.com", external: false },
  ],
} as const;
