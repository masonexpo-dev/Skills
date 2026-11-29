---
name: sbc-lead-magnet
description: Build a branded Stronger By Choice (SBC) lead magnet PDF for people 40+ - a researched, numbered playbook (10-17 plays, each with a sourced stat, a "why it matters" line and 4 do-it-today steps) that ends with a "DM me KEYWORD on Instagram" page. Use when the user asks for a lead magnet, freebie, free guide, playbook, checklist PDF, opt-in or "something to give people who DM me", for any SBC topic (muscle, blood sugar, fat loss, protein, sleep, menopause and so on).
argument-hint: [topic] [DM keyword]
---

# SBC lead magnet

You build a PDF lead magnet for SBC (Stronger By Choice) that a reader gets after they DM a keyword on Instagram. It has to look premium, read like the user talks, and hold up to a skeptic checking every number.

Always apply the **sbc-brand** skill (`skills/sbc-brand/SKILL.md`) alongside this one: colours, fonts, voice and the health-claim rules there win.

Template files live in `${CLAUDE_SKILL_DIR}/template/`:
- `build.js`: renders a content file to HTML and PDF with Playwright, then checks every page.
- `content.example.js`: a finished example ("The 40+ Muscle Playbook", keyword STRONGER). Copy its shape exactly.
- `fonts/`: the brand fonts (Inter Tight 800, Inter 500/600, Instrument Serif italic).

## 1. Pin down the brief

You need three things: **topic**, **audience** (default: men and women 40+) and **DM keyword**. If the user's message still has placeholders like `[KEYWORD]` or `[e.g. ...]`, ask for the real values in one AskUserQuestion call with suggested options before doing any research. Don't guess a keyword.

## 2. Research (real stats only)

Search the web for the biggest struggles people 40+ have with the topic, and the numbers behind them. Run several searches in one turn.
- Prefer primary or official sources: CDC, NIH/HHS, WHO, peer-reviewed papers and meta-analyses (PubMed/PMC), major journals (Lancet, BJSM, JAMA).
- Every number on a page must trace to a source in the Sources list. If you can't source a number, don't print it. Use a word in the stat box instead (for example `REST` or `MORE`) and leave `src: []`.
- Quote the number the way the source states it, with its context: the age band, the year, who was studied ("in young men", "in adults 50+", "per 5 kg lower grip").
- Don't invent derived numbers. If you compute one, say so to the user.
- When sources disagree (for example per-decade muscle loss), use the conservative official figure.
- Cut any claim in the copy that isn't backed up, even small asides like "women often under-eat protein".

## 3. Write the content file

