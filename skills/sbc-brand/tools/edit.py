"""brand-nat-styles edit for the muscle/blood-sugar reel.
Codes: H10 C6 V3 V6 M6 G6 (+ S2 light SFX).
Usage:
  python3 edit.py board  <out.png>              # storyboard sheet from hi/*.png stills
  python3 edit.py render <src.mp4> <out.mp4>    # full 1080x1920 30fps render (video only, audio muxed separately)
"""
import sys, os, json, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter

HERE = os.path.dirname(os.path.abspath(__file__))
F = lambda n, s: ImageFont.truetype(os.path.join(HERE, "fonts", n), s)
W, H, FPS = 1080, 1920, 30
YELLOW = (255, 122, 26, 255)   # brand orange #FF7A1A
WHITE = (255, 255, 255, 255)
# Safe zone: top 220, bottom 450, sides 35, right 100 below y=1280
X0, X1 = 35, 980
BAND_TOP, BAND_BOT = 1230, 1470

# ---------- timeline (from word timings) ----------
HOOK = (0.0, 2.45)                                   # H10
NAH = (2.54, 3.45)                                   # V3
PHRASES = [                                          # C6: (start, end, white line words w/ times, punch)
    (3.60, 5.45, [("muscle", 3.60), ("is", 3.70)], "METABOLICALLY ACTIVE TISSUE", 3.88),
    (5.60, 8.40, [("one", 5.70), ("of", 5.80), ("the", 5.88), ("biggest", 5.98), ("places", 6.20),
                  ("your", 6.50), ("body", 6.72)], "STORES & USES GLUCOSE", 6.90),
    (8.64, 10.85, [("every", 8.64), ("year", 8.82), ("you", 8.98), ("lose", 9.16), ("muscle", 9.32)],
     "BECAUSE YOU DON'T STRENGTH TRAIN", 9.60),
    (10.98, 13.15, [("you're", 10.98), ("making", 11.06), ("it", 11.20), ("harder", 11.40), ("for", 11.58),
                    ("your", 11.78), ("body", 11.90)], "TO STAY STRONG", 12.08),
]
PAYOFF = (13.20, 14.10)                              # V6


CHIN = [(0, 1065), (2.8, 1080), (4.6, 1010), (7.2, 1020), (9.8, 1010), (11.0, 1184), (12.0, 1278), (13.0, 1305), (13.7, 1410), (14.2, 1415)]
def chin(t):
    return float(np.interp(t, [a for a, _ in CHIN], [b for _, b in CHIN]))


def ease_out_back(x):
    c1, c3 = 1.70158, 2.70158
    x = min(max(x, 0), 1)
    return 1 + c3 * (x - 1) ** 3 + c1 * (x - 1) ** 2


def zoom_at(t):                                      # M6 face-centred zoom
    if NAH[0] <= t < NAH[1]:
        return 1.18                                  # hard punch on the short emphasis line
    if 3.60 <= t < 8.50:
        p = (t - 3.60) / 4.9
        return 1.0 + 0.06 * (1 - (1 - p) ** 2)       # slow push, eases
    if t < NAH[0]:
        return 1.0 + 0.03 * t / NAH[0]
    return 1.0                                       # source already pushes in from ~9 s


FACE = (0.5, 0.27)                                   # face centre (fraction of frame), early shots


def base_frame(src, t):
    """Scale to fill 1080x1920, M6 zoom about the face, G6 grade."""
    sw, sh = src.size
    s = max(W / sw, H / sh)
    img = src.resize((round(sw * s), round(sh * s)), Image.LANCZOS)
    img = img.crop(((img.width - W) // 2, (img.height - H) // 2, (img.width - W) // 2 + W, (img.height - H) // 2 + H))
    z = zoom_at(t)
    if z > 1.0001:
        cw, ch = W / z, H / z
        cx, cy = FACE[0] * W, FACE[1] * H
        l = min(max(cx - cw / 2, 0), W - cw); tp = min(max(cy - ch / 2, 0), H - ch)
        img = img.crop((l, tp, l + cw, tp + ch)).resize((W, H), Image.LANCZOS)
    return grade(img)


_VIG = None
def grade(img):                                      # G6 cool dude editorial
    global _VIG
    a = np.asarray(img).astype(np.float32) / 255.0
    lum = a @ np.array([0.299, 0.587, 0.114], np.float32)
    shadow = np.clip(1 - lum * 1.8, 0, 1)[..., None]
    a = a + shadow * np.array([-0.025, 0.012, 0.03], np.float32)      # teal into shadows
    a = (a - 0.5) * 1.08 + 0.5                                          # a touch of contrast
    if _VIG is None:
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        d = np.sqrt(((xx - W * 0.5) / (W * 0.62)) ** 2 + ((yy - H * 0.36) / (H * 0.62)) ** 2)
        _VIG = (1 - 0.45 * np.clip(d - 0.45, 0, 1) ** 1.4)[..., None].astype(np.float32)
    a = a * _VIG
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))


