"""v2: text behind head + B-roll.  Codes: H1 C6 L2 B10 X17 G6 (+M6 zoom, S2 light SFX).
  python3 edit2.py board <out.jpg>
  python3 edit2.py render <src.mp4> <out.mp4> [broll.mp4]
"""
import sys, os, math, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import edit as E
from edit import W, H, F, YELLOW, WHITE, X0, X1, text_layer, wrap, fit_font, fade, scale_about, ease_out_back, grade, chin

CAPTION_COLOR = YELLOW          # colour of C6 punch lines (brand rule: white)
_SESSION = None
def person_mask(src):
    """Soft person mask at source resolution (rembg u2net_human_seg, MIT)."""
    global _SESSION
    from rembg import new_session, remove
    if _SESSION is None:
        _SESSION = new_session("u2net_human_seg")
    return remove(src, session=_SESSION, only_mask=True).filter(ImageFilter.GaussianBlur(1.2))


def geom(img, t, resample=Image.LANCZOS):
    """Same scale / crop / M6 zoom as edit.base_frame, for any image (frame or mask)."""
    sw, sh = img.size
    s = max(W / sw, H / sh)
    img = img.resize((round(sw * s), round(sh * s)), resample)
    l, tp = (img.width - W) // 2, (img.height - H) // 2
    img = img.crop((l, tp, l + W, tp + H))
    z = E.zoom_at(t)
    if z > 1.0001:
        cw, ch = W / z, H / z
        cx, cy = E.FACE[0] * W, E.FACE[1] * H
        l = min(max(cx - cw / 2, 0), W - cw); tp = min(max(cy - ch / 2, 0), H - ch)
        img = img.crop((l, tp, l + cw, tp + ch)).resize((W, H), resample)
    return img


# ---------- timeline ----------
HOOK = (0.0, 2.45)              # H1 title behind head
SPLIT_DIAGRAM = (5.60, 8.45)    # L2 + B10
SPLIT_BROLL = (99.0, 99.0)      # option 3: no B-roll clip, section 5 stays on presenter
GLASS = (3.60, 5.45)            # X17 glass word behind head
PAYOFF = (13.20, 14.10)         # V6 big payoff word above head
PHRASES = [
    (2.54, 3.45, [("nah,", 2.54)], "BIG DOG.", 2.80),
    (3.60, 5.45, [("muscle", 3.60), ("is", 3.70)], "METABOLICALLY ACTIVE TISSUE", 3.88),
    (5.60, 8.45, [("one", 5.70), ("of", 5.80), ("the", 5.88), ("biggest", 5.98), ("places", 6.20),
                  ("your", 6.50), ("body", 6.72)], "STORES & USES GLUCOSE", 6.90),
    (8.64, 10.90, [("every", 8.64), ("year", 8.82), ("you", 8.98), ("lose", 9.16), ("muscle", 9.32)],
     "BECAUSE YOU DON'T STRENGTH TRAIN", 9.60),
    (10.98, 13.15, [("you're", 10.98), ("making", 11.06), ("it", 11.20), ("harder", 11.40), ("for", 11.58),
                    ("your", 11.78), ("body", 11.90)], "TO STAY STRONG", 12.08),
]
SPLIT_Y = 960                   # top panel 0..960, presenter 960..1920
ESPRESSO = (43, 26, 14, 255)


