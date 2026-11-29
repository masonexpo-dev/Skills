"""XCLIMB + Strength promo v2: Anton titles, white lettering, electric-lime accents (matches the green studio light),
more graphics (progress bar, climb rungs, stickers, calendar widget, icons, coins, ticket).
  python3 edit6.py board <out.jpg>
  python3 edit6.py render <out_video.mp4>
"""
import sys, os, math, subprocess, numpy as np
from PIL import Image, ImageDraw, ImageFilter
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import edit5 as X
from edit import W, H, F, X0, X1, text_layer, fade, scale_about, ease_out_back, fit_font

LIME = (255, 255, 255, 255)        # monochrome: accents are white
LIME_D = (150, 150, 150, 255)
WHITE = (255, 255, 255, 255)
INK = (0, 0, 0, 255)
PANEL = (0, 0, 0, 215)
ANTON = "Anton-Regular.ttf"
SEGS, T_STARTS, TOTAL = X.SEGS, X.T_STARTS, X.TOTAL
sb = X.section_bounds


def A(size):
    return F(ANTON, size)


def fitA(text, size, maxw):
    d = ImageDraw.Draw(Image.new("L", (1, 1)))
    while size > 30 and d.textlength(text, font=A(size)) > maxw:
        size -= 4
    return A(size)


def pop(layer, t, t0, cx, cy, dur=0.22):
    p = min(max((t - t0) / dur, 0), 1)
    return fade(scale_about(layer, 0.75 + 0.25 * ease_out_back(p), cx, cy), p)


def rotate_about(layer, deg, cx, cy):
    return layer.rotate(deg, resample=Image.BICUBIC, center=(cx, cy))


def card(x0, y0, x1, y1, fill=PANEL, r=36, outline=None, width=4):
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sh = Image.new("RGBA", (W, H), (0, 0, 0, 0)); ImageDraw.Draw(sh).rounded_rectangle([x0, y0 + 14, x1, y1 + 14], r, fill=(0, 0, 0, 130))
    lay = Image.alpha_composite(lay, sh.filter(ImageFilter.GaussianBlur(18)))
    ImageDraw.Draw(lay).rounded_rectangle([x0, y0, x1, y1], r, fill=fill, outline=outline, width=width)
    return lay


def sticker(text, cx, cy, deg, size=40, fill=LIME, fg=INK):
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    f = A(size); w = d.textlength(text, font=f)
    d.rounded_rectangle([cx - w / 2 - 26, cy - size * 0.75, cx + w / 2 + 26, cy + size * 0.75], 16, fill=fill)
    d.text((cx, cy), text, font=f, fill=fg, anchor="mm")
    return rotate_about(lay, deg, cx, cy)


def title(lines, size, y, maxw=X1 - X0, fill=WHITE):
    f = fitA(max(lines, key=len), size, maxw)
    return text_layer(lines, f, fill, y, stroke=0)


# ---------------- always-on: progress bar ----------------
def progress_bar(T):
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    d.rounded_rectangle([60, 196, W - 60, 206], 5, fill=(255, 255, 255, 60))
    d.rounded_rectangle([60, 196, 60 + (W - 120) * min(T / TOTAL, 1), 206], 5, fill=LIME)
    return lay


# ---------------- sections ----------------
def hook(T):
    s0, s1 = sb("hook")
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    # climb rungs stacking up the left edge (XCLIMB)
    d = ImageDraw.Draw(lay)
    for k in range(7):
        tk = s0 + 0.15 + k * 0.12
        if T >= tk:
            y = 1030 - k * 46
            a = int(255 * min((T - tk) / 0.12, 1))
            d.rounded_rectangle([50, y, 130, y + 22], 8, fill=LIME[:3] + (a,))
    lay = Image.alpha_composite(lay, pop(sticker("XCLIMB + STRENGTH", 400, 1080, 4, 44), T, s0 + 0.2, 400, 1080))
    sm = text_layer(["your body's weekly"], F("InstrumentSerif-400-italic.ttf", 80), WHITE, 1150)[0]
    big = title(["OIL CHANGE"], 230, 1235)[0]
    lay = Image.alpha_composite(lay, pop(sm, T, s0 + 0.35, W / 2, 1190))
    lay = Image.alpha_composite(lay, pop(big, T, s0 + 0.6, W / 2, 1350))
    # lime underline swipe
    q = min(max((T - s0 - 0.9) / 0.3, 0), 1)
    if q > 0:
        ImageDraw.Draw(lay).rounded_rectangle([170, 1478 - 12, 170 + 740 * q, 1478], 6, fill=LIME)
    if T > s1 - 0.2:
        lay = fade(lay, (s1 - T) / 0.2)
    return lay


