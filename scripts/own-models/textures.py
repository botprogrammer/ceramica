"""Draws the pictures our own models use: teak, and the pile of a towel.

Everything is made here from numbers, so there is no licence to follow.
"""
import numpy as np
from PIL import Image


def noise(shape, cells, rng):
    """Smooth random hills: `cells` (down, across) hills over the picture, repeating at its edges."""
    grid = rng.random(cells)
    out = np.zeros(shape)
    ys = np.linspace(0, cells[0], shape[0], endpoint=False)
    xs = np.linspace(0, cells[1], shape[1], endpoint=False)
    y0, x0 = np.floor(ys).astype(int), np.floor(xs).astype(int)
    fy, fx = ys - y0, xs - x0
    fy, fx = (fy * fy * (3 - 2 * fy))[:, None], (fx * fx * (3 - 2 * fx))[None, :]
    g = lambda dy, dx: grid[np.ix_((y0 + dy) % cells[0], (x0 + dx) % cells[1])]
    out = (g(0, 0) * (1 - fx) + g(0, 1) * fx) * (1 - fy) + (g(1, 0) * (1 - fx) + g(1, 1) * fx) * fy
    return out * 2 - 1


def normal_map(height, strength):
    """Turns heights (repeating at the edges) into a normal map."""
    dx = (np.roll(height, -1, 1) - np.roll(height, 1, 1)) * strength
    dy = (np.roll(height, -1, 0) - np.roll(height, 1, 0)) * strength
    n = np.dstack([-dx, dy, np.ones_like(height)])
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    return Image.fromarray(((n * 0.5 + 0.5) * 255).astype(np.uint8))


def lines(x, count, rng):
    """Random soft stripes: `count` of them across, read at the (bent) places x."""
    v = rng.random(count + 1)
    v[-1] = v[0]
    p = (x % 1) * count
    k = np.floor(p).astype(int)
    f = p - k
    f = f * f * (3 - 2 * f)
    return (v[k] * (1 - f) + v[k + 1] * f) * 2 - 1


def wood(size, seed, tones, base, contrast, pore, rough):
    """Straight-grained wood, the grain running down the picture: about 0.6 m of wood each way.
    `tones` = its darkest, middle and lightest colour; `pore` = how dark the pores are."""
    rng = np.random.default_rng(seed)
    s = (size, size)
    x = np.linspace(0, 1, size, endpoint=False)[None, :]
    # The grain wanders slowly from side to side, all of it together.
    bent = x + 0.022 * noise(s, (2, 2), rng) + 0.007 * noise(s, (4, 6), rng) + 0.0012 * noise(s, (16, 30), rng)
    # Growth rings are stripes of every width; each keeps its own darkness along the board.
    rings = 0.45 * lines(bent, 9, rng) + 0.5 * lines(bent, 31, rng) + 0.55 * lines(bent, 90, rng) + 0.35 * lines(bent, 230, rng)
    sharp = np.clip(lines(bent, 60, rng) - 0.55, 0, 1) * 1.6  # a few narrow dark lines
    fibre = 0.6 * noise(s, (10, 340), rng) + 0.4 * noise(s, (24, 500), rng)
    pores = np.clip(noise(s, (90, 480), rng) - 0.5, 0, 1) * 1.5
    v = base + contrast * (0.105 * rings - 0.16 * sharp + 0.045 * fibre + 0.05 * noise(s, (2, 3), rng)) - pore * pores
    v = np.clip(v, 0, 1)[..., None]
    dark, mid, light = (np.array(t, float) for t in tones)
    rgb = np.where(v < 0.5, dark + (mid - dark) * v * 2, mid + (light - mid) * (v - 0.5) * 2)
    colour = Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8))
    height = 0.25 * rings - 0.4 * sharp - 0.8 * pores + 0.25 * fibre
    r = np.clip(rough - 0.04 * rings + 0.08 * sharp + 0.2 * pores + 0.03 * fibre, 0, 1)
    # glTF: green = roughness, blue = metalness.
    orm = Image.fromarray(np.dstack([np.full(s, 255), r * 255, np.zeros(s)]).astype(np.uint8))
    return colour, normal_map(height, 0.35), orm


def teak():
    return wood(1024, 11, ((58, 32, 18), (118, 72, 41), (172, 118, 74)), 0.56, 1.0, 0.13, 0.43)


