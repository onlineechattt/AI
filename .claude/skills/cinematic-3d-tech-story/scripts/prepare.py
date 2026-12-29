"""Build the project entry point from measured narration marks."""
import argparse
import json
import math
from pathlib import Path
import subprocess


def run():
    parser=argparse.ArgumentParser()
    parser.add_argument("project",type=Path)
    parser.add_argument("voice",type=Path)
    parser.add_argument("marks",type=Path)
    parser.add_argument("--watermark",default="")
    args=parser.parse_args()
    starts=json.loads(args.marks.read_text())
    voice=float(subprocess.check_output(["ffprobe","-v","error","-show_entries","format=duration",
                                         "-of","csv=p=0",str(args.voice)],text=True))
    if (not starts or starts[0] != 0 or
        any(not math.isfinite(t) for t in starts+[voice]) or
        any(b-a<1.4 for a,b in zip(starts,starts[1:]+[voice]))):
        raise SystemExit("Marks must begin at zero and match the measured scene starts")
    duration=math.ceil((voice+.60)*30)/30
    timing={"starts":starts,"duration":duration,"watermark":args.watermark}
    template=(args.project/"index.html.in").read_text()
    js=json.dumps(timing,ensure_ascii=False).replace("<",r"\u003c")
    (args.project/"index.html").write_text(template.replace("__DURATION__",str(duration)).replace("__TIMING__",js))
    print(f"{duration:.3f}s · {len(starts)} scenes")


if __name__=="__main__":
    run()