def c6(t, phrases, top_fn, bot):
    """C6 caption: white line reveals per word, yellow punch blurs in. top_fn(st,en)->y."""
    out = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    for st, en, words, punch, pst in phrases:
        if not (st <= t < en):
            continue
        top = top_fn(st, en)
        room = bot - top
        wsize = 60 if room >= 220 else 46
        full = " ".join(w for w, _ in words)
        shown = " ".join(w for w, wt in words if wt <= t + 0.02)
        wf = fit_font(full, "Inter-600-normal.ttf", wsize, X1 - X0, 1)
        lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        y_after = top + int(wf.size * 1.15)
        if shown:
            lay = Image.alpha_composite(lay, text_layer([shown], wf, WHITE, top)[0])
        if t >= pst:
            prow = bot - y_after - 8
            lines = 2 if prow >= 150 else 1
            f = fit_font(punch, "InterTight-800-normal.ttf", min(104, int(prow / (lines * 1.12))), X1 - X0, lines)
            pl = text_layer(wrap(punch, f, X1 - X0), f, CAPTION_COLOR, y_after + 6)[0]
            dt = t - pst
            lay = Image.alpha_composite(lay, fade(pl, min(dt / 0.22, 1), blur=14 * max(0, 1 - dt / 0.22)))
        if en - t < 0.15:
            k = (en - t) / 0.15; lay = fade(lay, k, blur=10 * (1 - k))
        out = Image.alpha_composite(out, lay)
    return out


# ---------- H1: chunky title behind head ----------
def h1_layer(t):
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    small = text_layer(["muscle isn't just for"], F("InstrumentSerif-400-italic.ttf", 78), WHITE, 232)[0]
    f = F("InterTight-800-normal.ttf", 300)
    big = text_layer(["LOOKS"], f, YELLOW, 300, stroke=12)[0]
    # espresso outline: redraw stroke colour
    p = min(t / 0.25, 1)
    big = scale_about(big, 0.85 + 0.15 * ease_out_back(p), W / 2, 420)
    lay = Image.alpha_composite(lay, big)
    lay = Image.alpha_composite(lay, small)
    a = 1.0 if t < HOOK[1] - 0.15 else max(0, (HOOK[1] + 0.15 - t) / 0.3)
    return fade(lay, a)


# ---------- X17: frosted-glass word behind head ----------
def x17_layer(t, bg):
    p = min((t - GLASS[0]) / 0.3, 1)
    if t > GLASS[1] - 0.2:
        p = max(0, (GLASS[1] - t) / 0.2)
    size = 290
    while ImageDraw.Draw(Image.new("L", (1, 1))).textlength("MUSCLE", font=F("InterTight-800-normal.ttf", size)) > X1 - X0 - 30:
        size -= 6
    f = F("InterTight-800-normal.ttf", size)
    m = Image.new("L", (W, H), 0); d = ImageDraw.Draw(m)
    lines = ["MUSCLE"]
    y = 240
    for ln in lines:
        bb = d.textbbox((0, 0), ln, font=f)
        d.text(((X0 + X1 - (bb[2] - bb[0])) / 2 - bb[0], y - bb[1]), ln, font=f, fill=255)
        y += (bb[3] - bb[1]) + 28
    m = scale_about(m.convert("RGBA"), 0.9 + 0.1 * ease_out_back(p), W / 2, 420).split()[3] if False else m
    frosted = bg.filter(ImageFilter.GaussianBlur(18))
    frosted = Image.blend(frosted, Image.new("RGB", (W, H), (240, 248, 250)), 0.62)
    glass = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    glass.paste(frosted, (0, 0), m)
    edge = m.filter(ImageFilter.FIND_EDGES).filter(ImageFilter.GaussianBlur(1.5))
    rim = Image.new("RGBA", (W, H), (255, 255, 255, 0)); rim.putalpha(edge.point(lambda v: min(255, v * 5)))
    shadow = Image.new("RGBA", (W, H), (0, 0, 0, 0)); shadow.putalpha(m.filter(ImageFilter.GaussianBlur(16)).point(lambda v: v * 0.45))
    shadow = Image.alpha_composite(Image.new("RGBA", (W, H), (0, 0, 0, 0)), shadow)
    lay = Image.alpha_composite(shadow, glass); lay = Image.alpha_composite(lay, rim)
    return fade(lay, p)


# ---------- B10: glucose -> muscle diagram (top panel) ----------
def hexagon(d, cx, cy, r, fill, outline):
    pts = [(cx + r * math.cos(math.radians(60 * i + 30)), cy + r * math.sin(math.radians(60 * i + 30))) for i in range(6)]
    d.polygon(pts, fill=fill, outline=outline, width=5)