def oak():
    """Pale oak with a white oil finish: quiet, not golden, with fine darker pores."""
    return wood(1024, 29, ((160, 134, 104), (209, 186, 154), (229, 211, 184)), 0.58, 0.85, 0.20, 0.55)


def chunky(size=768, threads=36, seed=33, tint=(224, 212, 191), depth=1.0):
    """A thick, soft basket weave in undyed wool (0.16 m of it): colour and normal map.
    Every yarn has its own shade, as in cloth woven from natural fibres."""
    rng = np.random.default_rng(seed)
    s = (size, size)
    y, x = np.mgrid[0:size, 0:size] / size
    u = (x + .20 / threads * noise(s, (14, 14), rng) + .05 / threads * noise(s, (90, 90), rng)) * threads
    v = (y + .20 / threads * noise(s, (14, 14), rng) + .05 / threads * noise(s, (90, 90), rng)) * threads
    iu, iv = np.floor(u).astype(int), np.floor(v).astype(int)
    fu, fv = u - iu - .5, v - iv - .5
    over = (iu + iv) % 2 == 0  # the upright yarn is on top here, the level one elsewhere
    across, along = np.where(over, fu, fv), np.where(over, fv, fu)
    # A round yarn that dives under its neighbours at both ends.
    h = np.sqrt(np.clip(1 - (across / .56) ** 2, 0, 1)) * np.sqrt(np.clip(1 - (along / .72) ** 2, 0, 1))
    twist = np.sin((along * 2.2 + across * 1.6) * 2 * np.pi)  # the ply of the yarn
    fuzz = .6 * noise(s, (190, 190), rng) + .4 * noise(s, (380, 380), rng)
    shade_u, shade_v = rng.normal(0, 1, threads), rng.normal(0, 1, threads)
    yarn = np.where(over, shade_u[iu % threads], shade_v[iv % threads])
    fleck = np.clip(noise(s, (64, 64), rng) - .55, 0, 1) * 2
    light = .99 + depth * (.20 * h - .20 + .008 * yarn + .030 * twist * h + .05 * fuzz + .03 * noise(s, (40, 40), rng) - .12 * fleck)
    rgb = np.array(tint, float) * light[..., None]
    return Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)), normal_map(h + .10 * twist * h + .16 * fuzz, 1.1)


def slat_wall(oak, width=1.25, height=1.2, count=16, slat=.044, size=1024, seed=91):
    """A picture of a slat wall, colour and normal map: `count` oak slats across `width` on dark felt.

    From across a large room a slat is only a few pixels wide. Real ones then break up into
    waves on a phone's screen; a picture is averaged by the graphics card and stays calm.
    """
    rng = np.random.default_rng(seed)
    wood = np.asarray(oak.convert('RGB'), float)
    n = wood.shape[0]                              # shows 0.6 m
    y = (np.arange(size) / size * height / .6 * n).astype(int)
    rgb = np.zeros((size, size, 3)) + np.array((52, 46, 39), float)
    lift = np.zeros(size)
    x = (np.arange(size) + .5) / size * width
    pitch = width / count
    for i in range(count):
        d = np.abs(x - pitch * (i + .5))
        on = d < slat / 2
        cols = ((x[on] + rng.random() * .6) / .6 * n).astype(int) % n
        rows = (y + int(rng.random() * n)) % n
        near = np.clip((slat / 2 - d[on]) / .004, 0, 1)          # darker just at its edge
        rgb[:, on] = wood[cols][:, rows].transpose(1, 0, 2) * (.72 + .28 * near)[None, :, None] * (.95 + .08 * rng.random())
        lift[on] = np.sqrt(near)
    height_map = np.repeat(lift[None, :], size, 0)
    return Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)), normal_map(height_map, 1.6)


def washi(size=512, seed=71):
    """Handmade paper (0.5 m of it): cloudy pulp with long, pale fibres in it. Colour and normal map."""
    rng = np.random.default_rng(seed)
    s = (size, size)
    pulp = .5 * noise(s, (6, 6), rng) + .3 * noise(s, (24, 24), rng) + .2 * noise(s, (160, 160), rng)
    fibres = np.zeros(s)
    for _ in range(420):
        x, y, a = rng.random() * size, rng.random() * size, rng.random() * 2 * np.pi
        turn, strong = (rng.random() - .5) * .05, .25 + .75 * rng.random()
        for _ in range(int(30 + 70 * rng.random())):
            fibres[int(y) % size, int(x) % size] = strong
            x, y, a = x + np.cos(a), y + np.sin(a), a + turn
    soft = (fibres + np.roll(fibres, 1, 0) + np.roll(fibres, 1, 1) + np.roll(fibres, (1, 1), (0, 1))) / 4
    light = .965 + .022 * pulp + .05 * soft
    rgb = np.array((247, 242, 230), float) * light[..., None]
    return Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)), normal_map(.6 * pulp + soft, .5)


