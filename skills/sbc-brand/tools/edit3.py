"""Part 2 (clip 2) + CTA end card, same look as v002 (brand orange).
Codes on this part: C6, L2 + X7-style checklist, V17 comment CTA plate, G6, M6.
  python3 edit3.py board <out.jpg>
  python3 edit3.py render <clip2.mp4> <out_part2.mp4> <out_card.mp4>
"""
import sys, os, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import edit as E
import edit2 as E2
from edit import W, H, F, YELLOW as ORANGE, WHITE, X0, X1, text_layer, fade, scale_about, ease_out_back, grade

# ---- clip-2 framing ----
def zoom2(t):
    return 1.12 if t < 1.6 else 1.0          # M6 punch on "put you on game"
E.zoom_at = zoom2
E.FACE = (0.5, 0.16)
CHIN2 = [(0, 660), (7.4, 660), (7.6, 1380), (14.2, 1380)]
def chin2(t):
    return float(np.interp(t, [a for a, _ in CHIN2], [b for _, b in CHIN2]))

SPLIT = (6.60, 14.10)
PHRASES = [
    (0.00, 1.60, [("now", 0.0), ("let", 0.22), ("me", 0.34), ("put", 0.44), ("you", 0.60)], "ON GAME.", 0.74),
    (1.74, 4.20, [("the", 1.74), ("people", 1.78), ("who", 2.02), ("age", 2.20), ("the", 2.40), ("best", 2.60)],
     "DON'T JUST LOSE WEIGHT", 2.88),
    (4.34, 6.55, [("they", 4.34), ("fight", 4.46), ("to", 4.76)], "KEEP & BUILD MUSCLE", 4.98),
]
CHECKS = [("Strength", 7.42), ("Independence", 8.22), ("Insulin sensitivity", 9.90)]
PLUS = [("Healthy eating", 11.98), ("Consistent training", 12.98)]


def check_panel(t):
    pnl = Image.new("RGBA", (W, E2.SPLIT_Y), (16, 26, 30, 255)); d = ImageDraw.Draw(pnl)
    d.text((W / 2, 262), "MORE MUSCLE =", font=F("InterTight-800-normal.ttf", 64), fill=WHITE, anchor="mm")
    y = 345
    for label, ts in CHECKS:
        on = t >= ts
        p = min(max((t - ts) / 0.18, 0), 1)
        d.rounded_rectangle([170, y, 910, y + 78], radius=22, fill=(24, 34, 38, 255) if not on else (38, 52, 58, 255),
                            outline=(255, 122, 26, 255) if on else (90, 100, 104, 255), width=3)
        cx, cy = 222, y + 39
        d.ellipse([cx - 24, cy - 24, cx + 24, cy + 24], fill=(255, 122, 26, 255) if (on and p > 0.3) else (24, 34, 38, 255),
                  outline=(255, 122, 26, 255) if on else (90, 100, 104, 255), width=4)
        if on:
            d.line([(cx - 11, cy + 1), (cx - 3, cy + 10), (cx + 13, cy - 10)], fill=(255, 255, 255, 255), width=6)
        d.text((272, cy), label, font=F("InterTight-800-normal.ttf", 48), fill=WHITE if on else (120, 130, 134, 255), anchor="lm")
        y += 98
    if t >= 11.16:                                    # "when combined with…"
        d.text((W / 2, y + 30), "when combined with", font=F("Inter-600-normal.ttf", 40), fill=(220, 220, 220, 255), anchor="mm")
        xs = [300, 780]
        for (label, ts), x in zip(PLUS, xs):
            if t >= ts:
                p = min((t - ts) / 0.2, 1)
                chip = Image.new("RGBA", pnl.size, (0, 0, 0, 0)); cd = ImageDraw.Draw(chip)
                cd.rounded_rectangle([x - 215, y + 70, x + 215, y + 140], radius=35, fill=(255, 122, 26, 255))
                cd.text((x, y + 105), "+ " + label, font=F("InterTight-800-normal.ttf", 36), fill=WHITE, anchor="mm")
                pnl = Image.alpha_composite(pnl, fade(scale_about_panel(chip, 0.8 + 0.2 * ease_out_back(p), x, y + 105), p))
                d = ImageDraw.Draw(pnl)
    return pnl.convert("RGB")


