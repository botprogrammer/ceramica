"""The pictures design 5, Industrial, is made of: cast concrete, old brick, worn leather and
reclaimed wood. Concrete, brick and leather start from ambientCG scans (CC0, in
assets-src/ambientcg, see scripts/fetch-sources.mjs); the wood is drawn from numbers.
Used by industrial.py, which makes them the first time it needs them.
"""
import os
import numpy as np
from PIL import Image
from textures import noise, wood

HERE = os.path.dirname(os.path.abspath(__file__))
SCANS = os.path.abspath(os.path.join(HERE, '..', '..', 'assets-src', 'ambientcg'))


def scan(name, size):
    return np.asarray(Image.open(f'{SCANS}/{name}.jpg').convert('RGB').resize((size, size), Image.LANCZOS), float)


def slopes(normals):
    """A normal map's pictures as slopes (to the right, up), so two can be added."""
    n = normals / 127.5 - 1
    return n[..., 0] / np.maximum(n[..., 2], .2), n[..., 1] / np.maximum(n[..., 2], .2)


def from_slopes(sx, sy):
    n = np.dstack([sx, sy, np.ones_like(sx)])
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    return Image.fromarray(np.clip((n * .5 + .5) * 255, 0, 255).astype(np.uint8))


def picture(rgb):
    return Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8))


