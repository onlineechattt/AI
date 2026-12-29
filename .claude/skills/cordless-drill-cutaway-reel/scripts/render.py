"""Render one Thai Reel using a shared frame and audio clock."""
import argparse
import os
from pathlib import Path
import random

from core import encode, mix
from mode import MODE, SEEDED
from photo_card import photo_credit
from scenes import SCENES


def main():
    parser = argparse.ArgumentParser(description="สร้างวิดีโอภาษาไทยแนวตั้ง")
    parser.add_argument("--output", required=True, type=Path)
    parser.add_argument("--handle", default=os.getenv("VIDEO_HANDLE", ""),
                        help="Creator watermark (default: VIDEO_HANDLE)")
    if SEEDED:
        parser.add_argument("--seed", type=int)
    args = parser.parse_args()
    seed = getattr(args, "seed", None)
    if seed is not None and seed < 0:
        parser.error("เลขสุ่มต้องไม่ติดลบ")
    rng = random.Random(seed if SEEDED else 0)
    duration, frame, events, fill = SCENES[MODE](rng, args.handle)
    encode(args.output, frame, duration, mix(duration, events, fill), comment=photo_credit())
    print(f"เรนเดอร์เสร็จ {duration:g} วินาที")


if __name__ == "__main__":
    main()