def scale_about_panel(layer, s, cx, cy):
    big = layer.resize((round(layer.width * s), round(layer.height * s)), Image.LANCZOS)
    out = Image.new("RGBA", layer.size, (0, 0, 0, 0))
    out.paste(big, (round(cx - cx * s), round(cy - cy * s)), big)
    return out


def presenter_half(full, t):
    cy = 560 if t < 7.5 else 760                      # wide shot vs extreme close-up
    top = int(min(max(cy - E2.SPLIT_Y / 2, 0), H - E2.SPLIT_Y))
    return full.crop((0, top, W, top + E2.SPLIT_Y))


def compose(src, t):
    full = grade(E2.geom(src, t))
    if SPLIT[0] <= t < SPLIT[1]:
        frame = Image.new("RGB", (W, H)); frame.paste(check_panel(t), (0, 0)); frame.paste(presenter_half(full, t), (0, E2.SPLIT_Y))
        ImageDraw.Draw(frame).line([(0, E2.SPLIT_Y), (W, E2.SPLIT_Y)], fill=(255, 122, 26), width=4)
        return frame
    cap = E2.c6(t, PHRASES, lambda st, en: max(1150, max(chin2(x) for x in np.arange(st, en, 0.1)) + 45), E.BAND_BOT)
    return Image.alpha_composite(full.convert("RGBA"), cap).convert("RGB")


# ---- V17 comment CTA end card ----
CARD_DUR = 2.8
def cta_card(bg, t):
    """bg: last graded frame (RGB). t: 0..CARD_DUR."""
    base = bg.filter(ImageFilter.GaussianBlur(22))
    base = Image.blend(base, Image.new("RGB", (W, H), (10, 14, 16)), 0.45).convert("RGBA")
    d = ImageDraw.Draw(base)
    # brand line up top
    d.text((W / 2, 300), "SBC", font=F("InterTight-800-normal.ttf", 120), fill=ORANGE, anchor="mm")
    d.text((W / 2, 390), "STRONGER BY CHOICE", font=F("InterTight-800-normal.ttf", 52), fill=WHITE, anchor="mm")
    d.text((W / 2, 455), "for 40+  ·  lose fat  ·  build muscle  ·  control blood sugar", font=F("Inter-500-normal.ttf", 33), fill=(215, 215, 215, 255), anchor="mm")
    # the plate: white card with orange ring
    p = min(t / 0.25, 1)
    card = Image.new("RGBA", (W, H), (0, 0, 0, 0)); cd = ImageDraw.Draw(card)
    cx0, cy0, cx1, cy1 = 110, 640, 970, 1150
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle([cx0, cy0 + 18, cx1, cy1 + 18], 56, fill=(0, 0, 0, 150))
    card = Image.alpha_composite(card, sh.filter(ImageFilter.GaussianBlur(24))); cd = ImageDraw.Draw(card)
    cd.rounded_rectangle([cx0, cy0, cx1, cy1], 56, fill=(255, 255, 255, 255))
    cd.ellipse([cx0 + 50, cy0 + 50, cx0 + 150, cy0 + 150], outline=ORANGE, width=9)
    cd.text((cx0 + 100, cy0 + 100), "💬" if False else "SBC", font=F("InterTight-800-normal.ttf", 30), fill=ORANGE, anchor="mm")
    typed = "Comment"[:max(0, int((t - 0.3) / 0.07))]
    cd.text((cx0 + 180, cy0 + 100), typed, font=F("InterTight-800-normal.ttf", 64), fill=(25, 25, 25, 255), anchor="lm")
    if t >= 0.85:
        q = min((t - 0.85) / 0.22, 1)
        word = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(word).text(((cx0 + cx1) / 2, cy0 + 285), "PLATE", font=F("InterTight-800-normal.ttf", 190), fill=ORANGE, anchor="mm")
        card = Image.alpha_composite(card, scale_about(word, 0.6 + 0.4 * ease_out_back(q), (cx0 + cx1) / 2, cy0 + 285))
        cd = ImageDraw.Draw(card)
    if t >= 1.3:
        cd.text(((cx0 + cx1) / 2, cy1 - 70), "& I'll DM you the free guide", font=F("Inter-600-normal.ttf", 44), fill=(60, 60, 60, 255), anchor="mm")
    card = scale_about(card, 0.85 + 0.15 * ease_out_back(p), W / 2, (cy0 + cy1) / 2)
    return Image.alpha_composite(base, fade(card, p)).convert("RGB")


