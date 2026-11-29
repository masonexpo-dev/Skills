"""Reel #2: 'Pink dumbbells / bulky myth'. Clip A then clip B, then the PLATE CTA.
Rotating layouts (L7): face + big word  ->  split with metaphor graphic  ->  quote / brand card, switching on every idea.
Metaphor 1: ALARM CLOCK (light weights = snooze, heavy = wake-up call).  Metaphor 2: SPONGE (muscle soaks up blood sugar).
  python3 edit4.py board <out.jpg>
  python3 edit4.py render <out_video_noaudio.mp4>
"""
import sys, os, math, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import edit as E
import edit2 as E2
import edit3 as E3
E2.CAPTION_COLOR = (255, 255, 255, 255)   # brand rule: spoken-word captions are white; graphics stay orange/white
from edit import W, H, F, YELLOW as ORANGE, WHITE, X0, X1, text_layer, fade, scale_about, ease_out_back, grade, wrap, fit_font

UP = "/root/.claude/uploads/5a17e0a8-070f-56eb-b09b-8fce569efd5b/"
CLIP_A = UP + "0d948336-hf_20260709_004532_8f96f7ba-d04c-4c77-9b1a-2a07b0bfb9a0.mp4"
CLIP_B = UP + "16eb8726-hf_20260709_183248_8b0f0650-52c8-44af-89eb-24cced03aa8f.mp4"
DUR_A = 15.0933
SPLIT_Y = E2.SPLIT_Y
OR = (255, 122, 26, 255)
PANEL = (16, 26, 30, 255)

# ---------------- per-clip framing ----------------
CFG = {
    "A": dict(face=(0.5, 0.14), chin=[(0, 725), (12.9, 725), (13.4, 900), (13.9, 1240), (15.2, 1240)],
              jumps=[(2.94, 4.3), (7.72, 13.0)]),          # M5 two-framing jump cuts: tight on these sentences
    "B": dict(face=(0.5, 0.13), chin=[(0, 580), (10.4, 580), (11.4, 905), (12.0, 1215), (15.2, 1215)],
              jumps=[(3.28, 7.0), (11.2, 11.9)]),
}
def setup(clip):
    c = CFG[clip]
    E.FACE = c["face"]
    E.zoom_at = lambda t: 1.12 if any(a <= t < b for a, b in c["jumps"]) else 1.0
def chin(clip, t):
    pts = CFG[clip]["chin"]; return float(np.interp(t, [a for a, _ in pts], [b for _, b in pts]))

# ---------------- captions (C6) per clip ----------------
CAP = {
    "A": [
        (2.94, 4.30, [("but", 2.94), ("they're", 3.08)], "SCARED TO LIFT HEAVY", 3.24),
        (13.50, 15.09, [("so", 13.50), ("tap", 13.58), ("in", 13.82)], "& GET THESE GEMS", 14.08),
    ],
    "B": [
        (3.28, 7.20, [("building", 4.28), ("muscle", 4.96), ("is", 5.30)], "ONE OF THE HARDEST THINGS YOUR BODY CAN DO", 5.48),
    ],
}

# ---------------- segment plan ----------------
# kind: big (face + one big word), cap (C6 only), split (graphic panel on top), quote (V8 quote card)
SEG = {
    "A": [(0.00, 2.80, "big"), (2.94, 4.40, "cap"), (4.60, 7.50, "split_alarm"), (7.60, 13.30, "split_brand"), (13.40, 15.10, "cap")],
    "B": [(0.00, 3.10, "quote"), (3.20, 7.30, "cap"), (7.40, 11.00, "split_myth"), (11.00, 12.30, "big_stay"), (12.30, 15.10, "split_sponge")],
}


def seg_at(clip, t):
    for a, b, k in SEG[clip]:
        if a <= t < b:
            return k, a
    return "none", 0


