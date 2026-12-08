"""Builds uniform 16:9 project covers from each repo's own screenshots.
Usage: python3 build-covers.py <repos_dir> <out_dir>"""
import sys
from pathlib import Path
from PIL import Image, ImageDraw

repos, out = Path(sys.argv[1]), Path(sys.argv[2])
W, H = 1200, 675
BG, GRID, BORDER, AMBER = (11, 14, 20), (22, 28, 38), (40, 50, 64), (245, 165, 36)


def canvas():
    im = Image.new('RGB', (W, H), BG)
    d = ImageDraw.Draw(im)
    for x in range(0, W, 24):
        d.line([(x, 0), (x, H)], fill=GRID)
    for y in range(0, H, 24):
        d.line([(0, y), (W, y)], fill=GRID)
    return im


def rounded(img, r):
    mask = Image.new('L', img.size, 0)
    ImageDraw.Draw(mask).rounded_rectangle([0, 0, img.size[0] - 1, img.size[1] - 1], r, fill=255)
    return img, mask


def place(im, shot, x, y, r=14):
    shot, mask = rounded(shot.convert('RGB'), r)
    ImageDraw.Draw(im).rounded_rectangle([x - 2, y - 2, x + shot.size[0] + 1, y + shot.size[1] + 1], r + 2, fill=BORDER)
    im.paste(shot, (x, y), mask)


def fit(img, w, h, resample=Image.LANCZOS):
    s = min(w / img.width, h / img.height)
    return img.resize((round(img.width * s), round(img.height * s)), resample)


def centered(im, shot):
    place(im, shot, (W - shot.width) // 2, (H - shot.height) // 2)


# CodeQuest: top of the tall dashboard screenshot
im = canvas()
dash = Image.open(repos / 'CodeQuest/docs/images/dashboard.webp')
dash = dash.crop((0, 0, dash.width, round(dash.width * 9 / 16)))
centered(im, fit(dash, 1110, 620))
im.save(out / 'cover-codequest.webp', quality=86)

# API Architect
im = canvas()
centered(im, fit(Image.open(repos / 'API-Architect/docs/images/api-designer.png'), 1110, 600))
im.save(out / 'cover-api-architect.webp', quality=88)

# Overlo4d: three phone mockups side by side
im = canvas()
phones = [fit(Image.open(repos / f'Overlo4d/docs/images/screen-{n}.png'), 400, 590) for n in ('home', 'workout', 'progress')]
gap = 44
x = (W - sum(p.width for p in phones) - gap * 2) // 2
for p in phones:
    place(im, p, x, (H - p.height) // 2, r=34)
    x += p.width + gap
im.save(out / 'cover-overlo4d.webp', quality=86)

# Bastion TD: pixel art, so scale with nearest-neighbour
im = canvas()
centered(im, fit(Image.open(repos / 'BastionTD/docs/screenshots/05-landscape.png'), 1110, 600, Image.NEAREST))
im.save(out / 'cover-bastiontd.webp', quality=90)

for f in sorted(out.glob('cover-*.webp')):
    print(f.name, f.stat().st_size // 1024, 'KB')