def concrete(size=2048):
    """2.4 x 2.4 m of cast concrete: two sheets of formwork, one above the other, with their joints
    and the holes of the ties that held them. Repeats at its edges."""
    metres, sheet = 2.4, 1.2
    rng = np.random.default_rng(12)
    px = metres / size
    grain, bumps = scan('Concrete006_2K-JPG_Color', size // 2).mean(2), scan('Concrete006_2K-JPG_NormalGL', size // 2)
    half = size // 2
    light = np.zeros((size, size))
    sx, sy = np.zeros((size, size)), np.zeros((size, size))
    for row in (0, 1):
        for col in (0, 1):
            shift = rng.integers(0, half, 2)
            put = (slice(row * half, row * half + half), slice(col * half, col * half + half))
            if col:  # one sheet runs over both columns, so its picture must too
                shift = last
            last = shift
            light[put] = np.roll(grain, shift, (0, 1)) - grain.mean()
            a, b = slopes(np.roll(bumps, shift, (0, 1)))
            sx[put], sy[put] = a * .09, b * .09  # the scan is far bumpier than a cast wall
    s = (size, size)
    y, x = (np.mgrid[0:size, 0:size] + .5) * px
    clouds = 7 * noise(s, (3, 2), rng) + 5 * noise(s, (7, 5), rng) + 3.5 * noise(s, (17, 13), rng)
    runs = 3.5 * noise(s, (3, 46), rng) * (.5 + .5 * noise(s, (4, 5), rng))  # faint streaks where water ran down
    tone = np.where((y // sheet).astype(int) == 0, 3.0, -3.5)
    v = 150 + 1.25 * light + clouds + runs + tone
    # The joints: a level one every 1.2 m and an upright one every 2.4 m, with a lip of cement beside them.
    height = np.zeros(s)
    for d in (np.abs((y + sheet / 2) % sheet - sheet / 2), np.abs((x + metres / 2) % metres - metres / 2)):
        ragged = d + .0010 * noise(s, (90, 90), rng)
        joint = np.clip(1 - ragged / .0036, 0, 1)
        lip = np.exp(-((ragged - .008) / .005) ** 2)
        height -= .0035 * joint
        height += .0005 * lip
        v -= 58 * joint ** .7
        v += 4 * lip - 5 * np.exp(-(d / .03) ** 2)
    # The tie holes, plugged a finger deep.
    for hx in (.3, .9, 1.5, 2.1):
        for hy in (.3, .9, 1.5, 2.1):
            r = np.hypot(x - hx, y - hy)
            hole = np.clip((.0135 - r) / .0025, 0, 1)
            height -= .008 * hole
            v -= 70 * hole
            v += 7 * np.exp(-((r - .021) / .006) ** 2)
            below = (y > hy) & (np.abs(x - hx) < .02)  # and a stain below each
            v -= below * 7 * np.exp(-(np.abs(x - hx) / .008) ** 2) * np.exp(-(y - hy) / .16) * (r > .014)
    sx -= (np.roll(height, -1, 1) - np.roll(height, 1, 1)) / (2 * px)
    sy += (np.roll(height, -1, 0) - np.roll(height, 1, 0)) / (2 * px)
    warm = noise(s, (4, 3), rng)[..., None]
    rgb = v[..., None] * (np.array([1.010, 1.0, .984]) + .010 * warm * np.array([1, 0, -1.6]))
    return picture(rgb), from_slopes(sx, sy).resize((size // 2, size // 2), Image.LANCZOS)


def brick(size=1536):
    """1.5 m of an old brick wall."""
    c = scan('Bricks094_2K-JPG_Color', size)
    ao = scan('Bricks094_2K-JPG_AmbientOcclusion', size).mean(2)[..., None] / 255
    # The room's light is soft, so the joints get back the shade the scan took out.
    c = c * (.35 + .65 * ao)
    grey = c.mean(2, keepdims=True)
    c = (grey + (c - grey) * .80) * np.array([1.04, .985, 1.0])
    sx, sy = slopes(scan('Bricks094_2K-JPG_NormalGL', size))
    return picture(c * 1.10), from_slopes(sx * 1.25, sy * 1.25).resize((1024, 1024), Image.LANCZOS)


def leather(size=1024):
    """0.6 m of cognac leather that has been sat on for years: pebbled, creased, rubbed pale in places."""
    rng = np.random.default_rng(41)
    s = (size, size)
    grain = scan('Leather028_2K-JPG_Color', size).mean(2)
    grain = (grain - grain.mean()) / grain.std()
    cracks = scan('Leather033A_2K-JPG_Color', size).mean(2)
    cracks = np.clip((cracks - np.percentile(cracks, 62)) / (np.percentile(cracks, 99.5) - np.percentile(cracks, 62)), 0, 1)
    worn = np.clip(.5 + .8 * noise(s, (3, 3), rng) + .5 * noise(s, (7, 7), rng), 0, 1)
    cloud = .6 * noise(s, (4, 4), rng) + .4 * noise(s, (11, 11), rng) + .25 * noise(s, (31, 31), rng)
    v = .54 + .11 * cloud + .022 * grain + .19 * cracks * worn + .05 * (worn - .5)
    dark, mid, pale = np.array([44, 25, 17.0]), np.array([124, 74, 45.0]), np.array([190, 144, 106.0])
    v = np.clip(v, 0, 1)[..., None]
    rgb = np.where(v < .5, dark + (mid - dark) * v * 2, mid + (pale - mid) * (v - .5) * 2)
    ax, ay = slopes(scan('Leather028_2K-JPG_NormalGL', size))
    bx, by = slopes(scan('Leather033A_2K-JPG_NormalGL', size))
    rough = np.clip(.60 - .13 * worn + .16 * cracks - .02 * grain, 0, 1)
    orm = Image.fromarray(np.dstack([np.full(s, 255), rough * 255, np.zeros(s)]).astype(np.uint8))
    return picture(rgb), from_slopes(ax * .9 + bx * .9, ay * .9 + by * .9), orm


def reclaimed():
    """Old beams sawn into boards: brown, dry, with open grain."""
    return wood(1024, 57, ((44, 30, 21), (104, 74, 51), (160, 126, 93)), .50, 1.45, .30, .62)


def artwork(w=900, h=1200):
    """The print in the steel frame: our own, ink and rust on rough paper."""
    rng = np.random.default_rng(77)
    s = (h, w)
    y, x = np.mgrid[0:h, 0:w] / w
    paper = np.array([226, 216, 198.0]) + 5 * noise(s, (120, 90), rng)[..., None] + 4 * noise(s, (6, 5), rng)[..., None]
    img = paper.copy()

    def ink(mask, colour, dry):
        """Rolled on by hand: it misses spots of the rough paper."""
        grain = .5 * noise(s, (300, 225), rng) + .5 * noise(s, (60, 45), rng) + .5 * noise(s, (5, 4), rng)
        a = np.clip(mask, 0, 1) * np.clip(1.25 - dry * (1 + grain), .0, .97)
        img[:] = img * (1 - a[..., None]) + np.array(colour, float) * a[..., None]
    edge = .004 * noise(s, (80, 60), rng)
    inside = lambda d: (d + edge) / .0022
    ink(inside(.255 - np.hypot(x - .60, y - .42)), (158, 74, 38), .22)
    ink(np.minimum(inside(x - .16), np.minimum(inside(.47 - x), np.minimum(inside(y - .30), inside(1.12 - y)))), (34, 33, 33), .20)
    ink(np.minimum(inside(x - .47), np.minimum(inside(.84 - x), np.minimum(inside(y - .80), inside(1.12 - y)))), (120, 116, 108), .34)
    ink(inside(.0045 - np.abs(np.hypot(x - .47, y - .80) - .30)), (34, 33, 33), .15)
    ink(np.minimum(inside(.004 - np.abs(y - 1.18)), np.minimum(inside(x - .16), inside(.84 - x))), (34, 33, 33), .15)
    return (picture(img),)


def brushed(size=768):
    """0.8 m of brushed stainless steel: long fine scratches, a few swirls and dull spots from years of wiping. Its scratches run left to right."""
    rng = np.random.default_rng(19)
    s = (size, size)
    grain = .6 * noise(s, (size // 2, 5), rng) + .4 * noise(s, (size // 3, 11), rng)
    dull = .6 * noise(s, (4, 5), rng) + .4 * noise(s, (11, 13), rng)
    v = 178 + 9 * grain + 5 * dull
    rough = np.clip(.34 + .05 * grain + .06 * dull, .2, .6)
    orm = Image.fromarray(np.dstack([np.full(s, 255), rough * 255, np.full(s, 255)]).astype(np.uint8))
    return picture(v[..., None] * np.array([1.0, .992, .975])), from_slopes(np.zeros(s), grain * .05), orm


PICTURES = {
    'brushed': (brushed, ('brushed', 'brushed-n', 'brushed-orm')),
    'artwork': (artwork, ('artwork',)),
    'concrete': (concrete, ('concrete', 'concrete-n')),
    'brick': (brick, ('brick', 'brick-n')),
    'leather': (leather, ('leather', 'leather-n', 'leather-orm')),
    'reclaimed': (reclaimed, ('reclaimed', 'reclaimed-n', 'reclaimed-orm')),
}


def make(name, folder):
    """The files of one of them, made if they aren't there yet: colour, normals and roughness (or None)."""
    draw, files = PICTURES[name]
    paths = [f'{folder}/{f}.png' for f in files]
    if not all(os.path.exists(p) for p in paths):
        for p, img in zip(paths, draw()):
            img.save(p)
    return tuple((paths + [None, None])[:3])