# ---------------- drawing helpers ----------------
def panel_base(title, sub=None):
    p = Image.new("RGBA", (W, SPLIT_Y), PANEL); d = ImageDraw.Draw(p)
    glow = Image.new("RGBA", p.size, (0, 0, 0, 0)); gd = ImageDraw.Draw(glow)
    gd.ellipse([140, 330, 940, 820], fill=(255, 122, 26, 28))
    p = Image.alpha_composite(p, glow.filter(ImageFilter.GaussianBlur(80))); d = ImageDraw.Draw(p)
    d.text((W / 2, 262), title, font=F("InterTight-800-normal.ttf", 60), fill=WHITE, anchor="mm")
    if sub:
        d.text((W / 2, 322), sub, font=F("Inter-600-normal.ttf", 36), fill=(200, 205, 208, 255), anchor="mm")
    return p


def dumbbell(d, cx, cy, s, col, bar=(200, 200, 205, 255)):
    d.rounded_rectangle([cx - 70 * s, cy - 8 * s, cx + 70 * s, cy + 8 * s], 6 * s, fill=bar)
    for sgn in (-1, 1):
        x = cx + sgn * 70 * s
        d.rounded_rectangle([x - 22 * s, cy - 45 * s, x + 22 * s, cy + 45 * s], 10 * s, fill=col)


def alarm_clock(d, cx, cy, r, ringing, t):
    sh = (6 * math.sin(t * 60)) if ringing else 0
    cx += sh
    for sgn in (-1, 1):   # bells
        d.ellipse([cx + sgn * r * 0.75 - r * 0.35, cy - r * 1.15 - r * 0.25, cx + sgn * r * 0.75 + r * 0.35, cy - r * 1.15 + r * 0.25], fill=OR)
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(245, 245, 245, 255), outline=OR, width=10)
    d.line([(cx, cy), (cx, cy - r * 0.6)], fill=(30, 30, 30, 255), width=8)
    d.line([(cx, cy), (cx + r * 0.45, cy)], fill=(30, 30, 30, 255), width=8)
    if ringing:
        for k in range(3):
            rr = r * (1.25 + 0.18 * k)
            d.arc([cx - rr, cy - rr, cx + rr, cy + rr], 200, 250, fill=OR, width=6)
            d.arc([cx - rr, cy - rr, cx + rr, cy + rr], 290, 340, fill=OR, width=6)


def panel_alarm(t):
    p = panel_base("YOUR BODY'S ALARM CLOCK"); d = ImageDraw.Draw(p)
    # left: pink dumbbells = snooze
    dumbbell(d, 270, 470, 0.85, (255, 150, 190, 255))
    d.text((270, 560), "PINK DUMBBELLS", font=F("InterTight-800-normal.ttf", 38), fill=WHITE, anchor="mm")
    d.text((270, 612), "z z z  snooze", font=F("Inter-600-normal.ttf", 36), fill=(170, 175, 180, 255), anchor="mm")
    # right: heavy = wake-up call (rings on "force your body to change")
    ring = t >= 6.22
    if t >= 5.56:
        alarm_clock(d, 810, 480, 78, ring, t)
        d.text((810, 612), "HEAVY = WAKE-UP CALL" if ring else "HEAVY", font=F("InterTight-800-normal.ttf", 38), fill=OR if ring else WHITE, anchor="mm")
    d.line([(540, 400), (540, 640)], fill=(70, 80, 84, 255), width=3)
    return p