def pin(d, cx, cy, s, col):
    d.ellipse([cx - 16 * s, cy - 34 * s, cx + 16 * s, cy - 2 * s], fill=col)
    d.polygon([(cx - 13 * s, cy - 12 * s), (cx + 13 * s, cy - 12 * s), (cx, cy + 14 * s)], fill=col)
    d.ellipse([cx - 6 * s, cy - 24 * s, cx + 6 * s, cy - 12 * s], fill=INK)


def schedule(T):
    s0, s1 = sb("schedule")
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    # calendar widget
    c = card(150, 980, 930, 1450, fill=(250, 252, 248, 255), r=44); d = ImageDraw.Draw(c)
    d.rounded_rectangle([150, 980, 930, 1085], 44, fill=INK); d.rectangle([150, 1040, 930, 1085], fill=INK)
    d.text((540, 1033), "EVERY SUNDAY", font=A(64), fill=WHITE, anchor="mm")
    d.text((540, 1140), "XCLIMB + STRENGTH", font=fitA("XCLIMB + STRENGTH", 74, 700), fill=INK, anchor="mm")
    for k, (tm, tk) in enumerate([("8:15 AM", 0.7), ("9:15 AM", 1.0)]):
        if T >= s0 + tk:
            x = 345 + k * 390
            d.rounded_rectangle([x - 165, 1205, x + 165, 1300], 26, fill=INK)
            d.text((x, 1253), tm, font=A(60), fill=WHITE, anchor="mm")
    pin(d, 300, 1385, 1.3, INK)
    d.text((340, 1365), "Xcore Studios  ·  in person", font=F("Inter-600-normal.ttf", 40), fill=INK, anchor="lm")
    lay = Image.alpha_composite(lay, pop(c, T, s0 + 0.1, W / 2, 1215, 0.3))
    lay = Image.alpha_composite(lay, pop(sticker("2 CLASSES", 860, 965, -6, 38), T, s0 + 1.3, 860, 965))
    if T > s1 - 0.2:
        lay = fade(lay, (s1 - T) / 0.2)
    return lay


def gauge_panel(T, s0):
    p = Image.new("RGBA", (W, 960), (0, 0, 0, 255)); d = ImageDraw.Draw(p)
    glow = Image.new("RGBA", p.size, (0, 0, 0, 0)); ImageDraw.Draw(glow).ellipse([190, 330, 890, 860], fill=(255, 255, 255, 22))
    p = Image.alpha_composite(p, glow.filter(ImageFilter.GaussianBlur(80))); d = ImageDraw.Draw(p)
    d.text((W / 2, 272), "SUNDAY = YOUR OIL CHANGE", font=fitA("SUNDAY = YOUR OIL CHANGE", 86, 920), fill=WHITE, anchor="mm")
    cx, cy, r = W / 2, 640, 230
    prog = min(max((T - s0 - 0.6) / 3.2, 0), 1); prog = 1 - (1 - prog) ** 3
    for k in range(11):   # tick marks
        a = math.radians(180 + 18 * k)
        d.line([(cx + (r + 26) * math.cos(a), cy + (r + 26) * math.sin(a)), (cx + (r + 48) * math.cos(a), cy + (r + 48) * math.sin(a))],
               fill=LIME if k / 10 <= prog else (70, 70, 70, 255), width=6)
    d.arc([cx - r, cy - r, cx + r, cy + r], 180, 360, fill=(55, 55, 55, 255), width=34)
    if prog > 0:
        d.arc([cx - r, cy - r, cx + r, cy + r], 180, 180 + 180 * prog, fill=LIME, width=34)
    ang = math.radians(180 + 180 * prog)
    d.line([(cx, cy), (cx + (r - 40) * math.cos(ang), cy + (r - 40) * math.sin(ang))], fill=WHITE, width=12)
    d.ellipse([cx - 22, cy - 22, cx + 22, cy + 22], fill=WHITE)
    # oil drop icon in the dial
    d.ellipse([cx - 32, cy - 140, cx + 32, cy - 76], fill=WHITE); d.polygon([(cx - 30, cy - 118), (cx + 30, cy - 118), (cx, cy - 175)], fill=WHITE)
    d.text((cx - r, cy + 50), "E", font=A(54), fill=(150, 160, 155, 255), anchor="mm")
    d.text((cx + r, cy + 50), "F", font=A(54), fill=WHITE if prog > 0.95 else (150, 160, 155, 255), anchor="mm")
    d.text((cx, cy + 70), f"{int(prog * 100)}%", font=A(64), fill=WHITE, anchor="mm")
    if prog > 0.95:
        d.text((W / 2, 800), "tune up Sunday. run smoother all week.", font=F("Inter-600-normal.ttf", 40), fill=WHITE, anchor="mm")
    return p