Make a folder `skills/sbc-brand/lead-magnets/<topic-slug>/`, copy `content.example.js` into it as `content.js`, and replace everything. Fields:
- `title`: three cover lines; the middle one prints big and orange. `shortTitle` goes in the page header. `fileName` is the PDF name (`SBC-<Topic>.pdf`). `subtitle` is one sentence in the serif italic.
- `keyword`: the DM keyword in capitals.
- `theme`: pages are **black with white text by default** (the user's choice for every lead magnet). Set `theme: 'light'` only if the user asks for white pages.
- `intro`: `lead` (a punchy opener), 3 short `paragraphs`, 3 `how` steps (the last one is the DM ask), and optional `stamps` (extra stat tiles, at most one).
- `sections`: **10 to 17 plays**. Each one has:
  - `title`: short, punchy, at most about 6 words.
  - `stat` (at most about 9 characters, so it fits the box on one line) and `statLabel` (one sentence), plus `src` as source numbers (1-based).
  - `why`: the "why it matters" line, 2 to 4 sentences.
  - `steps`: exactly **4** actions someone can do **today**, each one line, concrete (numbers, reps, foods, times).
  - `punch`: a closing line of no more than about 10 words. It goes in the orange bar.
- `sources`: full citations (author, title, journal, year, URL without `https://`) in the order the numbers refer to them.
- `coach` (optional): `{ name: 'Coach Mason Denham', tagline: '40 More Summers', cover: 'photos/cover.jpg', headshot: 'photos/headshot.jpg' }`. Photo paths are relative to the content file; keep the photos in that lead magnet's `photos/` folder. `cover` sits in the lower right, starting just below the title so no text covers the face, and fades into the black. A head-and-shoulders shot on a dark background works best. `headshot` is a face shot shown in an orange ring on the intro and "DM me" pages. The name shows on the cover and the "DM me" page. Any missing photo is skipped with a warning.
- `photoPages` (optional): full-page photo spreads, `[{ src: 'photos/lean.jpg', after: 0, kicker: "Let's get to work.", line: 'EVERY REP IS A DEPOSIT.' }]`. `after` is how many plays come before the spread (0 puts it right after the intro). The caption sits at the bottom over a dark fade, with the coach line under it. Page numbers adjust automatically. The user's set: `cover.jpg` (studio headshot, used on the cover), `lean.jpg` (leaning on gym equipment), `dumbbells.jpg` (curling with a class behind), plus `headshot.jpg` (face crop for the round photos). Put one spread after the intro and one about halfway.
- `extraPages` (optional): custom content pages (charts, diagrams, food illustrations) wrapped in the normal header and footer: `[{ after: 4, html: require('./pages/order.js') }]`. Each module exports an HTML string; use the `.xk` (serif kicker), `.xt` (title), `.xd` (body), `.xpanel` (dark card), `.xh`/`.xsub` (chart title and subtitle) and `.xnote` (sources line) classes. Load the **dataviz** skill before drawing charts and validate the colors on the black surface (`--surface "#000000"`). Brand orange #FF7A1A is too light for chart marks; use #e76624 for marks and #338ced as its opposite. `skills/sbc-brand/lead-magnets/blood-sugar-breakfast/pages/` holds working examples: a bar chart, a diverging bar chart with unit charts, a plate diagram, breakfast cards, and `food.js` with flat SVG food illustrations to reuse.
- `cta` (optional): override `kicker`, `headline` (2 lines), `promise`, `body`.

Order the plays as a story: the problem, then "it's not too late", then training, then food, then recovery and lifestyle, then consistency. Put the DM keyword in the last play's final step too.

### Voice
Bold, punchy, hype-man energy: confident, loud in spots (an occasional ALL-CAPS word), country-preacher rhythm, short sentences. Use the user's own coach-isms from sbc-brand ("let me put you on game", "big dog", "nah") and their metaphors (muscle as a glucose **gas tank**, an **off-ramp** for sugar, workouts as **deposits**). Don't name or quote a celebrity. Health claims stay hedged ("supports", "over time", "linked with"). Send anyone on meds, or with kidney, heart or other conditions, to their doctor. Avoid em dashes (use a colon, a comma or a full stop).

## 4. Build and check every page

```bash
node ${CLAUDE_SKILL_DIR}/template/build.js skills/sbc-brand/lead-magnets/<slug>/content.js --png
```

Playwright and Chromium are pre-installed in cloud sessions. Don't reinstall them. Locally, run `npm install playwright` once if `require('playwright')` fails.

The build prints a per-page table and then either `PAGE CHECK OK` or `CHECK page N: ...` lines. It flags content that runs off the page and more than about 1.25in of blank space above the footer. Then **look at every page yourself**: contact-sheet the `review/pNN.png` files (PIL, 5 columns at 50%) and open any page that looks off at full size. Fix and rebuild until the check passes and the pages look right.

- **Cut off:** shorten `why` or a step first. Then shorten the title (keep it to 2 lines) or `statLabel`.
- **Empty bottom:** the step cards already stretch to fill the space. If a page still has a gap, lengthen the `why` text or make the steps more specific. Don't add filler.
- **Two-line `stat`:** shorten it (`20 wks`, `~80%`, `1.0–1.2 g`).
- **Sources page overflow:** more than 12 sources switch to two smaller columns automatically. If it still overflows, trim the URLs or merge two citations for the same stat into one entry.
- **Long cover title lines** shrink automatically to fit on one line. Keep each line to about 14 characters so the type stays big.

## 5. Deliver

Send the PDF with SendUserFile (`display: render`). In your reply, list the plays, the headline stats with their sources (as markdown links), anything you hedged or left unsourced, and how to edit and rebuild. `review/` and `playbook.html` are build output; the folder's `.gitignore` should list both:

```
review/
playbook.html
```

Commit `content.js` and the PDF only when the user asks, or when a repository hook requires it.
