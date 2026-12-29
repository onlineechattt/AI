"""Render three visual chapters from the actual timing of a single narration take."""
import bisect
import json
from pathlib import Path
import tempfile

from PIL import ImageDraw

from photo_card import photo_credit, reference_card
from narration import speech_paragraphs, synthesize
from reelkit import encode, format_cli, layout, media_duration, text


def run_explainer(kind, title, sub, theme, chapters, captions, artwork):
    parser = format_cli(title, narration=True)
    args = parser.parse_args()
    bg, panel, ink, accent = theme
    base = layout(bg, panel, ink, accent, "ภาพอธิบายกลไก", title, sub, args.handle)
    photo = reference_card(840, 900, ink, bg, accent)
    with tempfile.TemporaryDirectory(prefix="thai-voice-") as directory:
        if args.silent:
            starts, duration, audio = [0, 4, 8], 12, None
        elif args.voice_cache:
            audio = args.voice_cache / "voice.wav"
            cached = json.loads((args.voice_cache / "timing.json").read_text())
            if cached["paragraphs"] != speech_paragraphs(kind, None):
                raise ValueError("Cached narration differs from the visual script")
            starts = cached["starts"]
            duration = media_duration(audio)
        else:
            audio = Path(directory) / "voice.wav"
            starts, _ = synthesize(audio, kind)
            duration = media_duration(audio)
        if len(starts) != len(chapters) or starts[0] != 0 or any(b <= a for a,b in zip(starts, starts[1:]+[duration])):
            raise ValueError("Invalid narration timing")
        boundaries = starts+[duration]

        def frame(t):
            i = min(len(chapters)-1, bisect.bisect_right(starts,t)-1)
            phase = min(1,(t-starts[i])/(boundaries[i+1]-starts[i]))
            image = base.copy()
            draw = ImageDraw.Draw(image)
            if i == 0 and t < min(3.5, boundaries[1] * .55):
                image.paste(photo, (120, 487))
            else:
                artwork(image, draw, i, phase)
            text(image, chapters[i], 92, 1481, 49, accent, True)
            for y,line in enumerate(captions[i],1):
                text(image, line, 92, 1545+(y-1)*49, 36, ink)
            for j in range(len(chapters)):
                d = ImageDraw.Draw(image)
                x = 88 + j*310
                d.rounded_rectangle((x,1658,x+282,1667), radius=4, fill=accent if j<=i else panel)
            return image

        encode(args.output, frame, duration, audio, comment=photo_credit())
        print(json.dumps({"starts": starts, "duration": duration,
                          "narration": "gemini-2.5-flash-preview-tts" if audio else None}))
