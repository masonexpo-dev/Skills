"""Re-render reel 1 with white spoken-word captions (graphics stay orange)."""
import sys, os
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import edit2 as E2
E2.CAPTION_COLOR = (255, 255, 255, 255)
UP = "/root/.claude/uploads/5a17e0a8-070f-56eb-b09b-8fce569efd5b/"
if sys.argv[1] == "part1":
    E2.render(UP + "668ef27d-hf_20260716_223721_a721842c-f512-4cc6-8771-1a5287354996.mp4", "r1w-part1.mp4")
else:
    import edit3 as E3
    E3.render(UP + "27ca291b-hf_20260716_230302_6d395f72-f20e-4c67-8aaa-5d9832194440.mp4", "r1w-part2.mp4", "r1w-card.mp4")
