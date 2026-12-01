"""De uitsnede op een lichtgrijs 4:5-vlak zetten, in één vaste beeldtaal.

Drie regels, en ze gelden voor alle 49:

1. Achtergrond #EFEEEA. Eén kleur, past bij surf-2 en zand uit het
   designsysteem en geeft op wit net genoeg scheiding.

2. Het product past in het middelste vierkant van het 4:5-vlak en vult
   daarvan 80 procent. Daardoor blijft het heel als de site er een cirkel
   of een vierkant van maakt, en dat doet hij in het menu en bij de
   cirkels op de etalage.

3. Het doek krimpt mee met een kleine bron. Acht originelen halen de
   1150px niet; die zouden bij een vast doek opgeblazen en zacht worden.
   De verhouding en de plaatsing blijven gelijk, alleen het aantal pixels
   verschilt. Dat ziet niemand, een opgeblazen foto wel.
"""
import json, os, sys
import numpy as np
from PIL import Image, ImageFilter

GRIJS   = (239, 238, 234)
DEEL    = 0.80
MAX_B, MAX_H = 1200, 1500
MIN_B        = 760

def doekmaat(langste_px):
    """Zo groot dat het product op ware grootte past, nooit groter dan 1200."""
    nodig = langste_px / DEEL
    b = int(min(MAX_B, max(MIN_B, round(nodig / 20) * 20)))
    return b, round(b * 1.25)

def bouw(pad_in, pad_uit, schaduw=True):
    im = Image.open(pad_in).convert("RGBA")
    alfa = np.asarray(im)[:, :, 3]
    ys, xs = np.where(alfa > 24)
    if len(ys) < 50: return None
    snee = im.crop((int(xs.min()), int(ys.min()), int(xs.max())+1, int(ys.max())+1))

    B, H = doekmaat(max(snee.width, snee.height))
    vak = int(min(B, H) * DEEL)
    f = min(vak / snee.width, vak / snee.height)
    nw, nh = max(1, round(snee.width * f)), max(1, round(snee.height * f))
    snee = snee.resize((nw, nh), Image.LANCZOS)

    doek = Image.new("RGBA", (B, H), GRIJS + (255,))
    px, py = (B - nw) // 2, (H - nh) // 2

    if schaduw:
        # Zonder iets onder het product lijkt een uitsnede opgeplakt; met te
        # veel wordt het een reclameplaatje. Dit is net genoeg om te landen.
        s = Image.new("L", (B, H), 0)
        s.paste(snee.getchannel("A").point(lambda v: int(v * 0.40)), (px, py + int(nh * 0.035)))
        s = s.filter(ImageFilter.GaussianBlur(min(B, H) * 0.028))
        doek = Image.alpha_composite(doek, Image.merge("RGBA", (
            Image.new("L", (B, H), 122), Image.new("L", (B, H), 120),
            Image.new("L", (B, H), 114), s)))

    doek.alpha_composite(snee, (px, py))
    doek.convert("RGB").save(pad_uit, "JPEG", quality=90, optimize=True, subsampling=1)
    return (B, H, nw, nh)