def icon(d, kind, cx, cy, r):
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=LIME)
    c = INK
    if kind == "heart":
        d.ellipse([cx - 22, cy - 18, cx + 2, cy + 6], fill=c); d.ellipse([cx - 2, cy - 18, cx + 22, cy + 6], fill=c)
        d.polygon([(cx - 22, cy - 3), (cx + 22, cy - 3), (cx, cy + 22)], fill=c)
    elif kind == "dumbbell":
        d.rectangle([cx - 20, cy - 4, cx + 20, cy + 4], fill=c)
        for s in (-1, 1):
            d.rounded_rectangle([cx + s * 20 - 7, cy - 17, cx + s * 20 + 7, cy + 17], 3, fill=c)
    elif kind == "headset":
        d.arc([cx - 22, cy - 24, cx + 22, cy + 20], 180, 360, fill=c, width=6)
        d.rounded_rectangle([cx - 26, cy - 4, cx - 14, cy + 16], 4, fill=c); d.rounded_rectangle([cx + 14, cy - 4, cx + 26, cy + 16], 4, fill=c)
        d.line([(cx - 20, cy + 14), (cx - 4, cy + 22)], fill=c, width=4)
    elif kind == "group":
        for dx, s in ((-16, 0.8), (16, 0.8), (0, 1.0)):
            d.ellipse([cx + dx - 8 * s, cy - 20 * s, cx + dx + 8 * s, cy - 4 * s], fill=c)
            d.pieslice([cx + dx - 14 * s, cy - 2 * s, cx + dx + 14 * s, cy + 26 * s], 180, 360, fill=c)


def benefits(T):
    s0, s1 = sb("benefits")
    items = [("heart", "Full-body climb cardio"), ("dumbbell", "Strength work"), ("headset", "Coach-led every rep"), ("group", "Sunday community")]
    c = card(110, 930, 970, 1460, outline=LIME, width=4)
    ImageDraw.Draw(c).text((W / 2, 1000), "WHAT YOU GET", font=A(74), fill=WHITE, anchor="mm")
    lay = pop(c, T, s0 + 0.1, W / 2, 1195, 0.3)
    for k, (ic, label) in enumerate(items):
        tk = s0 + 0.9 + k * 1.6
        if T < tk:
            continue
        row = Image.new("RGBA", (W, H), (0, 0, 0, 0)); rd = ImageDraw.Draw(row)
        y = 1100 + k * 88
        icon(rd, ic, 205, y, 34)
        rd.text((265, y), label, font=F("InterTight-800-normal.ttf", 46), fill=WHITE, anchor="lm")
        lay = Image.alpha_composite(lay, pop(row, T, tk, 205, y, 0.18))
    if T > s1 - 0.2:
        lay = fade(lay, (s1 - T) / 0.2)
    return lay


def coin(d, cx, cy, r):
    d.ellipse([cx - r, cy - r, cx + r, cy + r], fill=LIME, outline=LIME_D, width=5)
    d.text((cx, cy + 2), "$", font=A(int(r * 1.2)), fill=INK, anchor="mm")


