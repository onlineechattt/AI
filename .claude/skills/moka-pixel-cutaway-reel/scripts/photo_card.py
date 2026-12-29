"""An attributed photograph held inside the visual area of an explainer."""
from functools import lru_cache
import json
from pathlib import Path

from PIL import Image, ImageDraw, ImageOps

from reelkit import text


ASSETS = Path(__file__).resolve().parents[1] / "assets"


@lru_cache(maxsize=1)
def photo_reference():
    return json.loads((ASSETS / "reference-photo.json").read_text(encoding="utf-8"))


def photo_credit():
    ref = photo_reference()
    return (f'{ref["caption"]} — {ref["author"]}. {ref["license"]} '
            f'{ref["licenseUrl"]} {ref["source"]} ({ref["changes"]}).')


def reference_card(width, height, ink, panel, accent):
    ref = photo_reference()
    card = Image.new("RGB", (width, height), panel)
    draw = ImageDraw.Draw(card)
    inset = round(width * .035)
    font = max(20, round(width * .036))
    lower = round(height * .20)
    with Image.open(ASSETS / "reference-photo.jpg") as picture:
        thumb = ImageOps.contain(picture.convert("RGB"), (width-2*inset, height-lower-2*inset),
                                Image.Resampling.LANCZOS)
    card.paste(thumb, ((width-thumb.width)//2, inset+(height-lower-2*inset-thumb.height)//2))
    draw.line((inset,height-lower,width-inset,height-lower),fill=accent,width=2)
    text(card, ref["caption"], inset, height-lower+5, font, ink, True, limit=width-2*inset)
    credit = f'{ref["author"]} · {ref["license"]} · Commons'
    text(card, credit, inset, height-lower+font+11, max(17,font-10), ink, limit=width-2*inset)
    return card