def board(outpath):
    V2 = sys.argv[3] if len(sys.argv) > 3 else None
    shots = [("8 · GAME  14.0–15.6s", 0.8, "C6 · M6 punch-in"),
             ("9 · AGE WELL  15.8–18.2s", 3.2, "C6 white + orange"),
             ("10 · BUILD  18.4–20.6s", 5.4, "C6"),
             ("11 · BENEFITS  20.7–24s", 10.2, "L2 split · checklist ticks"),
             ("12 · COMBINED  24–28.1s", 13.4, "L2 · + eating / + training chips"),
             ("13 · CTA  28.1–30.9s", None, "V17 comment plate: PLATE")]
    tw, th = 360, 640
    sheet = Image.new("RGB", (tw * 3 + 40, (th + 110) * 2 + 20), (24, 24, 24)); d = ImageDraw.Draw(sheet)
    last = None
    for i, (label, t, note) in enumerate(shots):
        if t is not None:
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", str(t), "-i", V2, "-frames:v", "1", "/tmp/_f.png"])
            fr = compose(Image.open("/tmp/_f.png").convert("RGB"), t)
        else:
            subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", "13.9", "-i", V2, "-frames:v", "1", "/tmp/_f.png"])
            fr = cta_card(grade(E2.geom(Image.open("/tmp/_f.png").convert("RGB"), 13.9)), 2.0)
        x = 10 + (i % 3) * (tw + 10); y = 10 + (i // 3) * (th + 110)
        sheet.paste(fr.resize((tw, th), Image.LANCZOS), (x, y))
        d.text((x, y + th + 10), label, font=F("InterTight-800-normal.ttf", 26), fill=(255, 255, 255))
        d.text((x, y + th + 48), note, font=F("Inter-500-normal.ttf", 21), fill=(190, 190, 190))
    sheet.save(outpath, quality=92)


def render(src_path, out_part, out_card):
    sw, sh = map(int, subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height",
                                      "-of", "csv=p=0", src_path], capture_output=True, text=True).stdout.strip().split(","))
    dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src_path, "-vf", f"fps={E.FPS}", "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
    enc_args = lambda out: ["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(E.FPS), "-i", "-",
                            "-c:v", "libx264", "-preset", "medium", "-crf", "17", "-pix_fmt", "yuv420p", out]
    enc = subprocess.Popen(enc_args(out_part), stdin=subprocess.PIPE)
    n, last_src = 0, None
    while True:
        buf = dec.stdout.read(sw * sh * 3)
        if len(buf) < sw * sh * 3:
            break
        last_src = Image.frombytes("RGB", (sw, sh), buf)
        enc.stdin.write(compose(last_src, n / E.FPS).tobytes()); n += 1
    enc.stdin.close(); enc.wait(); dec.wait()
    bg = grade(E2.geom(last_src, 13.9))
    enc = subprocess.Popen(enc_args(out_card), stdin=subprocess.PIPE)
    for k in range(int(CARD_DUR * E.FPS)):
        enc.stdin.write(cta_card(bg, k / E.FPS).tobytes())
    enc.stdin.close(); enc.wait()
    print("frames", n, "+ card", int(CARD_DUR * E.FPS))


if __name__ == "__main__":
    if sys.argv[1] == "board":
        board(sys.argv[2])
    else:
        render(sys.argv[2], sys.argv[3], sys.argv[4])
