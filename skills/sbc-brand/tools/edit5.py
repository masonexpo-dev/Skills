"""XCLIMB + Strength promo (Xcore Studios). Three iPhone clips -> one 30 s reel, text-led selling.
Metaphor: OIL CHANGE (Sunday class = your body's weekly tune-up).  CTA: Comment FREE for a guest pass.
  python3 edit5.py board <out.jpg>
  python3 edit5.py render <out_video.mp4>
"""
import sys, os, math, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import edit as E
from edit import W, H, F, X0, X1, text_layer, fade, scale_about, ease_out_back, wrap, fit_font

UP = "/root/.claude/uploads/5a17e0a8-070f-56eb-b09b-8fce569efd5b/"
CLIPS = {1: UP + "066c5637-IMG_1463.mov", 2: UP + "fed01312-IMG_1408.mov", 3: UP + "87c98b18-IMG_1401.mov"}
FPS = 30
OR = (255, 122, 26, 255)
WHITE = (255, 255, 255, 255)
PANEL = (14, 22, 24, 235)

# (clip, src_start, duration, section)
SEGS = [
    (1, 0.0, 4.0, "hook"),        # class overhead holds
    (3, 0.0, 5.0, "schedule"),    # walk-through of the room
    (2, 0.3, 6.5, "oil"),         # coach close-up, split with oil-change gauge
    (1, 4.2, 5.0, "benefits"),    # class montage + checklist
    (3, 5.0, 3.0, "benefits"),
    (2, 6.8, 3.5, "sunday"),      # coach energy, big word
]
CTA_DUR = 3.0
T_STARTS = np.cumsum([0] + [d for _, _, d, _ in SEGS]).tolist()
TOTAL = T_STARTS[-1] + CTA_DUR


def seg_index(T):
    for i in range(len(SEGS)):
        if T_STARTS[i] <= T < T_STARTS[i + 1]:
            return i
    return None


def section_bounds(name):
    idx = [i for i, s in enumerate(SEGS) if s[3] == name]
    return T_STARTS[idx[0]], T_STARTS[idx[-1] + 1]


# ---------- look: neutralise the green studio light, light contrast + vignette ----------
_VIG = None
def grade_x(img):
    global _VIG
    a = np.asarray(img).astype(np.float32) / 255.0
    a = a * np.array([1.07, 0.90, 1.00], np.float32)          # pull green, warm skin back
    a = np.clip(a, 0, 1) ** 0.82                                # lift shadows (phone footage is dark)
    lum = a @ np.array([0.299, 0.587, 0.114], np.float32)
    a = lum[..., None] + (a - lum[..., None]) * 0.85            # slightly calmer saturation
    a = (a - 0.5) * 1.10 + 0.52
    if _VIG is None:
        yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
        d = np.sqrt(((xx - W / 2) / (W * 0.65)) ** 2 + ((yy - H * 0.45) / (H * 0.65)) ** 2)
        _VIG = (1 - 0.4 * np.clip(d - 0.5, 0, 1) ** 1.3)[..., None].astype(np.float32)
    return Image.fromarray((np.clip(a * _VIG, 0, 1) * 255).astype(np.uint8))


# ---------- overlays ----------
def card(x0, y0, x1, y1, fill=PANEL, r=36):
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle([x0, y0 + 14, x1, y1 + 14], r, fill=(0, 0, 0, 120))
    lay = Image.alpha_composite(lay, sh.filter(ImageFilter.GaussianBlur(18)))
    ImageDraw.Draw(lay).rounded_rectangle([x0, y0, x1, y1], r, fill=fill)
    return lay


def pop(layer, t, t0, cx, cy, dur=0.22):
    p = min(max((t - t0) / dur, 0), 1)
    return fade(scale_about(layer, 0.8 + 0.2 * ease_out_back(p), cx, cy), p)


def caption(T, small, start, end):
    """White spoken-cue caption (brand rule: captions are white)."""
    if not (start <= T < end):
        return None
    lay = text_layer([small], F("InterTight-800-normal.ttf", 64), WHITE, 1330)[0]
    a = min((T - start) / 0.15, 1, (end - T) / 0.15)
    return fade(lay, a)


def hook(T):
    s0, s1 = section_bounds("hook")
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sm = text_layer(["your body's weekly"], F("InstrumentSerif-400-italic.ttf", 84), WHITE, 1150)[0]
    big = text_layer(["OIL CHANGE"], fit_font("OIL CHANGE", "InterTight-800-normal.ttf", 190, X1 - X0, 1), WHITE, 1250, stroke=6)[0]
    lay = Image.alpha_composite(lay, pop(sm, T, s0 + 0.1, W / 2, 1190))
    lay = Image.alpha_composite(lay, pop(big, T, s0 + 0.45, W / 2, 1340))
    if T > s1 - 0.2:
        lay = fade(lay, (s1 - T) / 0.2)
    return lay


