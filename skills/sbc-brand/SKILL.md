---
name: sbc-brand
description: The user's brand rules for SBC (Stronger By Choice): brand orange #FF7A1A, voice, audience, the "Comment PLATE" CTA plate, and lessons from past reel edits. Use whenever editing, captioning, scripting or designing any video, reel, thumbnail or graphic for the user, together with brand-nat-styles, script-writer or the video editing skills.
---

# SBC: Stronger By Choice brand

Apply these rules on top of whichever editing or scripting skill is running. Where they conflict with another skill's defaults (for example a skill's default yellow), **these win**.

## Brand
- **Program:** SBC, Stronger By Choice.
- **Audience:** people 40+ who want to lose fat, build muscle and control blood sugar, without feeling like they gave up.
- **Brand colour:** orange **#FF7A1A** (RGB 255, 122, 26). Never yellow.
- **Colour rule (set by the user):**
  - **Captions of spoken words are white**, including the bold punch lines. Make the punch line stand out with size and weight, not colour.
  - **Graphics and visual text are orange and white:** big title or payoff words, metaphor graphics, icons, panel titles, checklist ticks, chips, divider lines, quote marks, and the CTA plate.
- **Supporting colours:** white text for the small lines; dark teal or charcoal panels (#10181C to #263438).
- **Fonts:** Inter Tight 800 for punch words and titles, Inter 500/600 for small lines, Instrument Serif italic for the soft lead-in line. These are in `brand-nat-styles/guide/fonts/`.

## Voice
- Talks like a coach: "big dog", "let me put you on game", "nah".
- Short spoken sentences, straight to the point.
- Uses metaphors, not jargon: muscle as a glucose **gas tank**, an **off-ramp** for sugar traffic, a **retirement account** where every rep is a deposit.
- Health claims stay general and hedged, as in the user's own clips ("supports", "over time", "when combined with healthy eating and consistent training"). No invented numbers or cure promises.

## CTA: "Comment PLATE" plate (V17 style, brand version)
The last ~2.8 seconds of every reel, unless the user names a different keyword:
1. Background: the final frame blurred and darkened.
2. Top: **SBC** in orange, **STRONGER BY CHOICE** in white, and a small line: *for 40+ · lose fat · build muscle · control blood sugar*.
3. A white rounded card with an orange ring pops in, types "Comment", then a big orange **PLATE** pops with a slight overshoot, then *"& I'll DM you the free guide."*
4. Sound: a whoosh as the card comes in and a soft ding on PLATE.

The reference implementation is `cta_card()` in `tools/edit3.py`.

## Editing lessons (learned on the first SBC reel)
- **Face clearance:** the user often pushes in toward the camera mid-take. Measure the chin position over time and keep captions below the lowest chin in each phrase. When there's no room below the chin, put the payoff word **above the head** or switch to an **L2 split screen** with the graphic on top.
- **Text behind the head (H1 / X17)** needs headroom. Use it only in wide shots, and measure the text's real width so it stays inside the 35 px side margins.
- **Safe zone:** top 220 px, bottom 450 px, 35 px on each side, and 100 px on the right below y = 1280 (at 1080×1920).
- **Low-resolution sources** (for example 496×864 AI clips) will look soft at 1080×1920. Tell the user before rendering.
- Always show a storyboard before the full render, and render to a new versioned filename.

## Tools
`tools/edit.py`, `tools/edit2.py` and `tools/edit3.py` are the Python and ffmpeg pipeline used for the first SBC reel: grade, zoom, C6 captions, H1/X17 behind-head text using a person cutout (rembg `u2net_human_seg`, MIT licence), the L2 split with the B10 diagram and checklist, and the CTA plate. They expect a `fonts/` folder of `.ttf` files next to them, converted from the brand-nat-styles `.woff2` fonts with fontTools. Reuse and adapt them; the timings inside are specific to that reel.

## Tagline: right after every hook (standing rule)
Every SBC reel and ad goes **hook first, then the tagline, then the subject**. The tagline is always:
> "Welcome back to Stronger by Choice, where we help people over 40 build muscle, burn fat, and control their blood sugar."
- Spoken in the user's cloned voice. Visual: the podcast-set avatar look (mic, warm studio light) from `SBC-Private/ny-ad/avatar/src/podcast_source.mp4`, regenerated so the lips match the tagline (Higgsfield Wan 2.7 from a frame of that clip is the cheaper route).
- On screen: "welcome back to" in serif, the orange **SBC · STRONGER BY CHOICE** bar, a **40+** badge on "over 40", and **BUILD MUSCLE / BURN FAT / CONTROL BLOOD SUGAR** chips on each phrase. Reference: `tagScene()` in `SBC-Private/ny-ad/tagline.js` (about 6 s).
- Never let the hook's own words repeat the tagline. Use the hook to stop the scroll, then the tagline.

## Motion graphics reels
For an all-graphics brand video (no footage), use the `motion-reel` skill. Its `tools/reel-example.js` is the first SBC reel (34 s): pulse open, YOUR BODY STARTS MAKING CHOICES, the orange strike into "unless YOU CHOOSE.", the SBC ring ident, gas tank / off-ramp / deposit scenes, a 12-card montage, the extruded 40+ hero and the PLATE plate. The voiceover uses the SBC AI-avatar voice, cloned with Chatterbox.

## XCLIMB + Strength promos (Xcore Studios)
- **Class:** XCLIMB + Strength, in person at Xcore Studios, **Sundays 8:15 AM and 9:15 AM**.
- **CTA:** "Comment **FREE**" and I'll send you a guest pass.
- **Look (chosen by the user for this promo):** **black and white only** for every graphic and all lettering. **Anton** for big titles; Inter / Inter Tight for small lines. Footage keeps its colour, with the studio's green pulled back slightly.
- **Metaphors:** **Oil change** (Sunday class = your body's weekly tune-up; gauge from E to F) and **Sunday deposit** (Sunday is the first deposit; the rest of the week earns interest).
- **Graphics kit:** a top progress bar, climbing rungs, tilted stickers, a calendar widget with a location pin, an icon checklist, a coin into SUN with a week strip, and a guest-pass ticket. Reference implementation: `tools/edit6.py`.
- Members in the class footage have agreed to appear.
