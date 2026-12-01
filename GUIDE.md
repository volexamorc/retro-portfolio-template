# Guide

Step by step instructions for this template. Do the steps in order. Each one is small.

1. [Before you start](#1-before-you-start)
2. [Run it on your computer](#2-run-it-on-your-computer)
3. [Make it yours](#3-make-it-yours)
4. [Put it online](#4-put-it-online)
5. [Keep it fast](#5-keep-it-fast)
6. [If something goes wrong](#6-if-something-goes-wrong)
7. [Where things live](#7-where-things-live)

## 1. Before you start

You need:

- **Node.js** 20.9 or newer. Get it at [nodejs.org](https://nodejs.org). To check, open a terminal and run `node -v`.
- **A code editor.** [VS Code](https://code.visualstudio.com) is a good free one.
- **To put it online (later):** a free [GitHub](https://github.com) account and a free [Vercel](https://vercel.com) account.

A terminal is a text window where you type commands. In VS Code, open the folder and choose **Terminal, New Terminal**. It opens in the right place.

## 2. Run it on your computer

1. Clone the repository (or click **Use this template** on GitHub) and open its folder in VS Code.
2. In the terminal, run:

   ```bash
   npm install
   npm run dev
   ```

3. Open http://localhost:3000 in your browser.

Leave the terminal running. Every file you save shows up in the browser by itself. Press `Ctrl + C` in the terminal to stop.

## 3. Make it yours

### 3.1 Your name, role and links

Open `config/site.ts`. Change the text between the quotes.

```ts
name: "Your Name",
role: "Your Role",
links: [
  { label: "linkedin", href: "https://www.linkedin.com/in/your-name", external: true },
  { label: "email", href: "mailto:hello@example.com", external: false },
],
```

- Add, remove or rename links as you like. Keep `external: true` for websites and `false` for email.
- `url` is your website address. Change it after you have a domain (step 4.4).

### 3.2 Your photo

Run this once, with the path to any photo of you:

```bash
npm run photo -- C:\Users\you\Pictures\me.jpg
```

(On Mac, use a path like `~/Pictures/me.jpg`.)

It makes three pictures from your one photo:

| File                     | Where it shows                                         |
| ------------------------ | ------------------------------------------------------ |
| `public/home/photo.jpg`  | the icon on the home screen and the retro photo window |
| `public/about/about.jpg` | the About page                                         |
| `public/og.jpg`          | the preview when someone shares your link              |

Big phone photos are fine. They are shrunk for you. If your face gets cut off, add `--focus=center` at the end of the command, or crop the photo first.

You can also skip the command and save your own pictures over those three file names.

### 3.3 Your projects

Open `content/projects.ts`. Each project is one block. Copy a block, then change it.

```ts
{
  title: "My Project: A Dashboard Using Python and Power BI",
  description: "One or two sentences that open the popup.",
  extendedDescription: `The long text. Write what you built and what you learned.

Leave a blank line between paragraphs.`,
  image: "/works/my-project/cover.png",
  githubUrl: "https://github.com/you/my-project",
  tags: ["Python", "Power BI"],
  galleryImages: ["/works/my-project/shot1.png", "/works/my-project/shot2.png"],
},
```

Then add the pictures:

1. Make a folder: `public/works/my-project/`.
2. Put the cover in it. A cover is wide (16:9), for example 1920 x 1080.
3. Put the screenshots in it. Any shape. About 1600 pixels wide is enough.

Good to know:

- The card shows the title up to a colon, so `My Project` here. The popup shows the full title.
- **Private project?** Delete the `githubUrl` line. The popup then shows a "Request a walkthrough" button that emails you.
- **Tags** show as small labels. Each tag must appear in your text. A few tools (Python, PostgreSQL, Power BI and more) also get a round logo. They are listed in `config/tech.ts`.
- The order in the file is the order on the page. Delete the three sample projects when you have your own.

### 3.4 Your archive page

The archive is a personal page next to your projects. Open `content/archive.ts`. It is a list you read top to bottom.

```ts
p("hi, i'm sam."),
p("a few lines about you."),
heading("music"),
p("what you listen to."),
image("/archive/concert.jpg", "me at a concert"),
```

- `p("...")` is a paragraph. `heading("...")` starts a new section. `image(path, description)` adds a picture.
- The first two paragraphs sit next to the big title.
- Put pictures in `public/archive/`. They are never cropped, so any shape works.
- Change `archiveWritten` at the bottom to the month and year you wrote it.

### 3.5 Folders on the home screen

Open `config/desktop-icons.ts`. Each line is one icon.

```ts
{ id: "hobbies", label: "hobbies", href: "/hobbies", color: "yellow", defaultXPercent: 0.5, defaultYPercent: 0.8 },
```

- `label` is the text under the icon. Leave it empty for no text.
- `href` is where it goes.
- `color` is `yellow`, `blue`, `gray` or `black`.
- `defaultXPercent` and `defaultYPercent` are where it sits, from 0 to 1. `0.5` is the middle. `0` is the left or top edge.

To make a new page for it, create the file `app/hobbies/page.tsx`:

```tsx
import BackLink from "@/components/BackLink";

export default function Hobbies() {
  return (
    <main className="px-6 py-4">
      <BackLink tone="light" mono />
      <h1 className="mt-8 text-2xl font-bold">Hobbies</h1>
      <p className="mt-4">Write here.</p>
    </main>
  );
}
```

The folder name (`hobbies`) becomes the address (`/hobbies`). New pages appear on the home screen only. The retro desktop keeps its own fixed windows.

### 3.6 The About page

The About page shows one picture, such as a CV, a poster or a portrait. Replace `public/about/about.jpg`. The photo command in 3.2 also fills it.

### 3.7 The browser tab icon

Replace `public/favicon.svg` with your own icon. An SVG file works best.

## 4. Put it online

### 4.1 Check that it builds

In the terminal, press `Ctrl + C` to stop the dev server. Then run:

```bash
npm run build
```

If it ends without red errors, you are ready. If it fails, the message names the file with the problem. See step 6.

### 4.2 Put the code on GitHub

1. On [github.com](https://github.com), choose **New repository**. Name it, and leave it empty (no README).
2. In the terminal, run these one by one. Use the address GitHub shows you.

   ```bash
   git init
   git add .
   git commit -m "first version"
   git branch -M main
   git remote add origin https://github.com/YOUR-NAME/YOUR-REPO.git
   git push -u origin main
   ```

### 4.3 Publish with Vercel

1. Go to [vercel.com](https://vercel.com) and sign in with GitHub.
2. Choose **Add New**, then **Project**.
3. Pick your repository and press **Deploy**. Do not change any setting.
4. After about a minute you get a link like `your-project.vercel.app`. Your site is live.

From now on, every time you push to `main`, Vercel updates the site by itself:

```bash
git add .
git commit -m "describe your change"
git push
```

**No GitHub?** Run `npx vercel` in the terminal and answer the questions. Use `npx vercel --prod` to publish.

### 4.4 Your own domain (optional)

1. Buy a domain from any seller.
2. In Vercel, open your project, then **Settings**, then **Domains**. Add your domain and follow the two steps it shows.
3. Put the same address in `config/site.ts`, in `url`. Push the change. Now link previews use your domain.

## 5. Keep it fast

The template is built to stay fast as you add more. It was tested with 30 projects and 33 archive pictures: only the first few pictures load at the start, and the rest load as you scroll. Keep it that way:

- **Use the folders.** Put project pictures in `public/works/` and archive pictures in `public/archive/`, and list them in the content files. They are resized for each screen and loaded when needed. Pictures added any other way skip this.
- **Size.** You do not need to shrink pictures. Still, a 3000 pixel wide photo is plenty. Avoid files over 5 MB.
- **File types.** Use JPG for photos and PNG for screenshots.
- **New file names.** If you replace a picture, give the new file a new name. Browsers keep old pictures for a week.
- **No videos or large downloads** in `public/`. Link to them on YouTube or similar.
- **Think before adding packages.** Each one makes the site heavier. The home page loads about 112 KB of code. That is small.

To measure your site, open it in Chrome, press `F12`, choose the **Lighthouse** tab and run a report. The sample template scores 92 to 98 for speed on a phone, and 100 for accessibility, best practices and search (SEO).

## 6. If something goes wrong

| Problem                           | Try this                                                                                                      |
| --------------------------------- | ------------------------------------------------------------------------------------------------------------- |
| `npm install` fails               | Check `node -v`. It must be 20.9 or newer. Install the newest Node and try again.                             |
| "Port 3000 is already in use"     | Another copy is running. Close it, or open the address it prints instead.                                     |
| A picture does not show           | Check the path starts with `/` and matches the file name exactly. Capital letters matter.                     |
| A change does not show            | Save the file. Refresh the browser. If it still does not show, stop the terminal and run `npm run dev` again. |
| `npm run build` fails             | Read the message. It names a file and a line. Fix that line, or undo your last change.                        |
| Red lines or errors in the editor | Run `npm run typecheck`. It lists what is wrong and where.                                                    |
| The site is online but looks old  | Refresh with `Ctrl + Shift + R`. Check on Vercel that the last deploy finished.                               |
| The photo command fails           | Check the path to your photo. Put it in quotes if it has spaces.                                              |

Handy checks, any time:

```bash
npm run lint        # finds mistakes in the code
npm run typecheck   # finds mistakes in types
npm run format      # tidies the code layout
```

## 7. Where things live

```
app/
  page.tsx            the home screen
  works/page.tsx      the works page
  archive/page.tsx    the archive page
  about/page.tsx      the about page
  layout.tsx          wraps every page (title, fonts)
  globals.css         styles for the whole site
components/
  DesktopIcon.tsx     a draggable icon on the home screen
  ProjectCard.tsx     a project card
  ProjectSheet.tsx    the project popup
  retro/              the retro desktop
  layout/             the switch between the two looks
config/
  site.ts             your name, role, links, address
  desktop-icons.ts    the icons on the home screen
  tech.ts             tool names that get a logo
content/
  projects.ts         your projects
  archive.ts          your archive text
public/               pictures and icons (served as they are)
scripts/set-photo.mjs the photo command
```

Not sure where something is? Search for its text. In VS Code, press `Ctrl + Shift + F`.

## Notes

- Every visit starts on the home screen. Add `?layout=2` to the address to open the retro desktop.
- The terminal icon on the retro desktop is only for looks.
- Fonts are Geist, under the SIL Open Font License. The retro icons come from [Alex Meub's Windows 98 icons](https://alexmeub.com/projects/windows-98-icons/). They were made by Microsoft and no license is stated there. Check before you share this template publicly.
