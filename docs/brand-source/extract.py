import numpy as np
from PIL import Image

SRC = "logo-edendws.png"
OUT = "brand-source"

im = Image.open(SRC).convert("RGBA")
# trim outer rounded-card border (computed empirically: 15px)
im = im.crop((15, 15, im.width - 15, im.height - 15))
arr = np.array(im)

bg = np.array([253, 253, 253])

def alpha_cutout(a, near=12, feather=55):
    """Turn near-white background into transparency, keep ink opaque."""
    a = a.copy()
    rgb = a[:, :, :3].astype(int)
    dist = np.abs(rgb - bg).sum(axis=2)
    alpha = np.clip((dist - near) / (feather - near), 0, 1)
    alpha = (alpha * 255).astype(np.uint8)
    a[:, :, 3] = np.maximum(alpha, 0)
    # keep original alpha where already transparent
    return a

def whiten(a):
    """Replace all opaque ink with pure white, keep alpha channel (for dark bg)."""
    a = a.copy()
    a[:, :, 0] = 255
    a[:, :, 1] = 255
    a[:, :, 2] = 255
    return a

def crop_pad(a, box, pad):
    x0, y0, x1, y1 = box
    x0 = max(0, x0 - pad)
    y0 = max(0, y0 - pad)
    x1 = min(a.shape[1], x1 + pad)
    y1 = min(a.shape[0], y1 + pad)
    return a[y0:y1, x0:x1]

cut = alpha_cutout(arr)

# regions found via ink-density analysis (row/col bands)
SYMBOL = (188, 75, 586, 458)
WORDMARK = (99, 495, 668, 681)   # EDEN + DATAWIZE, no tagline
FULL = (99, 75, 668, 681)        # symbol + wordmark
FULL_TAGLINE = (99, 75, 668, 734)  # symbol + wordmark + tagline

def save(a, name):
    Image.fromarray(a, "RGBA").save(f"{OUT}/{name}.png")

# 1) Symbol only (icon mark) - color, transparent bg
symbol = crop_pad(cut, SYMBOL, 24)
save(symbol, "symbol-color")

# 2) Symbol only - white silhouette (for dark backgrounds)
save(whiten(symbol), "symbol-white")

# 3) Vertical lockup (symbol above wordmark) - color, transparent - for footer/about
vert = crop_pad(cut, FULL, 20)
save(vert, "lockup-vertical-color")
save(whiten(vert), "lockup-vertical-white")

# 4) Vertical lockup with tagline - color - for footer/legal
vert_tag = crop_pad(cut, FULL_TAGLINE, 20)
save(vert_tag, "lockup-vertical-tagline-color")
save(whiten(vert_tag), "lockup-vertical-tagline-white")

# 5) Horizontal simplified navbar lockup: symbol (left) + wordmark (right), single row
sym_crop = crop_pad(cut, SYMBOL, 6)
word_crop = crop_pad(cut, WORDMARK, 6)

target_h = 96
def resize_h(a, h):
    img = Image.fromarray(a, "RGBA")
    w = int(img.width * (h / img.height))
    return np.array(img.resize((w, h), Image.LANCZOS))

sym_r = resize_h(sym_crop, target_h)
word_r = resize_h(word_crop, int(target_h * 0.62))

gap = 18
canvas_w = sym_r.shape[1] + gap + word_r.shape[1]
canvas_h = target_h
canvas = np.zeros((canvas_h, canvas_w, 4), dtype=np.uint8)
canvas[0:sym_r.shape[0], 0:sym_r.shape[1]] = sym_r
y_off = (canvas_h - word_r.shape[0]) // 2
canvas[y_off:y_off + word_r.shape[0], sym_r.shape[1] + gap: sym_r.shape[1] + gap + word_r.shape[1]] = word_r

save(canvas, "lockup-horizontal-color")
save(whiten(canvas), "lockup-horizontal-white")

# 6) Favicon: symbol on square transparent canvas, padded evenly
sq = crop_pad(cut, SYMBOL, 30)
h, w = sq.shape[:2]
side = max(h, w)
square = np.zeros((side, side, 4), dtype=np.uint8)
y0 = (side - h) // 2
x0 = (side - w) // 2
square[y0:y0 + h, x0:x0 + w] = sq
fav_img = Image.fromarray(square, "RGBA")
fav_img.resize((512, 512), Image.LANCZOS).save(f"{OUT}/favicon-512.png")
fav_img.resize((192, 192), Image.LANCZOS).save(f"{OUT}/favicon-192.png")
fav_img.resize((32, 32), Image.LANCZOS).save(f"{OUT}/favicon-32.png")

# 7) Opaque light-background card version (symbol on white rounded card) for social preview
card = Image.new("RGBA", (1200, 630), (247, 250, 252, 255))
lockup = Image.fromarray(vert, "RGBA")
scale = 420 / lockup.height
lockup_r = lockup.resize((int(lockup.width * scale), 420), Image.LANCZOS)
card.paste(lockup_r, ((1200 - lockup_r.width) // 2, (630 - lockup_r.height) // 2), lockup_r)
card.convert("RGB").save(f"{OUT}/social-card.png")

print("done")
for n in ["symbol-color","symbol-white","lockup-vertical-color","lockup-vertical-white",
          "lockup-vertical-tagline-color","lockup-vertical-tagline-white",
          "lockup-horizontal-color","lockup-horizontal-white","favicon-512","favicon-192","favicon-32","social-card"]:
    img = Image.open(f"{OUT}/{n}.png")
    print(n, img.size)