def sunday(T):
    s0, s1 = sb("sunday")
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sm = text_layer(["Sunday is the"], F("InstrumentSerif-400-italic.ttf", 72), WHITE, 226)[0]
    big = title(["FIRST DEPOSIT"], 150, 292)[0]
    lay = Image.alpha_composite(lay, pop(sm, T, s0 + 0.15, W / 2, 262))
    lay = Image.alpha_composite(lay, pop(big, T, s0 + 0.45, W / 2, 370))
    days = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"]
    x0, gap, r, cy = 120, 140, 48, 540
    for k, dname in enumerate(days):
        tk = s0 + 0.9 if k == 0 else s0 + 1.5 + (k - 1) * 0.2
        if T < tk:
            continue
        pill = Image.new("RGBA", (W, H), (0, 0, 0, 0)); pd = ImageDraw.Draw(pill)
        cx = x0 + k * gap
        if k == 0:
            pd.ellipse([cx - r, cy - r, cx + r, cy + r], fill=LIME); pd.text((cx, cy), "SUN", font=A(34), fill=INK, anchor="mm")
        else:
            pd.ellipse([cx - r, cy - r, cx + r, cy + r], fill=(0, 0, 0, 200), outline=LIME, width=5); pd.text((cx, cy), dname, font=A(32), fill=WHITE, anchor="mm")
        lay = Image.alpha_composite(lay, pop(pill, T, tk, cx, cy, 0.18))
    # coin drops into SUN
    if s0 + 0.5 <= T < s0 + 1.0:
        q = (T - s0 - 0.5) / 0.5
        coin(ImageDraw.Draw(lay), 120, 420 + 120 * q, 30)
    if T >= s0 + 2.8:
        note = text_layer(["the rest of your week earns interest"], F("Inter-600-normal.ttf", 40), WHITE, 610)[0]
        lay = Image.alpha_composite(lay, fade(note, min((T - s0 - 2.8) / 0.2, 1)))
    return lay


def ticket(cx, cy, deg):
    lay = Image.new("RGBA", (W, H), (0, 0, 0, 0)); d = ImageDraw.Draw(lay)
    x0, y0, x1, y1 = cx - 230, cy - 70, cx + 230, cy + 70
    d.rounded_rectangle([x0, y0, x1, y1], 18, fill=LIME)
    for sy in (y0, y1):
        d.ellipse([cx + 90 - 18, sy - 18, cx + 90 + 18, sy + 18], fill=(0, 0, 0, 0))
    for yy in range(y0 + 12, y1 - 6, 16):
        d.line([(cx + 90, yy), (cx + 90, yy + 8)], fill=INK, width=3)
    d.text((cx - 70, cy), "GUEST PASS", font=A(52), fill=INK, anchor="mm")
    d.text((cx + 160, cy), "FREE", font=A(40), fill=INK, anchor="mm")
    return rotate_about(lay, deg, cx, cy)


def cta(bg, t):
    base = Image.blend(bg.filter(ImageFilter.GaussianBlur(22)), Image.new("RGB", (W, H), (0, 0, 0)), 0.5).convert("RGBA")
    d = ImageDraw.Draw(base)
    d.text((W / 2, 300), "XCLIMB + STRENGTH", font=fitA("XCLIMB + STRENGTH", 120, 920), fill=WHITE, anchor="mm")
    d.text((W / 2, 410), "SUNDAYS  ·  8:15 & 9:15 AM", font=A(58), fill=WHITE, anchor="mm")
    pin(d, 330, 492, 1.1, LIME); d.text((360, 475), "Xcore Studios  ·  in person", font=F("Inter-600-normal.ttf", 38), fill=WHITE, anchor="lm")
    p = min(t / 0.25, 1)
    c = card(110, 640, 970, 1150, fill=(0, 0, 0, 235), r=56, outline=LIME, width=6); cd = ImageDraw.Draw(c)
    cd.ellipse([160, 690, 260, 790], outline=LIME, width=9)
    cd.rounded_rectangle([186, 720, 234, 756], 8, outline=LIME, width=5); cd.polygon([(198, 756), (214, 756), (196, 772)], fill=LIME)  # comment bubble
    typed = "Comment"[:max(0, int((t - 0.3) / 0.07))]
    cd.text((290, 740), typed, font=A(70), fill=WHITE, anchor="lm")
    if t >= 0.85:
        q = min((t - 0.85) / 0.22, 1)
        word = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ImageDraw.Draw(word).text((W / 2, 925), "FREE", font=A(250), fill=WHITE, anchor="mm")
        c = Image.alpha_composite(c, scale_about(word, 0.6 + 0.4 * ease_out_back(q), W / 2, 925)); cd = ImageDraw.Draw(c)
    if t >= 1.3:
        cd.text((W / 2, 1090), "& I'll send you a guest pass", font=F("Inter-600-normal.ttf", 44), fill=WHITE, anchor="mm")
    out = Image.alpha_composite(base, fade(scale_about(c, 0.85 + 0.15 * ease_out_back(p), W / 2, 895), p))
    if t >= 1.5:
        out = Image.alpha_composite(out, pop(ticket(W / 2, 1300, -5), t, 1.5, W / 2, 1300))
    return out.convert("RGB")


