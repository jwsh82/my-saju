# My Saju: design and build plan

Approved by the owner on 2026-12-14 from the three images in this folder.

**Goal:** a personal CV site that opens at night and ends at sunrise, with a layered mountain parallax.
**Approach picked:** plain HTML, CSS and JavaScript with pre-rendered scenery layers. Considered and dropped: GSAP or another library (the owner asked for standalone files) and live WebGL terrain (heavy on phones, less realistic).

## Fixed decisions
- Files: `index.html`, `css/style.css`, `js/content.js` (all text), `js/main.js` (rendering and motion), `images/`, `fonts/`. No build step, no network requests, opens from a double-click (`file://`).
- Sections in order: opening, About me, Experience, Skills, Projects, Education and Certificates, Contact.
- Colours: rock `#120e15`, frost `#ece7f0`, soft `#b3a9bd`, lamp `#f4bd86`. Lamp colour is used only for light.
- Type: Instrument Serif for big titles, Bricolage Grotesque for names, roles, skills and the menu, Atkinson Hyperlegible Next for paragraphs, all stored in `fonts/` (changed 2026-12-17; the old fonts and CSS are in `design/backup-fonts-2026-12-17`).
- Scenery is placed on a 1600 x 1000 frame. One CSS length, `--u`, is the size of one frame unit on the current screen.
- Scroll speeds, far to near: sky 4%, title 8%, far ranges 10 to 15%, hills 20 to 40%, crags 50 to 80%, foreground 100%.

## Must hold for any content
1. Any number of jobs, projects, courses or skills, including none (an empty section disappears, with its menu link).
2. More skills than peaks: the extra ones are listed in words, never dropped.
3. No photo, project picture, email or CV file yet: a placeholder or no button, never a broken image or dead link.
4. Phone, tablet, short laptop and very wide screens: no sideways scroll, no cut-off text.
5. Reduced motion: everything readable and still.

## Steps
1. Export cropped WebP layers (full and phone size) and fonts.
2. `content.js` and `main.js` rendering, checked with the lists above.
3. Styles for every section.
4. Motion: pinned opening, cliff lamps, skills range, sunrise.
5. Check at 1600x1000, 1440x780, 2560x1080, 1024x768 and 375x812, plus reduced motion and `file://`.