def b10_panel(t):
    pnl = Image.new("RGB", (W, SPLIT_Y), (16, 30, 34))
    g = Image.new("RGBA", (W, SPLIT_Y), (0, 0, 0, 0)); d = ImageDraw.Draw(g)
    # soft vignette glow
    for r in range(520, 0, -40):
        d.ellipse([W / 2 - r, 495 - r * 0.6, W / 2 + r, 495 + r * 0.6], fill=(30, 70, 74, 14))
    pnl = Image.alpha_composite(pnl.convert("RGBA"), g.filter(ImageFilter.GaussianBlur(30)))
    d = ImageDraw.Draw(pnl)
    d.text((W / 2, 262), "WHERE GLUCOSE GOES", font=F("InterTight-800-normal.ttf", 54), fill=(255, 255, 255), anchor="mm")
    # muscle: rounded capsule with fibre lines, glows as glucose arrives
    lt = t - SPLIT_DIAGRAM[0]
    absorbed = min(max((t - 6.9) / 1.3, 0), 1)
    mx0, my0, mx1, my1 = 560, 380, 960, 610
    glow = Image.new("RGBA", pnl.size, (0, 0, 0, 0)); gd = ImageDraw.Draw(glow)
    gd.rounded_rectangle([mx0 - 30, my0 - 30, mx1 + 30, my1 + 30], radius=150, fill=(255, 122, 26, int(150 * absorbed)))
    pnl = Image.alpha_composite(pnl, glow.filter(ImageFilter.GaussianBlur(28)))
    d = ImageDraw.Draw(pnl)
    d.rounded_rectangle([mx0, my0, mx1, my1], radius=130, fill=(178, 72, 62), outline=(250, 230, 220), width=6)
    for i in range(4):
        y = my0 + 50 + i * 42
        d.arc([mx0 + 40, y - 30, mx1 - 40, y + 30], 200, 340, fill=(230, 140, 125), width=5)
    d.text(((mx0 + mx1) / 2, my1 + 45), "MUSCLE", font=F("InterTight-800-normal.ttf", 44), fill=(255, 255, 255), anchor="mm")
    # glucose stream from the left (bloodstream) into the muscle
    d.text((205, my1 + 45), "BLOOD", font=F("InterTight-800-normal.ttf", 44), fill=(255, 255, 255), anchor="mm")
    d.rounded_rectangle([90, my0 + 60, 320, my1 - 60], radius=60, outline=(200, 80, 80), width=6)
    for k in range(7):
        ph = (lt * 0.55 + k / 7) % 1
        if t < 6.9 and ph > 0.35:      # before "stores", molecules wait in the blood
            ph = 0.05 + (k % 3) * 0.1
        x = 140 + ph * (mx0 + 120 - 140)
        y = (my0 + my1) / 2 + 55 * math.sin(k * 1.7 + lt * 2)
        if x > mx0 + 90:
            continue
        hexagon(d, x, y, 26, (255, 122, 26), (90, 60, 10))
    # arrow
    d.line([(345, (my0 + my1) / 2), (535, (my0 + my1) / 2)], fill=(255, 255, 255), width=6)
    d.polygon([(535, (my0 + my1) / 2 - 16), (560, (my0 + my1) / 2), (535, (my0 + my1) / 2 + 16)], fill=(255, 255, 255))
    hexagon(d, 410, 330, 18, (255, 122, 26), (90, 60, 10))
    d.text((440, 330), "= glucose", font=F("Inter-600-normal.ttf", 36), fill=(230, 230, 230), anchor="lm")
    return pnl.convert("RGB")


