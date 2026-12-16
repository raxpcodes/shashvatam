"""Make public/og.jpg, the picture shown when a link is shared (WhatsApp, Telegram...).
Usage: python3 scripts/make-og.py path/to/NotoSerifDevanagari.ttf
(the variable font from github.com/google/fonts, ofl/notoserifdevanagari). Needs Pillow with raqm."""
import sys
from PIL import Image, ImageDraw, ImageFont, features
assert features.check('raqm'), 'Pillow needs raqm for Devanagari shaping'
font_path = sys.argv[1]
W, H = 1200, 630
paper = Image.open('public/paper.webp').convert('RGB')
s = max(W / paper.width, H / paper.height)
paper = paper.resize((int(paper.width * s) + 1, int(paper.height * s) + 1))
img = paper.crop((0, 0, W, H))
# soft warm vignette at the edges so the centre reads clearly
from PIL import ImageFilter
mask = Image.new('L', (W, H), 255)
ImageDraw.Draw(mask).ellipse([-W * .15, -H * .35, W * 1.15, H * 1.35], fill=0)
mask = mask.filter(ImageFilter.GaussianBlur(120)).point(lambda v: v * 55 // 255)
img = Image.composite(Image.new('RGB', (W, H), (150, 100, 40)), img, mask)
d = ImageDraw.Draw(img)

def font(size, weight):
    f = ImageFont.truetype(font_path, size, layout_engine=ImageFont.Layout.RAQM)
    f.set_variation_by_axes([weight, 100])
    return f

ink, accent, soft = (42, 28, 16), (138, 58, 18), (110, 82, 55)
def centred(text, y, f, fill):
    w = d.textlength(text, font=f, language='hi')
    d.text(((W - w) / 2, y), text, font=f, fill=fill, language='hi')

centred('॥ श्री सीताराम ॥', 120, font(34, 500), accent)
centred('शाश्वतम्', 200, font(150, 600), ink)
# ornament rule
cy = 430
d.line([(W / 2 - 230, cy), (W / 2 - 30, cy)], fill=(190, 150, 90), width=2)
d.line([(W / 2 + 30, cy), (W / 2 + 230, cy)], fill=(190, 150, 90), width=2)
d.ellipse([W / 2 - 7, cy - 7, W / 2 + 7, cy + 7], outline=accent, width=2)
centred('प्रिय चौपाइयाँ, दोहे, श्लोक, स्तोत्र और संत वाणी', 465, font(40, 400), soft)
img.save('public/og.jpg', quality=86, optimize=True, progressive=True)
print('wrote public/og.jpg')
