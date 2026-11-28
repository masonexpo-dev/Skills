# Security audit: Albert's "Claude Skills" Drive folder

Date: 2026-11-28. Source: the shared Drive folder "Claude Skills" (owner: Shiney.ai). Scope: the content and video skills, plus `create-skill`.

## What was checked
- Every content skill's `SKILL.md`: scanned for prompt injection (hidden or "ignore previous" instructions, secrecy, acting without asking), data exfiltration, risky shell commands, tool auto-approval and hard-coded secrets.
- Every unique script the reel skills run (`transcribe*.py`, `cutjoin.py`, `captions*.py`, `gen.py`, `silence_keep.py`, `make_edl.py`, `compose*.sh/py`, `screen_windows.py`, `zoom_review.py`, `align_words.py`, `splice_audit.py`, `fish_audio.py`), plus capcut-smartcut's `setup.sh` and `cli.py`.

## Findings

| Severity | Finding | Action taken |
|---|---|---|
| **High** | `.env` files in `albert-reel`, `albert-reel-white`, `albert-reel-white-screen` and `famous-reel-editor` contain **Albert's real ElevenLabs API key**. `transcribe.py` reads a `.env` key *before* your own, so installing these folders as they are would quietly bill his account. | No `.env` files copied. Use your own key, saved as an environment secret, never in the repo. |
| Medium | `famous-reel-editor` and `famous-thumbnail` told Claude to rewrite the skill "WITHOUT asking". | Changed to: show the change and apply it after a yes. |
| Low | Hard-coded paths on Albert's Mac (`/Users/albertbakhoj/...`), including a default thumbnail style image that only exists on his laptop. | Replaced with "this skill's folder" or "ask the user". |
| Info | Network calls go only to the transcription APIs (ElevenLabs, Groq, Fish Audio), Higgsfield upload links, i.ytimg.com (thumbnails) and the GSAP CDN. Your audio is sent to whichever transcriber you choose. | Expected; no change. |
| Info | No prompt injection, no hidden instructions, no tool auto-approval in skill frontmatter, no `rm -rf`, no `sudo`, no access to credential files. | Clean. |

## Installed in `skills/`
- `create-skill`, `famous-thumbnail`, `famous-repurpose-ig`, `famous-youtube-editor`, `youtube-broll-maker`, `youtube-clipper`, `youtube-thumbnail-maker`, `youtube-popup-graphic`: complete.
- `famous-reel-editor`: SKILL.md plus the audited scripts. **Missing `assets/` (font, music) and `references/`**, because Drive search wouldn't list those folders. Copy them in from the Drive folder by hand, or add a Montserrat font and your own music track.

## Not installed
- `youtube-clean`, `capcut-smartcut`: 30+ nested code files not yet audited.
- `albert-reel`, `albert-reel-dark`, `albert-reel-white`, `albert-reel-white-screen`, `albert-carousel-ig`, `famous-ig-carousel`: instructions are clean, but they're built around Albert's personal brand, or (carousels) depend on reference folders that weren't downloaded. Adapt them later if you want those looks.
- Sales, website and ops skills (lead-scraper, cold-script, instantly-campaign, upwork*, website builders, n8n, composio and others): outside this pass's scope and **not audited**. Audit them before installing.

## Rule going forward
Run this audit on any skill downloaded from the internet before installing it.
