"""Lokale uitsnede. Gratis, en voor een uniforme achtergrond nauwkeuriger
dan een model, want we raden niks: we meten de achtergrondkleur en halen
alles weg dat daarvandaan aan de rand te bereiken is.

Elke uitsnede beoordeelt zichzelf. Wat niet door de keuring komt gaat naar
Higgsfield; de rest kost niets."""
import json, os
from collections import deque
import numpy as np
from PIL import Image

BRON = "/tmp/claude-0/beeld/bron"
UIT  = "/tmp/claude-0/beeld/snede"
os.makedirs(UIT, exist_ok=True)

def randkleur(a):
    h, w, _ = a.shape
    b = max(4, int(min(h, w) * 0.035))
    rand = np.concatenate([a[:b].reshape(-1,3), a[-b:].reshape(-1,3),
                           a[:, :b].reshape(-1,3), a[:, -b:].reshape(-1,3)])
    return np.median(rand, axis=0), float(rand.std(axis=0).mean())

def buiten(bgachtig):
    """Vlakken die vanaf de rand te belopen zijn, met een wachtrij."""
    h, w = bgachtig.shape
    uit = np.zeros((h, w), bool)
    q = deque()
    for y in (0, h-1):
        for x in range(w):
            if bgachtig[y, x] and not uit[y, x]: uit[y, x] = True; q.append((y, x))
    for x in (0, w-1):
        for y in range(h):
            if bgachtig[y, x] and not uit[y, x]: uit[y, x] = True; q.append((y, x))
    while q:
        y, x = q.popleft()
        for dy, dx in ((1,0),(-1,0),(0,1),(0,-1)):
            ny, nx = y+dy, x+dx
            if 0 <= ny < h and 0 <= nx < w and bgachtig[ny, nx] and not uit[ny, nx]:
                uit[ny, nx] = True; q.append((ny, nx))
    return uit

def brokken(m):
    """Samenhangende vlakken, grootste eerst."""
    h, w = m.shape
    label = np.zeros((h, w), np.int32)
    maten = []
    n = 0
    for sy in range(h):
        for sx in range(w):
            if m[sy, sx] and label[sy, sx] == 0:
                n += 1; k = 0
                q = deque([(sy, sx)]); label[sy, sx] = n
                while q:
                    y, x = q.popleft(); k += 1
                    for dy, dx in ((1,0),(-1,0),(0,1),(0,-1)):
                        ny, nx = y+dy, x+dx
                        if 0 <= ny < h and 0 <= nx < w and m[ny, nx] and label[ny, nx] == 0:
                            label[ny, nx] = n; q.append((ny, nx))
                maten.append((k, n))
    maten.sort(reverse=True)
    return label, maten

def snij(pad, klein=460):
    im = Image.open(pad).convert("RGB")
    vol = np.asarray(im, np.float32)
    bg, spreiding = randkleur(vol)

    T = max(20.0, 2.6 * spreiding)
    kl = im.resize((klein, max(1, round(klein * im.height / im.width))), Image.BILINEAR) \
         if im.width >= im.height else \
         im.resize((max(1, round(klein * im.width / im.height)), klein), Image.BILINEAR)
    ak = np.asarray(kl, np.float32)
    dk = np.abs(ak - bg).max(axis=2)

    uitw = buiten(dk <= T)
    m = ~uitw
    label, maten = brokken(m)
    if not maten:
        return None, {"reden": "geen vlak gevonden"}
    grootste = maten[0][0]
    houden = np.zeros_like(m)
    for k, n in maten:
        if k >= 0.14 * grootste:        # paar schoenen, twee mouwen
            houden |= (label == n)

    # terug naar volle grootte, en daar de rand verfijnen met het echte verschil
    mk = Image.fromarray((houden * 255).astype(np.uint8)).resize(im.size, Image.BILINEAR)
    grof = np.asarray(mk, np.float32) / 255.0
    dv = np.abs(vol - bg).max(axis=2)
    fijn = np.clip((dv - T * 0.55) / (T * 1.1), 0, 1)
    alfa = np.clip(grof * 1.25, 0, 1) * np.where(grof > 0.55, np.maximum(fijn, 0.55), fijn)
    alfa = np.clip(alfa, 0, 1)

    ys, xs = np.where(alfa > 0.5)
    if len(ys) < 50:
        return None, {"reden": "bijna niets over"}
    dek = float((alfa > 0.5).mean())
    h, w = alfa.shape
    marge = max(2, int(min(h, w) * 0.01))
    raakt = sum([
        bool((alfa[:marge] > 0.5).mean() > 0.06), bool((alfa[-marge:] > 0.5).mean() > 0.06),
        bool((alfa[:, :marge] > 0.5).mean() > 0.06), bool((alfa[:, -marge:] > 0.5).mean() > 0.06)])

    keur = {"spreiding": round(spreiding,1), "dek": round(dek,3), "raakt_randen": raakt,
            "bg": [round(float(x)) for x in bg], "T": round(T,1)}
    keur["goed"] = bool(spreiding <= 20 and 0.04 <= dek <= 0.82 and raakt <= 2)
    if not keur["goed"]:
        keur["reden"] = ("drukke achtergrond" if spreiding > 20 else
                         "product vult het beeld" if raakt > 2 else
                         f"dekking {dek:.2f} onbruikbaar")

    rgba = np.dstack([np.asarray(im, np.uint8), (alfa * 255).astype(np.uint8)])
    return Image.fromarray(rgba, "RGBA"), keur

