---
name: content-breakdown
description: Break down a YouTube video, reel or competitor's content into its workflow, tools, format and hooks, then map it to Claude Code skills. Use when the user shares a video link, transcript, or file and asks to "analyze", "break down", "reverse-engineer", "what's working in this video", or "how do I copy this format".
---

# Content Breakdown

Turn someone else's video into (1) what it teaches, (2) how it's built, and (3) what the user should build or post because of it.

## 1. Get the content

Use the best source available, in this order:

1. **A transcript the user pasted or linked** (a Google Drive file, a .txt or .vtt). Read it with the Drive connector or Read tool.
2. **A video file the user uploaded.** Pull the audio with ffmpeg and transcribe it with whichever transcriber the user has set up (see `famous-reel-editor/scripts/transcribe*.py`). Grab a frame every ~5 seconds (`ffmpeg -i in.mp4 -vf fps=1/5 frames/%03d.jpg`) to judge the visual style.
3. **A YouTube link only.** Try `yt-dlp --skip-download --write-auto-subs --sub-langs en --sub-format vtt <url>`. If YouTube blocks it ("confirm you're not a bot"), stop. Don't try to get around the block. Ask the user for the transcript and give them this: on a computer, "…more" under the video → "Show transcript" → drag-select → copy; on a phone, paste the link into any "YouTube transcript" website.

Get the title, creator and length too. If you can't confirm one, say so; never guess.

## 2. Produce the breakdown

Put these sections in this order, kept tight. Use tables where there are rows to compare.

**A. Summary:** title, creator, length, and the video's promise in one sentence.

**B. Step-by-step workflow:** a numbered table with Step | What they do | Tools named | How the user would do it in Claude Code. Use the exact names of tools, prompts, connectors and settings from the video. Mark affiliate links and paid products as such.

**C. Format teardown**, for reusing the structure:
- Hook (first 5–15 s): quote it, and name the type (fear, curiosity, result, contrarian).
- Credibility line.
- Stakes or promise ("by the end you'll…").
- Retention devices: open loops ("later I'll show you…"), contrast with other creators ("everyone on YouTube skips this…"), live demos. Count how many times each is used.
- Structure: sections in order, with rough timing.
- Edit style, only if you saw frames: captions, b-roll, cuts per minute, on-screen text, music.
- Call to action and how they make money (community, affiliate, product).

**D. Claims and numbers:** list each one, marked *stated* (not verified).

**E. Map to Claude Code:** for each step, name an existing skill in `skills/` that covers it, or name the new skill to build (with a one-line description). Flag anything that needs a connector, an API key or paid credits.

**F. Safety notes:** anything the video tells viewers to do that is risky. Examples: clicking "always allow" on connectors that send email or spend money, installing skills from the internet without auditing them, pasting API keys into chat.

## 3. Save it

Save the breakdown to `breakdowns/<creator>-<short-title>.md` in the current project, so later breakdowns can be compared. If the user keeps a content tracker, add one row: date, creator, format type, hook type.

## Rules

- Quote the transcript for hooks and claims. Don't paraphrase what you're analyzing.
- Never invent timestamps. Use them only if the transcript has them; otherwise use section order.
- Keep the creator's brand out of the user's outputs. Learn the structure; don't copy their words, look or name.