def schedule(T):
    s0, s1 = section_bounds("schedule")
    c = card(90, 1060, 990, 1450)
    d = ImageDraw.Draw(c)
    d.text((W / 2, 1135), "XCLIMB + STRENGTH", font=fit_font("XCLIMB + STRENGTH", "InterTight-800-normal.ttf", 84, 820, 1), fill=WHITE, anchor="mm")
    d.text((W / 2, 1222), "SUNDAYS", font=F("InterTight-800-normal.ttf", 66), fill=WHITE, anchor="mm")
    d.rounded_rectangle([200, 1268, 520, 1348], 40, fill=OR); d.text((360, 1308), "8:15 AM", font=F("InterTight-800-normal.ttf", 50), fill=WHITE, anchor="mm")
    d.rounded_rectangle([560, 1268, 880, 1348], 40, fill=OR); d.text((720, 1308), "9:15 AM", font=F("InterTight-800-normal.ttf", 50), fill=WHITE, anchor="mm")
    d.text((W / 2, 1400), "Xcore Studios  ·  in person", font=F("Inter-600-normal.ttf", 40), fill=(225, 225, 225, 255), anchor="mm")
    lay = pop(c, T, s0 + 0.15, W / 2, 1255, 0.3)
    if T > s1 - 0.2:
        lay = fade(lay, (s1 - T) / 0.2)
    return lay


def gauge_panel(T, s0):
    """Top half: OIL CHANGE metaphor. Engine gauge sweeps from LOW to FULL."""
    p = Image.new("RGBA", (W, 960), (16, 24, 26, 255)); d = ImageDraw.Draw(p)
    glow = Image.new("RGBA", p.size, (0, 0, 0, 0)); ImageDraw.Draw(glow).ellipse([190, 330, 890, 860], fill=(255, 122, 26, 30))
    p = Image.alpha_composite(p, glow.filter(ImageFilter.GaussianBlur(80))); d = ImageDraw.Draw(p)
    d.text((W / 2, 262), "SUNDAY = YOUR OIL CHANGE", font=fit_font("SUNDAY = YOUR OIL CHANGE", "InterTight-800-normal.ttf", 62, 900, 1), fill=WHITE, anchor="mm")
    cx, cy, r = W / 2, 620, 230
    d.arc([cx - r, cy - r, cx + r, cy + r], 180, 360, fill=(70, 80, 84, 255), width=34)
    prog = min(max((T - s0 - 0.6) / 3.2, 0), 1)
    prog = 1 - (1 - prog) ** 3
    if prog > 0:
        d.arc([cx - r, cy - r, cx + r, cy + r], 180, 180 + 180 * prog, fill=OR, width=34)
    ang = math.radians(180 + 180 * prog)
    d.line([(cx, cy), (cx + (r - 40) * math.cos(ang), cy + (r - 40) * math.sin(ang))], fill=WHITE, width=12)
    d.ellipse([cx - 22, cy - 22, cx + 22, cy + 22], fill=WHITE)
    d.text((cx - r - 10, cy + 45), "RUNNING ON E", font=F("InterTight-800-normal.ttf", 30), fill=(160, 165, 170, 255), anchor="mm")
    d.text((cx + r + 10, cy + 45), "FULL TANK", font=F("InterTight-800-normal.ttf", 30), fill=WHITE if prog > 0.95 else (160, 165, 170, 255), anchor="mm")
    if prog > 0.95:
        d.text((W / 2, 760), "tune up Sunday, run smoother all week", font=F("Inter-600-normal.ttf", 40), fill=WHITE, anchor="mm")
    return p


def benefits(T):
    s0, s1 = section_bounds("benefits")
    items = ["Full-body climb cardio", "Strength work", "Coach-led every rep", "Sunday community"]
    c = card(130, 950, 950, 1450)
    d = ImageDraw.Draw(c)
    d.text((W / 2, 1015), "WHAT YOU GET", font=F("InterTight-800-normal.ttf", 54), fill=WHITE, anchor="mm")
    lay = pop(c, T, s0 + 0.1, W / 2, 1200, 0.3)
    for k, label in enumerate(items):
        tk = s0 + 0.9 + k * 1.6
        if T < tk:
            continue
        row = Image.new("RGBA", (W, H), (0, 0, 0, 0)); rd = ImageDraw.Draw(row)
        y = 1080 + k * 90
        rd.ellipse([190, y, 246, y + 56], fill=OR)
        rd.line([(204, y + 29), (215, y + 41), (234, y + 17)], fill=WHITE, width=7)
        rd.text((275, y + 28), label, font=F("InterTight-800-normal.ttf", 46), fill=WHITE, anchor="lm")
        lay = Image.alpha_composite(lay, pop(row, T, tk, 220, y + 28, 0.18))
    if T > s1 - 0.2:
        lay = fade(lay, (s1 - T) / 0.2)
    return lay