def stoneware(tint, speck, size=512, seed=81, specks=900):
    """A matt glaze with iron specks (0.3 m of it), as a colour picture."""
    rng = np.random.default_rng(seed)
    s = (size, size)
    cloud = .6 * noise(s, (4, 4), rng) + .4 * noise(s, (13, 13), rng)
    mask = np.zeros(s)
    ys, xs = np.mgrid[-4:5, -4:5]
    for _ in range(specks):
        r = .5 + 1.5 * rng.random() ** 4
        spot = np.clip(r + .7 - np.hypot(xs, ys), 0, 1) * (.35 + .65 * rng.random())
        cy, cx = rng.integers(size, size=2)
        iy, ix = (cy + ys) % size, (cx + xs) % size
        mask[iy, ix] = np.maximum(mask[iy, ix], spot)
    base = np.array(tint, float) * (1 + .035 * cloud)[..., None]
    rgb = base * (1 - mask[..., None]) + np.array(speck, float) * mask[..., None]
    return Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8))


def terry(size=512, seed=5):
    """The looped pile of a towel, as a normal map."""
    rng = np.random.default_rng(seed)
    s = (size, size)
    h = noise(s, (128, 128), rng) + 0.7 * noise(s, (200, 200), rng) + 0.4 * noise(s, (30, 30), rng)
    return normal_map(h, 0.9)



def linen(size=512, threads=64, seed=21):
    """A plain weave of slightly uneven threads, as a normal map."""
    rng = np.random.default_rng(seed)
    s = (size, size)
    y, x = np.mgrid[0:size, 0:size] / size
    wob = .22 / threads * noise(s, (12, 12), rng)
    u, v = (x + wob) * threads, (y + wob) * threads
    warp = np.abs(np.sin(np.pi * u)) ** .7 * (.55 + .45 * np.sin(np.pi * (v + np.floor(u) % 2)))
    weft = np.abs(np.sin(np.pi * v)) ** .7 * (.55 - .45 * np.sin(np.pi * (v * 0 + np.floor(v) % 2 + u)))
    h = np.maximum(warp, weft) + .35 * noise(s, (3, threads), rng) + .35 * noise(s, (threads, 3), rng) + .2 * noise(s, (120, 120), rng)
    return normal_map(h, .55)



def cane(size=512, cells=6, seed=3):
    """Woven cane webbing (0.1 m of it, `cells` holes across): colour and normal map."""
    rng = np.random.default_rng(seed)
    y, x = np.mgrid[0:size, 0:size] / size * cells
    h = np.zeros((size, size))

    def strand(d, half, lift):
        """A round strand whose middle line is where d = 0."""
        t = np.clip(1 - (d / half) ** 2, 0, 1)
        return np.where(t > 0, lift + np.sqrt(t) * .5, 0)
    near = lambda v: np.abs(v - np.round(v))
    over = lambda a, b: .25 * np.sign(np.sin(np.pi * a)) * np.sign(np.sin(np.pi * b))
    for o in (-.085, .085):  # pairs of upright and level strands
        h = np.maximum(h, strand(near(x + o), .058, .5 + over(x + .5, y + .5)))
        h = np.maximum(h, strand(near(y + o), .058, .5 - over(x + .5, y + .5)))
    for d in (x + y, x - y):  # and one slanted strand each way
        h = np.maximum(h, strand(near(d + .5) / 1.414, .066, .15))
    shade = .82 + .18 * noise((size, size), (40, 40), rng)
    hole = h <= 0
    lit = np.clip(.55 + h * .45, 0, 1.08) * shade
    rgb = np.array([214, 176, 122.0]) * lit[..., None]
    rgb[hole] = [74, 47, 28]
    return Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8)), normal_map(h, 1.6)


if __name__ == '__main__':
    import sys
    c, n, r = teak()
    c.save(f'{sys.argv[1]}/teak.png'); n.save(f'{sys.argv[1]}/teak-n.png'); r.save(f'{sys.argv[1]}/teak-orm.png'); terry().save(f'{sys.argv[1]}/terry-n.png')
