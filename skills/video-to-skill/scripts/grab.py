"""Download a video from a link (or take a local file), grab frames, transcribe the audio.

Everything lands in one folder so Claude can read it and write a skill from it:

    <out>/
      video.mp4          the downloaded video
      info.json          title, creator, duration, url (when the site gives them)
      frames/            one JPG every N seconds (default 3), plus scene-change frames
      frames.txt         frame file -> timestamp
      audio.wav          mono 16 kHz audio
      transcript.txt     plain text, one line per segment with [mm:ss] timestamps
      transcript.json    { "source": ..., "segments": [ {start, end, text}, ... ] }

Transcription backends, tried in this order (first that works wins):
    1. Captions the site already has (yt-dlp subtitles / auto-subs)  - free, no key
    2. Groq Whisper       - GROQ_API_KEY
    3. OpenAI Whisper     - OPENAI_API_KEY
    4. Local faster-whisper (pip install faster-whisper)            - free, offline
Force one with --transcriber {subs,groq,openai,local,none}.

Needs: ffmpeg on PATH; yt-dlp (pip install yt-dlp) for links.

Usage:
    python grab.py <url-or-file> [--out DIR] [--every 3] [--max-frames 60]
                   [--language en] [--transcriber auto]
"""

from __future__ import annotations

import argparse
import json
import os
import re
import shutil
import subprocess
import sys
from pathlib import Path


def run(cmd: list[str], **kw) -> subprocess.CompletedProcess:
    return subprocess.run(cmd, check=True, text=True, capture_output=True, **kw)


def load_env() -> None:
    """Read KEY=VALUE lines from a .env in cwd or the skill folder (never overrides real env)."""
    here = Path(__file__).resolve().parent
    for p in (Path.cwd() / ".env", here / ".env", here.parent / ".env"):
        if p.is_file():
            for line in p.read_text().splitlines():
                m = re.match(r"\s*([A-Z0-9_]+)\s*=\s*(.*)\s*$", line)
                if m and m.group(1) not in os.environ:
                    os.environ[m.group(1)] = m.group(2).strip().strip("'\"")


def slugify(s: str) -> str:
    return re.sub(r"[^a-z0-9]+", "-", s.lower()).strip("-")[:50] or "video"


# ---------------------------------------------------------------- download

def ytdlp_cmd() -> list[str]:
    if shutil.which("yt-dlp"):
        return ["yt-dlp"]
    try:
        import yt_dlp  # noqa: F401
        return [sys.executable, "-m", "yt_dlp"]
    except ImportError:
        sys.exit("yt-dlp is not installed. Run: pip install yt-dlp")


def download(url: str, out: Path, language: str) -> dict:
    out.mkdir(parents=True, exist_ok=True)
    cmd = ytdlp_cmd() + [
        "--no-playlist", "--no-progress",
        "-f", "bv*[height<=1080]+ba/b[height<=1080]/b",
        "--merge-output-format", "mp4",
        "--write-info-json",
        "--write-subs", "--write-auto-subs",
        "--sub-langs", f"{language},{language}-orig",
        "--sub-format", "vtt",
        "-o", str(out / "video.%(ext)s"),
        url,
    ]
    try:
        try:
            run(cmd)
        except subprocess.CalledProcessError:
            # captions often fail (rate limits, missing tracks); retry with the video only
            no_subs = [c for c in cmd if c not in ("--write-subs", "--write-auto-subs")]
            i = no_subs.index("--sub-langs"); del no_subs[i:i + 4]
            run(no_subs)
    except subprocess.CalledProcessError as e:
        msg = (e.stderr or e.stdout or "").strip().splitlines()
        tail = "\n".join(msg[-5:])
        sys.exit(f"Download failed.\n{tail}\n\nIf the site needs a login or blocks bots, "
                 "download the video yourself and run this again with the file path.")
    info_src = next(out.glob("video*.info.json"), None)
    info = {}
    if info_src:
        raw = json.loads(info_src.read_text())
        info = {k: raw.get(k) for k in ("title", "uploader", "channel", "duration",
                                         "upload_date", "webpage_url", "description")}
        info_src.unlink()
    video = next((p for p in out.glob("video.*")
                  if p.suffix in (".mp4", ".mkv", ".webm", ".mov")), None)
    if not video:
        sys.exit("Download finished but no video file was found.")
    if video.suffix != ".mp4":
        target = out / "video.mp4"
        run(["ffmpeg", "-y", "-i", str(video), "-c", "copy", str(target)])
        video.unlink()
    return info


