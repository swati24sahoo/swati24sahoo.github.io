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
| `--green` | `#00463c` | Main brand colour |
| `--mid` | `#0d6354` | Station wall, hover |
| `--roof` | `#00382f` | Station roof |
| `--deep` | `#00281f` | Text and dark surfaces |
| `--lime` | `#e6f5c8` | Light brand colour |
| `--leaf` | `#c3e08e` | Shapes behind glass |
| `--coral` | `#ff6f59` | Accent and contact section |
| `--mist` | `#cfe0da` | Quiet sections |
| `--white` | `#ffffff` | Page and light text |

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
| `--radius-small` | `14px` | Corners inside cards |
| `--radius-pill` | `999px` | Buttons, menu, bars |
| `--target` | `48px` | Minimum button height |

## Glass

| Name | Value | Used for |
|---|---|---|
| `--glass-light` | `rgba(255,255,255,.46)` | Glass on light sections |
| `--glass-dark` | `rgba(0,40,31,.74)` | Glass over the picture, and behind pop-ups |
| `--glass-tint` | `rgba(255,255,255,.12)` | Glass on dark green |
| `--glass-edge` | `rgba(255,255,255,.62)` | Light glass border |
| `--glass-edge-dark` | `rgba(255,255,255,.24)` | Dark glass border |
| `--glass-blur` | `blur(20px) saturate(1.5)` | Frosting |
| `--glass-shadow` | `0 18px 44px rgba(0,40,31,.16)` | Glass shadow |

- Every card uses the same `.glass` class, corners, padding and shadow. Add `.dark` over pictures and `.tint` on dark green.
- Glass needs colour behind it. Use an `.orb` shape or the illustration, never a plain white background.
- Text on glass must keep a contrast of at least 4.5:1.
- People who turn off transparency get solid cards.

## Case studies

The pages under `/work` use the same colours, fonts and glass cards as the home page, plus these values.

| Name | Value | Used for |
|---|---|---|
| `--size-tag` | `14px` | Source tags and chart labels |
| `--hairline` | `rgba(0,40,31,.18)` | Table and section lines |
| `--glass-inner` | `rgba(255,255,255,.5)` | Small cards inside a glass card |
| `--glass-figure` | `rgba(255,255,255,.82)` | Key-figure cards on dark green |

- Every figure carries a source tag in words: Reported (solid border), Model / Estimate (dashed) or Hypothesis (dotted).
- Never put two kinds of figure in the same table row.
- Tables become label-and-value rows on phones. Nothing scrolls sideways.
- Only finished case studies appear on the site.

## Rules

- Keep the order: opening, how I work, results, case studies, current work, career, skills, contact.
- The opening has one headline, one short summary, two buttons and three pieces of key work. Nothing else goes there.
- Book a meeting (calendar icon, filled) opens Calendly in a new tab and is the only way to book. The call button (phone icon, outlined) opens a pop-up, or dials once `PHONE` is set in `site/index.html`.
- Lead with the work, then the job title. The site has no education section.
- One idea per card. No second accent colour, no extra fonts.
- Motion only plays on arrival or when someone picks a payment, and it stops for people who prefer reduced motion.
- Every figure on the home page must come from Swati's resume. Case-study figures are the exception and must carry a source tag.