def white_cap(T, text, start, end, y):
    if not (start <= T < end):
        return None
    lay = text_layer([text], F("InterTight-800-normal.ttf", 62), WHITE, y)[0]
    return fade(lay, min((T - start) / 0.15, 1, (end - T) / 0.15))


def compose(src, T):
    i = X.seg_index(T); sec = SEGS[i][3]
    frame = X.grade_x(src)
    if sec == "oil":
        s0, _ = sb("oil")
        out = Image.new("RGB", (W, H))
        out.paste(gauge_panel(T, s0).convert("RGB"), (0, 0))
        out.paste(frame.crop((0, 380, W, 1340)), (0, 960))
        ImageDraw.Draw(out).line([(0, 960), (W, 960)], fill=LIME[:3], width=5)
        out = out.convert("RGBA")
        cap = white_cap(T, "let's go to the side, slow down", T_STARTS[2] + 2.06, T_STARTS[2] + 3.9, 862)
    else:
        out = Image.alpha_composite(frame.convert("RGBA"), {"hook": hook, "schedule": schedule, "benefits": benefits, "sunday": sunday}[sec](T))
        cap = white_cap(T, "just reach for the glutes", T_STARTS[1], T_STARTS[1] + 1.4, 860) if sec == "schedule" else None
    if cap is not None:
        out = Image.alpha_composite(out, cap)
    out = Image.alpha_composite(out, progress_bar(T))
    return out.convert("RGB")


def board(outpath):
    picks = [(1.8, "1 · HOOK 0–4s", "OIL CHANGE · climb rungs · sticker"),
             (6.8, "2 · SCHEDULE 4–9s", "Calendar widget · pin · 2 CLASSES"),
             (14.5, "3 · OIL CHANGE 9–15.5s", "Split: gauge E to F with %"),
             (21.5, "4 · BENEFITS 15.5–23.5s", "Icon checklist"),
             (26.6, "5 · DEPOSIT 23.5–27s", "FIRST DEPOSIT · coin · week strip"),
             (29.0, "6 · CTA 27–30s", "Comment FREE · guest-pass ticket")]
    tw, th = 300, 533
    sheet = Image.new("RGB", (tw * 6 + 70, th + 110), (24, 24, 24)); d = ImageDraw.Draw(sheet)
    for k, (T, label, note) in enumerate(picks):
        if T < T_STARTS[-1]:
            i = X.seg_index(T); clip, st, _, _ = SEGS[i]
            img = compose(X.decode(clip, st + (T - T_STARTS[i]), 0.05)[0], T)
        else:
            clip, st, du, _ = SEGS[-1]; img = cta(X.grade_x(X.decode(clip, st + du - 0.1, 0.05)[0]), T - T_STARTS[-1])
            img = Image.alpha_composite(img.convert("RGBA"), progress_bar(T)).convert("RGB")
        x = 10 + k * (tw + 10)
        sheet.paste(img.resize((tw, th), Image.LANCZOS), (x, 10))
        d.text((x, th + 18), label, font=F("InterTight-800-normal.ttf", 22), fill=(255, 255, 255))
        d.text((x, th + 52), note, font=F("Inter-500-normal.ttf", 18), fill=(190, 190, 190))
    sheet.save(outpath, quality=92)


def render(out):
    FPS = X.FPS
    enc = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-",
                            "-c:v", "libx264", "-preset", "medium", "-crf", "18", "-pix_fmt", "yuv420p", out], stdin=subprocess.PIPE)
    last = None
    for i, (clip, st, du, sec) in enumerate(SEGS):
        frames = X.decode(clip, st, du, deshake=(clip == 3))
        n = int(round(du * FPS)); frames = (frames + [frames[-1]] * n)[:n]
        for k, fr in enumerate(frames):
            enc.stdin.write(compose(fr, T_STARTS[i] + k / FPS).tobytes())
        last = frames[-1]
    bg = X.grade_x(last)
    for k in range(int(X.CTA_DUR * FPS)):
        T = T_STARTS[-1] + k / FPS
        enc.stdin.write(Image.alpha_composite(cta(bg, k / FPS).convert("RGBA"), progress_bar(T)).convert("RGB").tobytes())
    enc.stdin.close(); enc.wait()


if __name__ == "__main__":
    board(sys.argv[2]) if sys.argv[1] == "board" else render(sys.argv[2])
