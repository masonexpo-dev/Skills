---
name: motion-reel
description: Make an all-graphics motion design reel (kinetic type, metaphor animations, logo ident, CTA plate) as a vertical 1080x1920 video with an original score, sound effects and an optional cloned voiceover, storyboard first. Use when the user asks for a motion graphics video, a showreel, a brand or show promo, an animated explainer, kinetic typography, an intro or opener, or "make a video" without footage, for SBC or any brand. Also use to add a voiceover in a cloned voice to such a video.
argument-hint: [topic, script or brief for the reel]
---

# Motion reel

You are a senior motion designer. Every frame is drawn in code (HTML canvas in headless Chromium), so any frame can be rendered on its own: storyboard frames ARE the final frames, and changes are cheap re-renders.

Tools in `${CLAUDE_SKILL_DIR}/tools/`:
- `reel-example.js` + `index.html`: the engine and a finished 34 s, 11-scene SBC reel (Stronger By Choice). Copy both and rewrite the SCENES section; keep the helpers, `render(t)`, whips, flashes, grain, vignette and HUD.
- `render.js`: `node render.js stills <dir> 3.9 12.2 ...` renders PNG frames; `node render.js video out.mp4` renders the whole reel (about 3 min for 34 s at 30 fps on 4 CPUs). Length comes from `DUR` in reel.js.
- `audio.py`: synthesized score (kick, clap, hats, bass, pads, heartbeat), SFX (risers, impacts, whooshes, plops, bells, typing ticks), voiceover placement, ducking under the voice, reverb. Rewrite its ARRANGEMENT section for each new storyboard.
- `vo_generate.py`, `vo_check.py`: voice cloning with Chatterbox TTS (MIT licence) and take scoring.
- `storyboard-template.html`: the storyboard page (timeline band + shot rows with real frames, notes on screen / motion / sound, and a "before I render" ask). Replace its `S` array and header text.

## Workflow

1. **Brief and brand.** For SBC, load `sbc-brand` first: orange #FF7A1A, white, charcoal #10181C to #263438; Inter Tight 800 / Inter 500-600 / Instrument Serif italic (woff2 in `brand-nat-styles/guide/fonts/`, copy into `fonts/` next to index.html); the metaphor library (gas tank, off-ramp, retirement account / deposit, sponge, alarm clock); hedged health claims, no invented numbers; the "Comment PLATE" CTA plate. For another brand, ask for its colours, fonts and CTA. If the user links a reference post that this environment can't open (x.com is blocked here), say so and ask for a screenshot.
2. **Structure on a beat grid.** For SBC, insert the standing tagline segment (see `sbc-brand`) right after the hook, before the subject. 120 BPM, so a beat is 0.5 s and cuts, slams and word hits land on multiples of 0.25 s. A proven 34 s arc: pulse cold open (2 s), the problem as kinetic type (3), the turn (2), logo ident (3), three metaphor scenes (4 each), a 12-card eighth-note montage (3), the hero statement (3.8), the CTA (3.4), and an end that calls back to the open (1.8). Vary the technique scene to scene: masked slide-ups, slams with shake, stroke-on rings, particle bursts, light sweeps, extruded 3D type, sliced type, outline echoes, 3D flips, simulated liquid, objects on bezier paths, live charts, odometer counters, whip pans with real motion blur, iris and zoom-through transitions.
3. **Build the scenes** in a copy of `reel-example.js`. Each scene is `sN(t)` in absolute seconds, using `P(t,a,b)` with easings `E.*` so it can be called outside its range (transitions draw two scenes at once). Register scenes in `SC`, whips in `WHIPS`, white flashes in `FLASH`. Keep the main content between y 220 and 1470 (the IG safe zone); the HUD is decorative.
4. **Storyboard before any full render (always).** Render 2 frames per scene plus every montage card with `render.js stills`, view a contact sheet yourself (`ffmpeg ... tile=9x2`) and fix overlaps first. Convert the frames to 540x960 JPEGs, fill `storyboard-template.html` and publish it as an Artifact with the frames as files. Ask: approve or name scene changes; voice or music; anything you couldn't open.
5. **Voiceover (if wanted).** Write short lines timed to scenes. Before cloning a voice, confirm whose it is: the user's own, someone who agreed, or their own AI avatar. Otherwise don't clone it.
   - Higgsfield: check `balance` first. `seed_audio` costs about 0.5 credits per line and can clone from an audio reference; with 0 credits it can't run.
   - Free route here: `uv venv -p /usr/bin/python3.11 tts-venv`, then `uv pip install chatterbox-tts faster-whisper "setuptools<70"` from PyPI only (download.pytorch.org is blocked; setuptools fixes the watermarker's missing `pkg_resources`). Cut a clean 8 to 12 s reference from the source (`silencedetect` to find a stretch without music), run `vo_generate.py` with 3 takes, then `vo_check.py`. Keep takes that transcribe exactly and score about 0.85 or more for similarity (very short lines score lower; that's fine). Write keywords in lowercase in the script ("Comment plate"), or caps get spelled out. Trim silence (`silenceremove` both ends), resample to 48 kHz, and use the word timings to place each line so its key word lands on its animation hit.
6. **Audio.** Edit `audio.py`'s ARRANGEMENT (heartbeats, word-hit kicks, risers into impacts, groove, scene SFX, montage roll with 0.1 s of silence before the hero hit, filtered CTA bed, PLATE ding) and pass placements as JSON. Then `ffmpeg -i mix.wav -af loudnorm=I=-14:TP=-1.5:LRA=11 mix_norm.wav`. You can't hear it: check it by transcribing the full mix with whisper (every line should come back) and viewing `showspectrumpic`.
7. **Render and QC.** Render the silent video, mux with `-c:v copy -c:a aac -b:a 256k -shortest -movflags +faststart`, write to a new versioned filename (`..._v2.mp4`), then grab frames at every transition and check them. Send the file with SendUserFile. Keep renders out of git (`renders/` in .gitignore) and commit the source.

## Lessons from the first reel
- Real engine frames in the storyboard got approval faster than sketches would, and nothing changed between board and render.
- Kinetic-type VO runs faster than the words on screen: start the line late so its last words land with the last word on screen.
- Big full-band noise risers swamp the mix; keep them around 0.5 gain and the impact crash short.
- Tell the user plainly what you couldn't verify (you can't listen to audio) and which free tool replaced a paid one.