def panel_brand(t):
    p = panel_base("STRONGER BY CHOICE", "for people over 40"); d = ImageDraw.Draw(p)
    d.text((W / 2, 262), "STRONGER BY CHOICE", font=F("InterTight-800-normal.ttf", 60), fill=OR, anchor="mm")
    items = [("Build muscle", 10.14), ("Burn fat", 10.98), ("Control blood sugar", 11.96)]
    y = 390
    for label, ts in items:
        on = t >= ts
        d.rounded_rectangle([190, y, 890, y + 78], 22, fill=(38, 52, 58, 255) if on else (24, 34, 38, 255),
                            outline=OR if on else (90, 100, 104, 255), width=3)
        cx, cy = 242, y + 39
        d.ellipse([cx - 24, cy - 24, cx + 24, cy + 24], fill=OR if on else (24, 34, 38, 255), outline=OR if on else (90, 100, 104, 255), width=4)
        if on:
            d.line([(cx - 11, cy + 1), (cx - 3, cy + 10), (cx + 13, cy - 10)], fill=WHITE, width=6)
        d.text((292, cy), label, font=F("InterTight-800-normal.ttf", 46), fill=WHITE if on else (120, 130, 134, 255), anchor="lm")
        y += 98
    return p


def panel_myth(t):
    p = panel_base("THE \"BULKY\" MYTH"); d = ImageDraw.Draw(p)
    dumbbell(d, 250, 470, 0.95, (60, 64, 70, 255))
    d.text((250, 570), "1 heavier dumbbell", font=F("Inter-600-normal.ttf", 38), fill=WHITE, anchor="mm")
    if t >= 8.22:
        cx, cy = W / 2, 470                      # draw "not equal" by hand (font has no glyph)
        d.line([(cx - 55, cy - 22), (cx + 55, cy - 22)], fill=OR, width=16)
        d.line([(cx - 55, cy + 22), (cx + 55, cy + 22)], fill=OR, width=16)
        d.line([(cx + 30, cy - 70), (cx - 30, cy + 70)], fill=OR, width=14)
    if t >= 8.68:
        d.text((820, 470), "BODY-\nBUILDER", font=F("InterTight-800-normal.ttf", 60), fill=WHITE, anchor="mm", align="center")
        q = min((t - 8.68) / 0.25, 1)
        d.line([(690, 410), (690 + 260 * q, 530)], fill=OR, width=12)
    if t >= 9.9:
        d.text((W / 2, 660), "muscle is earned slowly, not overnight", font=F("Inter-600-normal.ttf", 38), fill=(210, 215, 218, 255), anchor="mm")
    return p


def panel_sponge(t):
    p = panel_base("MUSCLE = YOUR SUGAR SPONGE"); d = ImageDraw.Draw(p)
    soak = min(max((t - 13.08) / 1.6, 0), 1)
    sx0, sy0, sx1, sy1 = 300, 470, 780, 680
    col = (int(240 - 20 * soak), int(190 - 80 * soak), int(60 - 30 * soak), 255)
    d.rounded_rectangle([sx0, sy0, sx1, sy1], 40, fill=col, outline=(120, 70, 20, 255), width=6)
    rnd = np.random.RandomState(4)
    for _ in range(26):
        x, y = rnd.randint(sx0 + 30, sx1 - 30), rnd.randint(sy0 + 25, sy1 - 25); r = rnd.randint(8, 18)
        d.ellipse([x - r, y - r, x + r, y + r], fill=(150, 90, 30, 255))
    # sugar cubes falling into the sponge
    for k in range(6):
        ph = ((t - 12.3) * 0.9 + k / 6) % 1
        x = sx0 + 50 + k * 75; y = 360 + ph * (sy0 + 20 - 360)
        if y < sy0 - 10:
            d.rounded_rectangle([x - 22, y - 22, x + 22, y + 22], 6, fill=(250, 250, 250, 255), outline=(180, 180, 180, 255), width=3)
    d.text((W / 2, 400 - 40), "blood sugar", font=F("Inter-600-normal.ttf", 34), fill=(200, 205, 208, 255), anchor="mm")
    d.text((W / 2, 735), "more muscle = more room to soak it up", font=F("Inter-600-normal.ttf", 38), fill=WHITE, anchor="mm")
    return p