def sunday(T):
    """Metaphor 2: SUNDAY DEPOSIT. Sits above the cap (face is mid-frame in this close-up)."""
    s0, s1 = section_bounds("sunday")
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sm = text_layer(["Sunday is the"], F("InstrumentSerif-400-italic.ttf", 76), WHITE, 228)[0]
    big = text_layer(["FIRST DEPOSIT"], fit_font("FIRST DEPOSIT", "InterTight-800-normal.ttf", 140, X1 - X0, 1), WHITE, 300, stroke=5)[0]
    lay = Image.alpha_composite(lay, pop(sm, T, s0 + 0.15, W / 2, 265))
    lay = Image.alpha_composite(lay, pop(big, T, s0 + 0.45, W / 2, 370))
    days = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"]
    x0, gap, r, cy = 120, 140, 48, 520
    for k, dname in enumerate(days):
        tk = s0 + 0.9 if k == 0 else s0 + 1.5 + (k - 1) * 0.2
        if T < tk:
            continue
        pill = Image.new("RGBA", (W, H), (0, 0, 0, 0)); pd = ImageDraw.Draw(pill)
        cx = x0 + k * gap
        if k == 0:
            pd.ellipse([cx - r, cy - r, cx + r, cy + r], fill=OR)
            pd.text((cx, cy), "SUN", font=F("InterTight-800-normal.ttf", 30), fill=WHITE, anchor="mm")
        else:
            pd.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(20, 26, 28, 210), outline=OR, width=5)
            pd.text((cx, cy), dname, font=F("InterTight-800-normal.ttf", 28), fill=WHITE, anchor="mm")
        lay = Image.alpha_composite(lay, pop(pill, T, tk, cx, cy, 0.18))
    if T >= s0 + 2.8:
        note = text_layer(["the rest of your week earns interest"], F("Inter-600-normal.ttf", 40), WHITE, 588)[0]
        lay = Image.alpha_composite(lay, fade(note, min((T - s0 - 2.8) / 0.2, 1)))
    return lay


def cta(bg, t):
    """Comment FREE plate (SBC V17 style, guest-pass version)."""
    base = Image.blend(bg.filter(ImageFilter.GaussianBlur(22)), Image.new("RGB", (W, H), (10, 14, 16)), 0.45).convert("RGBA")
    d = ImageDraw.Draw(base)
    d.text((W / 2, 300), "XCLIMB + STRENGTH", font=fit_font("XCLIMB + STRENGTH", "InterTight-800-normal.ttf", 96, 900, 1), fill=WHITE, anchor="mm")
    d.text((W / 2, 395), "SUNDAYS  ·  8:15 & 9:15 AM", font=F("InterTight-800-normal.ttf", 52), fill=WHITE, anchor="mm")
    d.text((W / 2, 460), "Xcore Studios  ·  in person", font=F("Inter-500-normal.ttf", 38), fill=(215, 215, 215, 255), anchor="mm")
    p = min(t / 0.25, 1)
    c = card(110, 640, 970, 1150, fill=OR, r=56); cd = ImageDraw.Draw(c)
    cd.ellipse([160, 690, 260, 790], outline=WHITE, width=9)
    cd.text((210, 740), "X", font=F("InterTight-800-normal.ttf", 44), fill=WHITE, anchor="mm")
    typed = "Comment"[:max(0, int((t - 0.3) / 0.07))]
    cd.text((290, 740), typed, font=F("InterTight-800-normal.ttf", 64), fill=WHITE, anchor="lm")
    if t >= 0.85:
        q = min((t - 0.85) / 0.22, 1)
        word = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(word).text((W / 2, 925), "FREE", font=F("InterTight-800-normal.ttf", 210), fill=WHITE, anchor="mm")
        c = Image.alpha_composite(c, scale_about(word, 0.6 + 0.4 * ease_out_back(q), W / 2, 925)); cd = ImageDraw.Draw(c)
    if t >= 1.3:
        cd.text((W / 2, 1080), "& I'll send you a guest pass", font=F("Inter-600-normal.ttf", 44), fill=WHITE, anchor="mm")
    return Image.alpha_composite(base, fade(scale_about(c, 0.85 + 0.15 * ease_out_back(p), W / 2, 895), p)).convert("RGB")