# ---------- text helpers ----------
def text_layer(lines, font, fill, y, stroke=0, align_center=True):
    """lines: list of str. Returns RGBA layer with soft shadow."""
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(lay)
    cy = y
    boxes = []
    for ln in lines:
        bb = d.textbbox((0, 0), ln, font=font, stroke_width=stroke)
        w, h = bb[2] - bb[0], bb[3] - bb[1]
        x = (X0 + X1) / 2 - w / 2 - bb[0]
        boxes.append((x, cy - bb[1], ln))
        cy += h + int(font.size * 0.18)
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0)); sd = ImageDraw.Draw(sh)
    for x, yy, ln in boxes:
        sd.text((x, yy + 6), ln, font=font, fill=(0, 0, 0, 170), stroke_width=stroke + 2, stroke_fill=(0, 0, 0, 170))
    sh = sh.filter(ImageFilter.GaussianBlur(10))
    for x, yy, ln in boxes:
        d.text((x, yy), ln, font=font, fill=fill, stroke_width=stroke, stroke_fill=(20, 20, 20, 255))
    return Image.alpha_composite(sh, lay), cy


def wrap(text, font, maxw):
    words, lines, cur = text.split(), [], ""
    d = ImageDraw.Draw(Image.new("L", (1, 1)))
    for w_ in words:
        trial = (cur + " " + w_).strip()
        if d.textlength(trial, font=font) <= maxw or not cur:
            cur = trial
        else:
            lines.append(cur); cur = w_
    lines.append(cur)
    return lines


def fit_font(text, name, size, maxw, maxlines=2):
    while size > 30:
        f = F(name, size)
        if len(wrap(text, f, maxw)) <= maxlines:
            return f
        size -= 4
    return F(name, size)


def fade(layer, alpha, blur=0):
    if blur > 0.3:
        layer = layer.filter(ImageFilter.GaussianBlur(blur))
    if alpha < 0.999:
        r, g, b, a = layer.split()
        a = a.point(lambda v: int(v * max(alpha, 0)))
        layer = Image.merge("RGBA", (r, g, b, a))
    return layer


def scale_about(layer, s, cx, cy):
    if abs(s - 1) < 1e-3:
        return layer
    big = layer.resize((round(W * s), round(H * s)), Image.LANCZOS)
    out = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    out.paste(big, (round(cx - cx * s), round(cy - cy * s)), big)
    return out


# ---------- overlays ----------
def overlay(t):
    out = Image.new("RGBA", (W, H), (0, 0, 0, 0))

    # H10 two-weight title (below the chin: headroom is too tight for the safe zone)
    if HOOK[0] <= t < HOOK[1] + 0.3:
        top, y2 = text_layer(["MUSCLE ISN'T"], F("InterTight-800-normal.ttf", 118), WHITE, 1225)
        bot, _ = text_layer(["JUST FOR LOOKS"], F("InstrumentSerif-400-italic.ttf", 112), WHITE, y2 + 4)
        lay = Image.alpha_composite(top, bot)
        a, dy = 1.0, 0
        if t > HOOK[1]:                               # lifts away
            p = (t - HOOK[1]) / 0.3; a, dy = 1 - p, -40 * p
        if dy:
            sh = Image.new("RGBA", (W, H), (0, 0, 0, 0)); sh.paste(lay, (0, int(dy)), lay); lay = sh
        out = Image.alpha_composite(out, fade(lay, a))

    # V3 one chunky word
    if NAH[0] <= t < NAH[1]:
        p = (t - NAH[0]) / 0.18
        s = 0.6 + 0.4 * ease_out_back(p)
        big, y2 = text_layer(["NAH."], F("InterTight-800-normal.ttf", 250), YELLOW, 1190, stroke=6)
        if t >= 2.80:
            small, _ = text_layer(["big dog."], F("Inter-600-normal.ttf", 64), WHITE, y2 - 10)
            big = Image.alpha_composite(big, small)
        a = 1.0 if t < NAH[1] - 0.12 else (NAH[1] - t) / 0.12
        out = Image.alpha_composite(out, fade(scale_about(big, s, (X0 + X1) / 2, 1330), a))

    # C6 white line + yellow punch line, kept below the chin and inside the safe zone
    for st, en, words, punch, pst in PHRASES:
        if not (st <= t < en):
            continue
        top = max(chin(x) for x in np.arange(st, en, 0.1)) + 45   # fixed per phrase, clears the lowest chin
        room = BAND_BOT - top
        wsize = 60 if room >= 220 else 46
        shown = " ".join(w for w, wt in words if wt <= t + 0.02)
        full = " ".join(w for w, _ in words)
        wf = fit_font(full, "Inter-600-normal.ttf", wsize, X1 - X0, 1)
        lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        y_after = top + int(wf.size * 1.15)
        if shown:
            wl, _ = text_layer([shown], wf, WHITE, top)
            lay = Image.alpha_composite(lay, wl)
        if t >= pst:
            prow = BAND_BOT - y_after - 8
            lines = 2 if prow >= 150 else 1
            f = fit_font(punch, "InterTight-800-normal.ttf", min(104, int(prow / (lines * 1.12))), X1 - X0, lines)
            pl, _ = text_layer(wrap(punch, f, X1 - X0), f, YELLOW, y_after + 6)
            dt = t - pst
            pl = fade(pl, min(dt / 0.22, 1), blur=14 * max(0, 1 - dt / 0.22))
            lay = Image.alpha_composite(lay, pl)
        if en - t < 0.15:                             # whole caption blurs out
            k = (en - t) / 0.15; lay = fade(lay, k, blur=10 * (1 - k))
        out = Image.alpha_composite(out, lay)

    # V6 big payoff word: above the head (the close-up leaves no room under the chin)
    if PAYOFF[0] <= t < PAYOFF[1]:
        small, y2 = text_layer(["and manage"], F("Inter-600-normal.ttf", 52), WHITE, 228)
        lay = small
        if t >= 13.42:
            p = (t - 13.42) / 0.2
            f = fit_font("BLOOD SUGAR", "InterTight-800-normal.ttf", 124, X1 - X0, 1)
            big, _ = text_layer(["BLOOD SUGAR"], f, YELLOW, y2 + 4, stroke=5)
            lay = Image.alpha_composite(lay, scale_about(big, 0.7 + 0.3 * ease_out_back(p), (X0 + X1) / 2, y2 + 60))
        out = Image.alpha_composite(out, lay)
    return out