PANELS = {"split_alarm": panel_alarm, "split_brand": panel_brand, "split_myth": panel_myth, "split_sponge": panel_sponge}
SPLIT_CAP = {   # caption inside the panel's bottom strip
    "split_alarm": ("them little pink dumbbells", "AIN'T GONNA FORCE CHANGE", 6.10),
    "split_brand": ("welcome back to", "STRONGER BY CHOICE", 8.18),
    "split_myth": ("you ain't waking up", "LOOKING LIKE A BODYBUILDER", 8.22),
    "split_sponge": ("muscle is your", "BLOOD SUGAR'S BEST FRIEND", 13.68),
}


def big_word(t, t0, lines, small=None, y=1150):
    p = min((t - t0) / 0.2, 1)
    f = fit_font(" ".join(lines), "InterTight-800-normal.ttf", 170, X1 - X0, len(lines))
    lay, y2 = text_layer(lines, f, OR, y, stroke=6)
    if small:
        sm = text_layer([small], F("Inter-600-normal.ttf", 54), WHITE, y - 80)[0]
        lay = Image.alpha_composite(sm, lay)
    return fade(scale_about(lay, 0.7 + 0.3 * ease_out_back(p), W / 2, y + 120), p)


def quote_card(t):
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    p = min(t / 0.25, 1)
    card = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(card)
    x0, y0, x1, y1 = 110, 1090, 970, 1420
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle([x0, y0 + 16, x1, y1 + 16], 44, fill=(0, 0, 0, 140))
    card = Image.alpha_composite(card, sh.filter(ImageFilter.GaussianBlur(20))); d = ImageDraw.Draw(card)
    d.rounded_rectangle([x0, y0, x1, y1], 44, fill=(255, 255, 255, 240))
    d.text((x0 + 50, y0 + 10), "“", font=F("InstrumentSerif-400-italic.ttf", 200), fill=OR)
    d.text((x0 + 70, y0 + 95), "I hear it all the time:", font=F("Inter-600-normal.ttf", 40), fill=(90, 90, 90, 255))
    quote = "Coach, I don't want to get bulky."
    shown = quote[:max(0, int((t - 1.5) / 0.035))] if t >= 1.5 else ""
    d.multiline_text((x0 + 70, y0 + 160), "\n".join(wrap(shown, F("InterTight-800-normal.ttf", 62), x1 - x0 - 140)) if shown else "",
                     font=F("InterTight-800-normal.ttf", 62), fill=(25, 25, 25, 255), spacing=10)
    return fade(scale_about(card, 0.9 + 0.1 * ease_out_back(p), W / 2, (y0 + y1) / 2), p)


# ---------------- compose ----------------
def compose(clip, src, t):
    setup(clip)
    full = grade(E2.geom(src, t))
    kind, t0 = seg_at(clip, t)
    if kind.startswith("split"):
        frame = Image.new("RGB", (W, H))
        frame.paste(PANELS[kind](t).convert("RGB"), (0, 0))
        cy = 520 if chin(clip, t) < 900 else 760
        top = int(min(max(cy - SPLIT_Y / 2, 0), H - SPLIT_Y))
        frame.paste(full.crop((0, top, W, top + SPLIT_Y)), (0, SPLIT_Y))
        ImageDraw.Draw(frame).line([(0, SPLIT_Y), (W, SPLIT_Y)], fill=OR[:3], width=4)
        small, punch, pst = SPLIT_CAP[kind]
        lay = text_layer([small], F("Inter-600-normal.ttf", 44), WHITE, 790)[0]
        if t >= pst:
            f = fit_font(punch, "InterTight-800-normal.ttf", 70, X1 - X0, 1)
            dt = t - pst
            lay = Image.alpha_composite(lay, fade(text_layer([punch], f, WHITE, 850)[0], min(dt / 0.22, 1), blur=14 * max(0, 1 - dt / 0.22)))
        return Image.alpha_composite(frame.convert("RGBA"), lay).convert("RGB")
    out = full.convert("RGBA")
    if kind == "big":       # clip A hook
        out = Image.alpha_composite(out, big_word(t, 0.36, ["BIGGEST", "MISTAKE"], small="the", y=1180))
    elif kind == "big_stay":
        out = Image.alpha_composite(out, big_word(t, 11.2, ["STAY WITH ME."], y=max(1150, chin(clip, t) + 60)))
    elif kind == "quote":
        out = Image.alpha_composite(out, quote_card(t))
    cap = E2.c6(t, CAP[clip], lambda st, en: max(1150, max(chin(clip, x) for x in np.arange(st, en, 0.1)) + 45), E.BAND_BOT)
    return Image.alpha_composite(out, cap).convert("RGB")