CUES = [  # spoken coaching cues, global times (white captions)
    ("right leg, left leg", 0.3, 3.9),
    ("let's go to the side, slow down", T_STARTS[2] + 2.06, T_STARTS[2] + 3.9),
    ("just reach for the glutes", T_STARTS[1] + 0.0, T_STARTS[1] + 1.6),
]


def compose(src, T):
    i = seg_index(T); sec = SEGS[i][3]
    frame = grade_x(src)
    if sec == "oil":
        s0, _ = section_bounds("oil")
        out = Image.new("RGB", (W, H))
        out.paste(gauge_panel(T, s0).convert("RGB"), (0, 0))
        out.paste(frame.crop((0, 380, W, 1340)), (0, 960))
        ImageDraw.Draw(out).line([(0, 960), (W, 960)], fill=OR[:3], width=4)
        out = out.convert("RGBA")
        cap = caption(T, "let's go to the side, slow down", T_STARTS[2] + 2.06, T_STARTS[2] + 3.9)
        if cap is not None:
            sh = Image.new("RGBA", (W, H), (0, 0, 0, 0)); sh.paste(cap, (0, -490)); out = Image.alpha_composite(out, sh)
        return out.convert("RGB")
    out = frame.convert("RGBA")
    ov = {"hook": hook, "schedule": schedule, "benefits": benefits, "sunday": sunday}[sec](T)
    out = Image.alpha_composite(out, ov)
    if sec == "schedule":
        cap = caption(T, "just reach for the glutes", T_STARTS[1], T_STARTS[1] + 1.4)
        if cap is not None:
            sh = Image.new("RGBA", (W, H), (0, 0, 0, 0)); sh.paste(cap, (0, -470)); out = Image.alpha_composite(out, sh)
    return out.convert("RGB")


def decode(clip, start, dur, deshake=False):
    vf = f"fps={FPS},scale={W}:{H}:force_original_aspect_ratio=increase,crop={W}:{H}"
    if deshake:
        vf = "deshake," + vf
    raw = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(start), "-t", str(dur), "-i", CLIPS[clip], "-vf", vf,
                          "-f", "rawvideo", "-pix_fmt", "rgb24", "-"], capture_output=True).stdout
    fs = W * H * 3
    return [Image.frombytes("RGB", (W, H), raw[k:k + fs]) for k in range(0, len(raw) - fs + 1, fs)]


def board(outpath):
    picks = [(1.8, "1 · HOOK 0–4s", "OIL CHANGE metaphor over the class"),
             (6.8, "2 · SCHEDULE 4–9s", "XCLIMB + STRENGTH · Sundays 8:15 & 9:15"),
             (14.5, "3 · METAPHOR 9–15.5s", "Split: gauge sweeps E to FULL"),
             (20.5, "4 · BENEFITS 15.5–23.5s", "Montage + WHAT YOU GET ticks"),
             (26.6, "5 · DEPOSIT 23.5–27s", "Metaphor 2: FIRST DEPOSIT + week strip"),
             (28.8, "6 · CTA 27–30s", "Comment FREE: guest pass")]
    tw, th = 300, 533
    sheet = Image.new("RGB", (tw * 6 + 70, th + 110), (24, 24, 24)); d = ImageDraw.Draw(sheet)
    for k, (T, label, note) in enumerate(picks):
        if T < T_STARTS[-1]:
            i = seg_index(T); clip, st, _, _ = SEGS[i]
            fr = decode(clip, st + (T - T_STARTS[i]), 0.05)[0]
            img = compose(fr, T)
        else:
            clip, st, du, _ = SEGS[-1]; bg = grade_x(decode(clip, st + du - 0.1, 0.05)[0]); img = cta(bg, T - T_STARTS[-1])
        x = 10 + k * (tw + 10)
        sheet.paste(img.resize((tw, th), Image.LANCZOS), (x, 10))
        d.text((x, th + 18), label, font=F("InterTight-800-normal.ttf", 22), fill=(255, 255, 255))
        d.text((x, th + 52), note, font=F("Inter-500-normal.ttf", 18), fill=(190, 190, 190))
    sheet.save(outpath, quality=92)


def render(out):
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                            "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
    last = None
    for i, (clip, st, du, sec) in enumerate(SEGS):
        frames = decode(clip, st, du, deshake=(clip == 3))
        n = int(round(du * FPS))
        frames = (frames + [frames[-1]] * n)[:n]
        for k, fr in enumerate(frames):
            enc.stdin.write(compose(fr, T_STARTS[i] + k / FPS).tobytes())
        last = frames[-1]
    bg = grade_x(last)
    for k in range(int(CTA_DUR * FPS)):
        enc.stdin.write(cta(bg, k / FPS).tobytes())
    enc.stdin.close(); enc.wait()


if __name__ == "__main__":
    board(sys.argv[2]) if sys.argv[1] == "board" else render(sys.argv[2])
