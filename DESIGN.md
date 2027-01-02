# Design system

This file is the agreed design for swatisahoo.com. **The values here are locked.** Keep them unless Swati explicitly asks for a design change. Anyone editing the site, including an AI assistant, must follow this file.

## How the lock works

- `site/tokens.css` holds the live values. `site/index.html` and the pages in `src/` use them by name.
- Every update runs `scripts/check-design.mjs`. If this file and `tokens.css` differ, or the page's styles use their own colour or text size, the check fails and the website is not updated.
- To change the design on purpose, change the value in both `DESIGN.md` and `site/tokens.css` in the same commit.

## Fonts

| Name | Value | Used for |
|---|---|---|
| `--font-head` | `"Inter Tight",Inter,system-ui,sans-serif` | Headings |
| `--font-body` | `Inter,system-ui,sans-serif` | All other text |

Headings use weight 700. Body text uses 400, and labels use 600.

## Colours

| Name | Value | Used for |
|---|---|---|
| `--green` | `#00503f` | Emerald: main brand colour |
| `--mid` | `#0f6550` | Station wall, hover |
| `--roof` | `#003f31` | Station roof |
| `--deep` | `#00291f` | Text and dark surfaces |
| `--lime` | `#fbe6e4` | Soft blush: light sections and cards |
| `--leaf` | `#f5c6c9` | Deeper blush: shapes behind glass |
| `--coral` | `#e56f85` | Rose: accent and contact section |
| `--mist` | `#d5dfd0` | Muted sage: quiet sections |
| `--white` | `#ffffff` | Page and light text |

Swati chose this blush and emerald palette from three on 2 January 2027. The names `--lime`, `--leaf`, `--coral` and `--mist` come from the first palette and now only mark where a colour is used.

The station illustration has its own shades of these colours inside the drawing.

## Text sizes

| Name | Value | Used for |
|---|---|---|
| `--size-h1` | `clamp(36px,4.4vw,60px)` | Page title |
| `--size-h2` | `clamp(32px,4vw,48px)` | Section headings |
| `--size-h3` | `clamp(24px,2.3vw,30px)` | Result headings |
| `--size-title` | `20px` | Card titles |
| `--size-lead` | `18px` | Introductions |
| `--size-body` | `17px` | Body text |
| `--size-label` | `16px` | Buttons, menu, labels |

## Layout

| Name | Value | Used for |
|---|---|---|
| `--width` | `1240px` | Maximum content width |
| `--gutter` | `max(5vw,20px)` | Side margin |
| `--section` | `clamp(56px,7vw,96px)` | Space above and below sections |
| `--card-pad` | `clamp(22px,2.6vw,36px)` | Padding in every card |
| `--gap` | `20px` | Space between cards |
| `--radius` | `24px` | Corners of every card |
| `--radius-large` | `32px` | Corners of section cards |
| `--radius-small` | `14px` | Corners inside cards |
| `--radius-pill` | `999px` | Buttons, menu, bars |
| `--target` | `48px` | Minimum button height |

## Glass

| Name | Value | Used for |
|---|---|---|
| `--glass-light` | `rgba(255,255,255,.46)` | Glass on light sections |
| `--glass-dark` | `rgba(0,41,31,.74)` | Glass over the picture |
| `--glass-tint` | `rgba(255,255,255,.12)` | Glass on dark green |
| `--glass-edge` | `rgba(255,255,255,.62)` | Light glass border |
| `--glass-edge-dark` | `rgba(255,255,255,.24)` | Dark glass border |
| `--glass-blur` | `blur(20px) saturate(1.5)` | Frosting |
| `--glass-shadow` | `0 18px 44px rgba(0,41,31,.16)` | Glass shadow |
| `--card-shadow` | `0 30px 60px rgba(0,41,31,.26)` | Shadow of a lifted card |

- Every card uses the same `.glass` class, corners, padding and shadow. Add `.dark` over pictures and `.tint` on dark green.
- Glass needs colour behind it. Use an `.orb` shape or the illustration, never a plain white background.
- Text on glass must keep a contrast of at least 4.5:1.
- People who turn off transparency get solid cards.

## Cards and motion

Swati asked for a card-based site with animation. `site/motion.css` and `site/motion.js` hold all of it, for every page.

- Every section is one large card on white. Smaller cards sit inside it.
- Cards rise into place once, as they come into view. Bars, steps and drawings inside them play at the same time.
- Cards that lead somewhere, and result cards, lift or lean towards the pointer.
- Career jobs stack into a deck as the page scrolls, and each job's first line stays in view.
- Pressing a case-study card opens it into its page, in browsers that support it.
- The four "How I work" cards slide out of a loose pile and join into a chain as the section scrolls up. Below 1000px the chain runs downwards.
- Percentages and minutes in the results count up once, when they come into view.
- Services are cards that open one at a time, and their details settle in. The first is open on arrival.
- Company and case-study pages have a thin reading bar at the top.
- Nothing loops. Content is never hidden while it waits for an animation.
- People who prefer reduced motion get the same cards, still.

## Case studies

The pages under `/work` use the same colours, fonts and glass cards as the home page, plus these values.

| Name | Value | Used for |
|---|---|---|
| `--size-tag` | `14px` | Source tags and chart labels |
| `--hairline` | `rgba(0,41,31,.18)` | Table and section lines |
| `--glass-inner` | `rgba(255,255,255,.5)` | Small cards inside a glass card |
| `--glass-figure` | `rgba(255,255,255,.82)` | Key-figure cards on dark green |

- Every figure carries a source tag in words: Reported (solid border), Model / Estimate (dashed) or Hypothesis (dotted).
- Never put two kinds of figure in the same table row.
- Tables become label-and-value rows on phones. Nothing scrolls sideways.
- Only finished case studies appear on the site.
- `/work` lists companies. Each company has an overview page, and each of its case studies has its own page below it. Previous and Next stay within one company.
- A topic gets its own page only when it has its own problem, figures, changes and limits. Otherwise it joins a related case study.

## Rules

- Keep the order: opening, how I work, results, case studies, services, current work, career, skills, contact.
- The opening has one headline, one short summary, one button, Swati's photo and three pieces of key work. Nothing else goes there.
- The photo is a cut-out (`site/swati-sahoo.webp`) on soft blush, chosen by Swati. Its background comes from the colours above, so it follows any palette change. Replace the file to change the photo, and keep its background transparent.
- Book a meeting (calendar icon, filled) opens Calendly in a new tab and is the only way to book. The contact section shows the next ten weekdays as a calendar, and each day opens Calendly on that date.
- Each service says who it is for, what you get and how it runs, in words that fit any industry. Employer names and results stay in the other sections. Show no prices unless Swati sets them. A payment link goes in that service's `data-pay`, which adds a "Book and pay" button.
- Lead with the work, then the job title. The site has no education section.
- One idea per card. No second accent colour, no extra fonts.
- Motion follows the rules in Cards and motion.
- Every figure on the home page must come from Swati's resume. Case-study figures are the exception and must carry a source tag.
