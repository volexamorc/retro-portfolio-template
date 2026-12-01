import type { Project } from "./types";

// Your projects. Each one is a card on /works that opens a popup.
// To add one: copy an entry, change the text and put its pictures in public/works/projectN/.
// Cover: 16:9 (1920 x 1080). Screenshots: any shape, about 1600 px wide is plenty.
// Tags that have a logo in config/tech.ts show the logo.
export const projects: Project[] = [
  {
    title: "Sample Project One: Sales Dashboard Using Python and Power BI",
    description:
      "A short summary that shows on the card. One or two sentences about what you built and why it matters.",
    extendedDescription: `This is the long text that opens when someone clicks the project. Describe the problem, what you built, and what you learned. This sample is built with Python and Power BI, so those two tools get logos.

Separate paragraphs with a blank line, like this one. You can mention the numbers that matter: how much data, how long it took, what improved.`,
    image: "/works/project1/cover.png",
    githubUrl: "https://github.com/your-name/sample-project-one",
    tags: ["Python", "Power BI"],
    galleryImages: ["/works/project1/shot1.png", "/works/project1/shot2.png"],
  },
  {
    title: "Sample Project Two: Data Pipeline Using PostgreSQL and dbt",
    description:
      "This one has no public code, so its popup offers a walkthrough request by email instead of a GitHub button.",
    extendedDescription: `Leave out githubUrl for private projects. The popup then shows a "Request a walkthrough" button that opens an email to the address in config/site.ts.

This sample is described with PostgreSQL and dbt, and lists them as tags, so both get logos.`,
    image: "/works/project2/cover.png",
    tags: ["PostgreSQL", "dbt"],
    galleryImages: ["/works/project2/shot1.png", "/works/project2/shot2.png"],
  },
  {
    title: "Sample Project Three: Customer Churn Analysis Using Python",
    description: "Methods with no brand logo, such as Logistic Regression, show as plain text labels.",
    extendedDescription: `Tags that are not in config/tech.ts stay plain text, so you can list methods and ideas as well as tools.

Replace this sample with your own work, or delete it. The page works with any number of projects.`,
    image: "/works/project3/cover.png",
    tags: ["Python", "Logistic Regression"],
    galleryImages: ["/works/project3/shot1.png", "/works/project3/shot2.png"],
  },
];