def broll_placeholder(t):
    pnl = Image.new("RGB", (W, SPLIT_Y), (22, 22, 24)); d = ImageDraw.Draw(pnl)
    for x in range(40, W - 40, 40):
        d.line([(x, 230), (x + 20, 230)], fill=(255, 122, 26), width=4); d.line([(x, 880), (x + 20, 880)], fill=(255, 122, 26), width=4)
    for y in range(230, 880, 40):
        d.line([(40, y), (40, y + 20)], fill=(255, 122, 26), width=4); d.line([(W - 40, y), (W - 40, y + 20)], fill=(255, 122, 26), width=4)
    d.text((W / 2, 400), "B-ROLL SLOT", font=F("InterTight-800-normal.ttf", 70), fill=(255, 122, 26), anchor="mm")
    d.text((W / 2, 480), "you lifting / strength training", font=F("Inter-600-normal.ttf", 40), fill=(230, 230, 230), anchor="mm")
    d.text((W / 2, 535), "your clip  ·  or Higgsfield AI clip of you", font=F("Inter-500-normal.ttf", 34), fill=(160, 160, 160), anchor="mm")
    return pnl


_BROLL = None
def broll_panel(t, broll_frames):
    if not broll_frames:
        return broll_placeholder(t)
    i = min(int((t - SPLIT_BROLL[0]) * E.FPS), len(broll_frames) - 1)
    return broll_frames[i]


def presenter_half(full):
    """Bottom half of L2: face-centred crop of the graded presenter frame."""
    cy = E.FACE[1] * H + 260
    top = int(min(max(cy - SPLIT_Y / 2, 0), H - SPLIT_Y))
    return full.crop((0, top, W, top + SPLIT_Y))


# ---------- compose ----------
def compose(src, t, mask_src=None, broll_frames=None):
    full = grade(geom(src, t))
    split = SPLIT_DIAGRAM[0] <= t < SPLIT_DIAGRAM[1] or SPLIT_BROLL[0] <= t < SPLIT_BROLL[1]
    if split:
        top = b10_panel(t) if t < SPLIT_DIAGRAM[1] else broll_panel(t, broll_frames)
        frame = Image.new("RGB", (W, H)); frame.paste(top, (0, 0)); frame.paste(presenter_half(full), (0, SPLIT_Y))
        d = ImageDraw.Draw(frame); d.line([(0, SPLIT_Y), (W, SPLIT_Y)], fill=(255, 122, 26), width=4)
        cap = c6(t, PHRASES, lambda st, en: 730, 950)     # captions sit low in the top panel
        return Image.alpha_composite(frame.convert("RGBA"), cap).convert("RGB")

    behind = None
    if HOOK[0] <= t < HOOK[1] + 0.15:
        behind = h1_layer(t)
    elif GLASS[0] <= t < GLASS[1]:
        behind = x17_layer(t, full)
    if behind is not None:
        m = geom(mask_src if mask_src is not None else person_mask(src), t, Image.BILINEAR)
        bgtext = Image.alpha_composite(full.convert("RGBA"), behind)
        full = Image.composite(full.convert("RGBA"), bgtext, m).convert("RGB")
    cap = c6(t, PHRASES, lambda st, en: max(chin(x) for x in np.arange(st, en, 0.1)) + 45, E.BAND_BOT)
    out = Image.alpha_composite(full.convert("RGBA"), cap)
    if PAYOFF[0] <= t < PAYOFF[1]:                   # V6 above the head (close-up leaves no room below)
        small, y2 = text_layer(["and manage"], F("Inter-600-normal.ttf", 52), WHITE, 228)
        out = Image.alpha_composite(out, small)
        if t >= 13.42:
            p = (t - 13.42) / 0.2
            f = fit_font("BLOOD SUGAR", "InterTight-800-normal.ttf", 124, X1 - X0, 1)
            big = text_layer(["BLOOD SUGAR"], f, YELLOW, y2 + 4, stroke=5)[0]
            out = Image.alpha_composite(out, scale_about(big, 0.7 + 0.3 * ease_out_back(p), W / 2, y2 + 60))
    return out.convert("RGB")


