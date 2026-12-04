"""Score every take: voice similarity to the reference (0-1, >0.85 is a good match on full sentences)
and a transcript with word timings, to pick takes and align words to animation hits.
Usage: python vo_check.py <ref.wav> <dir_or_glob>"""
import sys, glob, os, numpy as np, librosa
from faster_whisper import WhisperModel
from safetensors.torch import load_file
from chatterbox.models.voice_encoder import VoiceEncoder
ve = VoiceEncoder()
ve.load_state_dict(load_file(glob.glob(os.path.expanduser('~/.cache/huggingface/hub/models--ResembleAI--chatterbox/snapshots/*/ve.safetensors'))[0])); ve.eval()
def emb(p):
    w, _ = librosa.load(p, sr=16000); return ve.embeds_from_wavs([w], sample_rate=16000)[0]
ref = emb(sys.argv[1]); pat = sys.argv[2]
files = sorted(glob.glob(os.path.join(pat, '*.wav') if os.path.isdir(pat) else pat))
asr = WhisperModel('small.en', device='cpu', compute_type='int8')
for p in files:
    segs, _ = asr.transcribe(p, word_timestamps=True)
    words = [(w.word.strip(), round(w.start, 2)) for s in segs for w in s.words]
    print(os.path.basename(p), round(float(np.dot(ref, emb(p))), 3), words)
