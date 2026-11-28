---
name: script-writer
description: Write a YouTube video or short-form reel script in the user's voice using a proven retention structure (hook, credibility, stakes, open loops, demos, call to action). Use when the user asks to "write a script", "script a video", "outline a YouTube video", "write a reel", or turn a topic or breakdown into something they can film.
---

# Script Writer

Write scripts the user can read on camera. They should sound like the user, not a template.

## Before writing

1. Read `MY-VOICE.md` in this skill's folder if it exists. It holds the user's niche, audience, offer, words they use, words they never use, and past hooks that worked. If it doesn't exist, ask these five questions once, then create it:
   - What's the video about, and who is it for?
   - What should viewers do at the end (subscribe, join a community, book a call, buy)?
   - What's your proof or credibility (results, story, numbers)?
   - Long-form YouTube (8–20 min) or short-form reel (30–60 s)?
   - Paste a sentence or two the way you'd actually say it.
2. If the user ran `content-breakdown` on a video they want to model, read that breakdown and reuse its structure, never its words.

## Structure

### Long-form (YouTube)
| Part | Length | What goes in |
|---|---|---|
| Hook | 0–15 s | One sharp line: fear, curiosity, contrarian take, or a result. Then the problem in a sentence. |
| Promise | 15–30 s | What they'll be able to do by the end, and how long it takes. |
| Credibility | ≤15 s | Who you are and why to listen. One proof point only. |
| Open loop | 1 line | "Later I'll show you X." Pay it off before the end. |
| Steps 1…N | bulk | One idea per step. Each step: say it, show it (demo cue), give the result. Add a re-hook between steps. |
| Payoff | — | Deliver every open loop you opened. |
| Call to action | ≤20 s | One ask, tied to what they just learned. |

### Short-form (reel)
Hook (≤3 s) → one idea → one demo or proof → one-line takeaway → call to action. Under 60 seconds read aloud (about 150 words per minute).

## Output format

- The script itself, in the user's spoken voice, with short lines that are easy to read on camera.
- `[SHOW: …]` cues for demos, screen recordings and b-roll. These feed `famous-reel-editor`, `youtube-broll-maker` and `youtube-popup-graphic`.
- Three alternative hooks at the top, each labelled with its type.
- Estimated runtime.
- Save it to `scripts/<date>-<slug>.md` in the project.

## Rules

- No made-up stats or results. If a claim needs a number the user hasn't given, leave a `[NEEDS NUMBER]` placeholder.
- No more than two open loops per video, and pay off each one.
- Cut filler phrases: "in today's video", "without further ado", "smash that like button".
- When the user edits a script, save their changes to `MY-VOICE.md` as rules (for example "never says 'insane'"), so the next script starts closer to their voice. Show them the rule you added.