def probe_duration(video: Path) -> float:
    r = run(["ffprobe", "-v", "error", "-show_entries", "format=duration",
             "-of", "default=nw=1:nk=1", str(video)])
    try:
        return float(r.stdout.strip())
    except ValueError:
        return 0.0


# ---------------------------------------------------------------- frames

def ts(sec: float) -> str:
    sec = int(sec)
    return f"{sec // 60:02d}:{sec % 60:02d}"


def grab_frames(video: Path, out: Path, every: float, max_frames: int, duration: float) -> list[tuple[str, float]]:
    fdir = out / "frames"
    if fdir.exists():
        shutil.rmtree(fdir)
    fdir.mkdir()
    if duration and duration / every > max_frames:
        every = duration / max_frames  # spread evenly instead of cutting off the end
    times = []
    t = 0.0
    while (not duration or t < duration) and len(times) < max_frames:
        times.append(t)
        t += every
    frames = []
    for i, t in enumerate(times, 1):
        name = f"{i:03d}_{ts(t).replace(':', 'm')}s.jpg"
        try:
            run(["ffmpeg", "-y", "-ss", f"{t:.2f}", "-i", str(video), "-frames:v", "1",
                 "-vf", "scale='min(720,iw)':-2", "-q:v", "3", str(fdir / name)])
        except subprocess.CalledProcessError:
            continue
        if (fdir / name).exists():
            frames.append((name, t))
    (out / "frames.txt").write_text("".join(f"{n}\t{ts(t)}\n" for n, t in frames))
    return frames


# ---------------------------------------------------------------- transcription

def extract_audio(video: Path, out: Path) -> Path | None:
    wav = out / "audio.wav"
    try:
        run(["ffmpeg", "-y", "-i", str(video), "-vn", "-ac", "1", "-ar", "16000",
             "-c:a", "pcm_s16le", str(wav)])
    except subprocess.CalledProcessError:
        return None  # no audio track
    return wav if wav.exists() and wav.stat().st_size > 1000 else None


def vtt_time(s: str) -> float:
    parts = s.replace(",", ".").split(":")
    parts = [float(p) for p in parts]
    while len(parts) < 3:
        parts.insert(0, 0.0)
    return parts[0] * 3600 + parts[1] * 60 + parts[2]


def from_subs(out: Path) -> list[dict] | None:
    vtts = sorted(out.glob("video*.vtt"), key=lambda p: (".orig" in p.name, "auto" in p.name))
    if not vtts:
        return None
    segs, seen = [], set()
    block_time = None
    for line in vtts[0].read_text(errors="ignore").splitlines():
        m = re.match(r"([\d:.,]+)\s+-->\s+([\d:.,]+)", line)
        if m:
            block_time = (vtt_time(m.group(1)), vtt_time(m.group(2)))
            continue
        text = re.sub(r"<[^>]+>", "", line).strip()
        if not text or block_time is None or text in seen or text.startswith(("WEBVTT", "Kind:", "Language:")):
            continue
        seen.add(text)  # auto-subs repeat each line in rolling windows
        segs.append({"start": block_time[0], "end": block_time[1], "text": text})
    return segs or None


def from_whisper_api(wav: Path, url: str, key: str, model: str, language: str) -> list[dict]:
    import requests
    with wav.open("rb") as f:
        r = requests.post(url, headers={"Authorization": f"Bearer {key}"},
                          files={"file": ("audio.wav", f, "audio/wav")},
                          data={"model": model, "response_format": "verbose_json",
                                "language": language}, timeout=600)
    r.raise_for_status()
    return [{"start": s["start"], "end": s["end"], "text": s["text"].strip()}
            for s in r.json().get("segments", [])]


def from_local(wav: Path, language: str, model: str) -> list[dict]:
    from faster_whisper import WhisperModel
    m = WhisperModel(model, device="auto", compute_type="auto")
    segments, _ = m.transcribe(str(wav), language=language, vad_filter=True)
    return [{"start": s.start, "end": s.end, "text": s.text.strip()} for s in segments]


