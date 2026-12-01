"""Clone a voice with Chatterbox TTS (MIT) and render each script line as several takes.
Usage: python vo_generate.py <ref.wav> <lines.json> <out_dir> [takes=3]
lines.json = {"l1": "After forty...", "l2": "..."}
Write brand keywords in lowercase ("Comment plate"), never caps: caps get spelled out ("P-late")."""
import sys, json, os, torch, torchaudio as ta
from chatterbox.tts import ChatterboxTTS
torch.set_num_threads(os.cpu_count() or 4)
ref, lines, out = sys.argv[1], json.load(open(sys.argv[2])), sys.argv[3]
takes = int(sys.argv[4]) if len(sys.argv) > 4 else 3
os.makedirs(out, exist_ok=True)
m = ChatterboxTTS.from_pretrained(device="cpu")
for k, text in lines.items():
    for take in range(1, takes + 1):
        torch.manual_seed(take * 11)
        wav = m.generate(text, audio_prompt_path=ref, exaggeration=0.6, cfg_weight=0.5, temperature=0.75)
        ta.save(f"{out}/{k}_t{take}.wav", wav, m.sr)
        print("done", k, take, round(wav.shape[-1] / m.sr, 2), flush=True)