def board(outpath):
    shots = [("1 · HOOK  0–2.5s", 1.0, "H1 title behind head"),
             ("2 · PUNCH  2.5–3.5s", 2.8, "C6 · M6 punch-in"),
             ("3 · SETUP  3.6–5.5s", 4.6, "X17 glass word behind head · C6"),
             ("4 · EXPLAIN  5.6–8.4s", 7.2, "L2 split · B10 diagram"),
             ("5 · STAKES  8.6–10.9s", 9.8, "L2 split · B-ROLL slot"),
             ("6 · BUILD  11.0–13.2s", 12.0, "C6 breather on you"),
             ("7 · PAYOFF  13.2–14.1s", 13.7, "V6 big payoff word above head")]
    tw, th = 360, 640
    sheet = Image.new("RGB", (tw * 4 + 50, (th + 110) * 2 + 20), (24, 24, 24))
    d = ImageDraw.Draw(sheet)
    for i, (label, t, note) in enumerate(shots):
        src = Image.open(os.path.join(E.HERE, "hi", f"t{t}.png")).convert("RGB")
        fr = compose(src, t).resize((tw, th), Image.LANCZOS)
        x = 10 + (i % 4) * (tw + 10); y = 10 + (i // 4) * (th + 110)
        sheet.paste(fr, (x, y))
        d.text((x, y + th + 10), label, font=F("InterTight-800-normal.ttf", 26), fill=(255, 255, 255))
        d.text((x, y + th + 48), note, font=F("Inter-500-normal.ttf", 21), fill=(190, 190, 190))
    x, y = 10 + 3 * (tw + 10), 10 + (th + 110)
    leg = ["CODES", "H1   Chunky title behind head", "C6   White line + yellow punch", "L2   Split screen",
           "B10  Concept diagram", "X17  Glass type behind head", "V6   Big payoff word",
           "G6 grade · M6 zoom · S2 SFX", "", "Yellow box = B-roll slot", "(your clip or Higgsfield AI)"]
    for j, ln in enumerate(leg):
        d.text((x + 10, y + 20 + j * 42), ln, font=F("InterTight-800-normal.ttf" if j == 0 else "Inter-500-normal.ttf", 28 if j == 0 else 23),
               fill=(255, 122, 26) if j in (0, 10) else (230, 230, 230))
    sheet.save(outpath, quality=92)


def load_broll(path):
    if not path:
        return None
    n = int((SPLIT_BROLL[1] - SPLIT_BROLL[0]) * E.FPS) + 2
    raw = subprocess.run(["ffmpeg", "-v", "error", "-i", path, "-vf",
                          f"fps={E.FPS},scale={W}:{SPLIT_Y}:force_original_aspect_ratio=increase,crop={W}:{SPLIT_Y}",
                          "-frames:v", str(n), "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    fs = W * SPLIT_Y * 3
    return [grade_panel(Image.frombytes("RGB", (W, SPLIT_Y), raw[i:i + fs])) for i in range(0, len(raw) - fs + 1, fs)]


def grade_panel(img):
    full = Image.new("RGB", (W, H)); full.paste(img, (0, 0))
    return grade(full).crop((0, 0, W, SPLIT_Y))


def render(src_path, out_path, broll_path=None):
    broll = load_broll(broll_path)
    sw, sh = map(int, subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries",
                                      "stream=width,height", "-of", "csv=p=0", src_path], capture_output=True, text=True).stdout.strip().split(","))
    dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src_path, "-vf", f"fps={E.FPS}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(E.FPS), "-i", "-",
                            "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", out_path], stdin=subprocess.PIPE)
    n = 0
    while True:
        buf = dec.stdout.read(sw * sh * 3)
        if len(buf) < sw * sh * 3:
            break
        src = Image.frombytes("RGB", (sw, sh), buf); t = n / E.FPS
        need_mask = (HOOK[0] <= t < HOOK[1] + 0.15) or (GLASS[0] <= t < GLASS[1])
        enc.stdin.write(compose(src, t, person_mask(src) if need_mask else None, broll).tobytes()); n += 1
    enc.stdin.close(); enc.wait(); dec.wait()
    print("frames", n)


if __name__ == "__main__":
    if sys.argv[1] == "board":
        board(sys.argv[2])
    else:
        render(sys.argv[2], sys.argv[3], sys.argv[4] if len(sys.argv) > 4 else None)