def frame_at(path, t):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{t}", "-i", path, "-frames:v", "1", "/tmp/_g.png"])
    return Image.open("/tmp/_g.png").convert("RGB")


def board(outpath):
    shots = [("1 · HOOK  0–2.8s", "A", 1.4, "Big word: BIGGEST MISTAKE"),
             ("2 · FEAR  2.9–4.4s", "A", 4.0, "C6 · jump cut tight"),
             ("3 · METAPHOR 1  4.6–7.5s", "A", 6.8, "Split: ALARM CLOCK"),
             ("4 · BRAND  7.6–13.3s", "A", 12.4, "Split: SBC checklist"),
             ("5 · GEMS  13.4–15.1s", "A", 14.6, "C6 on close-up"),
             ("6 · MYTH QUOTE  15.1–18.2s", "B", 2.6, "V8 quote card"),
             ("7 · TRUTH  18.3–22.4s", "B", 6.4, "C6 · jump cut tight"),
             ("8 · BULKY MYTH  22.5–26.1s", "B", 10.3, "Split: 1 dumbbell is not a bodybuilder"),
             ("9 · STAY  26.1–27.4s", "B", 11.5, "Big word"),
             ("10 · METAPHOR 2  27.4–30.2s", "B", 14.7, "Split: SUGAR SPONGE"),
             ("11 · CTA  30.2–33s", None, None, "Comment PLATE plate")]
    tw, th = 300, 533
    cols = 6
    sheet = Image.new("RGB", (tw * cols + 70, (th + 100) * 2 + 20), (24, 24, 24)); d = ImageDraw.Draw(sheet)
    for i, (label, clip, t, note) in enumerate(shots):
        if clip:
            fr = compose(clip, frame_at(CLIP_A if clip == "A" else CLIP_B, t), t)
        else:
            setup("B"); fr = E3.cta_card(grade(E2.geom(frame_at(CLIP_B, 14.9), 14.9)), 2.0)
        x = 10 + (i % cols) * (tw + 10); y = 10 + (i // cols) * (th + 100)
        sheet.paste(fr.resize((tw, th), Image.LANCZOS), (x, y))
        d.text((x, y + th + 8), label, font=F("InterTight-800-normal.ttf", 22), fill=(255, 255, 255))
        d.text((x, y + th + 42), note, font=F("Inter-500-normal.ttf", 19), fill=(190, 190, 190))
    sheet.save(outpath, quality=92)


def render(out):
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(E.FPS), "-i", "-",
                            "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
    last = None
    for clip, path in (("A", CLIP_A), ("B", CLIP_B)):
        sw, sh = 496, 864
        dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", path, "-vf", f"fps={E.FPS}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
        n = 0
        while True:
            buf = dec.stdout.read(sw * sh * 3)
            if len(buf) < sw * sh * 3:
                break
            last = Image.frombytes("RGB", (sw, sh), buf)
            enc.stdin.write(compose(clip, last, n / E.FPS).tobytes()); n += 1
        dec.wait(); print(clip, n)
    setup("B"); bg = grade(E2.geom(last, 14.9))
    for k in range(int(E3.CARD_DUR * E.FPS)):
        enc.stdin.write(E3.cta_card(bg, k / E.FPS).tobytes())
    enc.stdin.close(); enc.wait()


if __name__ == "__main__":
    board(sys.argv[2]) if sys.argv[1] == "board" else render(sys.argv[2])
