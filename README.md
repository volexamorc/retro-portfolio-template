# retro-portfolio-template

A Next.js portfolio template with two looks: a modern home screen and a Windows 98 style desktop.

- Next.js 15, React 19, Tailwind CSS, TypeScript
- Draggable folders and windows, projects page, personal archive page
- Placeholder text and pictures for you to replace

## The two looks

- **Home screen.** A white page with draggable folders, your photo and your links. The folders open a **Works** page (your projects) and an **Archive** page (a page about you).
- **Retro desktop.** A Windows 98 style desktop. Tap the **?** icon on the home screen to open it.

Fast on phones and computers.

## Start

You need [Node.js](https://nodejs.org) 20.9 or newer.

```bash
git clone https://github.com/volexamorc/retro-portfolio-template.git
cd retro-portfolio-template
npm install
npm run dev
```

Open http://localhost:3000.

## Next steps

**Open [GUIDE.md](GUIDE.md).** It walks you through each step: making the site yours, adding projects, putting it online, and keeping it fast.

## What is in here

```
app/          the pages
components/   parts of the pages
config/       site settings and home screen icons
content/      your projects and archive text
public/       pictures and icons
scripts/      the photo command
GUIDE.md      step by step instructions
```

## Credits

- Fonts: Geist, under the SIL Open Font License.
- Retro desktop icons: [Alex Meub's Windows 98 icons](https://alexmeub.com/projects/windows-98-icons/). They were made by Microsoft and no license is stated there. Check before you share this template publicly, or replace them.
- Code: MIT, see LICENSE. The license does not cover the retro desktop icons above.