def transcribe(out: Path, wav: Path | None, mode: str, language: str, local_model: str) -> tuple[str, list[dict]]:
    order = ["subs", "groq", "openai", "local"] if mode == "auto" else [mode]
    errors = []
    for backend in order:
        try:
            if backend == "none":
                return "none", []
            if backend == "subs":
                segs = from_subs(out)
                if segs:
                    return "site captions", segs
                errors.append("subs: none on the page")
                continue
            if wav is None:
                errors.append(f"{backend}: video has no audio")
                continue
            if backend == "groq" and os.environ.get("GROQ_API_KEY"):
                return "groq whisper-large-v3", from_whisper_api(
                    wav, "https://api.groq.com/openai/v1/audio/transcriptions",
                    os.environ["GROQ_API_KEY"], "whisper-large-v3", language)
            if backend == "openai" and os.environ.get("OPENAI_API_KEY"):
                return "openai whisper-1", from_whisper_api(
                    wav, "https://api.openai.com/v1/audio/transcriptions",
                    os.environ["OPENAI_API_KEY"], "whisper-1", language)
            if backend == "local":
                return f"faster-whisper {local_model}", from_local(wav, language, local_model)
            if backend in ("groq", "openai"):
                errors.append(f"{backend}: no API key")
        except ImportError:
            errors.append(f"{backend}: faster-whisper not installed (pip install faster-whisper)")
        except Exception as e:  # keep going to the next backend
            errors.append(f"{backend}: {e}")
    print("No transcript. Tried -> " + "; ".join(errors), file=sys.stderr)
    return "none", []


# ---------------------------------------------------------------- main

def main() -> None:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("source", help="video URL or local file path")
    ap.add_argument("--out", help="output folder (default: video-grabs/<title-slug>)")
    ap.add_argument("--every", type=float, default=3.0, help="seconds between frames (default 3)")
    ap.add_argument("--max-frames", type=int, default=60)
    ap.add_argument("--language", default="en")
    ap.add_argument("--transcriber", default="auto", choices=["auto", "subs", "groq", "openai", "local", "none"])
    ap.add_argument("--local-model", default="small", help="faster-whisper model (tiny/base/small/medium/large-v3)")
    a = ap.parse_args()

    if not shutil.which("ffmpeg"):
        sys.exit("ffmpeg is not installed.")
    load_env()

    is_url = re.match(r"https?://", a.source) is not None
    tmp_out = Path(a.out) if a.out else Path("video-grabs") / "_incoming"
    tmp_out.mkdir(parents=True, exist_ok=True)

    if is_url:
        print(f"Downloading {a.source} ...")
        info = download(a.source, tmp_out, a.language)
        info.setdefault("webpage_url", a.source)
    else:
        src = Path(a.source).expanduser()
        if not src.is_file():
            sys.exit(f"File not found: {src}")
        if src.suffix.lower() == ".mp4":
            shutil.copy2(src, tmp_out / "video.mp4")
        else:
            run(["ffmpeg", "-y", "-i", str(src), str(tmp_out / "video.mp4")])
        info = {"title": src.stem, "webpage_url": None}

    out = tmp_out
    if not a.out:  # rename _incoming -> slug of the title
        out = Path("video-grabs") / slugify(info.get("title") or "video")
        if out.exists():
            shutil.rmtree(out)
        tmp_out.rename(out)

    video = out / "video.mp4"
    duration = probe_duration(video)
    info["duration"] = info.get("duration") or round(duration, 1)
    (out / "info.json").write_text(json.dumps(info, indent=2))

    print("Grabbing frames ...")
    frames = grab_frames(video, out, a.every, a.max_frames, duration)

    print("Transcribing ...")
    wav = extract_audio(video, out)
    source, segs = transcribe(out, wav, a.transcriber, a.language, a.local_model)
    (out / "transcript.json").write_text(json.dumps({"source": source, "segments": segs}, indent=2))
    (out / "transcript.txt").write_text("".join(f"[{ts(s['start'])}] {s['text']}\n" for s in segs))
    for v in out.glob("video*.vtt"):
        v.unlink()

    print(json.dumps({
        "folder": str(out.resolve()),
        "title": info.get("title"),
        "creator": info.get("uploader") or info.get("channel"),
        "duration_s": info["duration"],
        "frames": len(frames),
        "transcript_source": source,
        "transcript_lines": len(segs),
    }, indent=2))


if __name__ == "__main__":
    main()