def compose(src, t):
    return Image.alpha_composite(base_frame(src, t).convert("RGBA"), overlay(t)).convert("RGB")


def board(outpath):
    shots = [("1 · HOOK  0.0–2.5s", 1.0, "H10 title · M6 slow push · G6"),
             ("2 · PUNCH  2.5–3.5s", 2.8, "V3 chunky word · M6 118% punch-in"),
             ("3 · SETUP  3.6–5.5s", 4.6, "C6 white line + yellow punch"),
             ("4 · PROOF  5.6–8.4s", 7.2, "C6 · M6 slow push"),
             ("5 · STAKES  8.6–10.9s", 9.8, "C6 · source push-in kept"),
             ("6 · BUILD  11.0–13.2s", 12.0, "C6"),
             ("7 · PAYOFF  13.2–14.1s", 13.7, "V6 big payoff word")]
    tw, th = 360, 640
    sheet = Image.new("RGB", (tw * 4 + 50, (th + 110) * 2 + 20), (24, 24, 24))
    d = ImageDraw.Draw(sheet)
    for i, (label, t, note) in enumerate(shots):
        src = Image.open(os.path.join(HERE, "hi", f"t{t}.png")).convert("RGB")
        fr = compose(src, t).resize((tw, th), Image.LANCZOS)
        x = 10 + (i % 4) * (tw + 10); y = 10 + (i // 4) * (th + 110)
        sheet.paste(fr, (x, y))
        d.text((x, y + th + 10), label, font=F("InterTight-800-normal.ttf", 26), fill=(255, 255, 255))
        d.text((x, y + th + 48), note, font=F("Inter-500-normal.ttf", 21), fill=(190, 190, 190))
    # legend tile
    x, y = 10 + 3 * (tw + 10), 10 + (th + 110)
    leg = ["CODES", "H10  Two-weight title", "C6   White line + yellow punch", "V3   One chunky word",
           "V6   Big payoff word", "M6   Face-centred zoom", "G6   Cool dude editorial", "S2   Light SFX (3 hits)",
           "", "1080x1920 · 30 fps · 14.1 s", "Safe zone respected;", "nothing over the face."]
    for j, ln in enumerate(leg):
        d.text((x + 10, y + 20 + j * 42), ln, font=F("InterTight-800-normal.ttf" if j == 0 else "Inter-500-normal.ttf", 28 if j == 0 else 23), fill=(255, 210, 63) if j == 0 else (230, 230, 230))
    sheet.save(outpath, quality=92)


def render(src_path, out_path):
    probe = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height",
                            "-of", "csv=p=0", src_path], capture_output=True, text=True).stdout.strip().split(",")
    sw, sh = int(probe[0]), int(probe[1])
    dec = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src_path, "-vf", f"fps={FPS}", "-f", "rawvideo",
                            "-pix_fmt", "rgb24", "-"], stdout=subprocess.PIPE)
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}",
                            "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "17",
                            "-pix_fmt", "yuv420p", out_path], stdin=subprocess.PIPE)
    n = 0
    while True:
        buf = dec.stdout.read(sw * sh * 3)
        if len(buf) < sw * sh * 3:
            break
        src = Image.frombytes("RGB", (sw, sh), buf)
        enc.stdin.write(compose(src, n / FPS).tobytes()); n += 1
    enc.stdin.close(); enc.wait(); dec.wait()
    print("frames", n)


if __name__ == "__main__":
    if sys.argv[1] == "board":
        board(sys.argv[2])
    else:
        render(sys.argv[2], sys.argv[3])
