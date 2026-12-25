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


def teak(size=1024, seed=11):
    """Straight-grained teak, the grain running down the picture: about 0.6 m of wood each way."""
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
    v = 0.56 + 0.105 * rings - 0.16 * sharp + 0.045 * fibre + 0.05 * noise(s, (2, 3), rng) - 0.13 * pores
    v = np.clip(v, 0, 1)[..., None]
    dark, mid, light = np.array([58, 32, 18.0]), np.array([118, 72, 41.0]), np.array([172, 118, 74.0])
    rgb = np.where(v < 0.5, dark + (mid - dark) * v * 2, mid + (light - mid) * (v - 0.5) * 2)
    colour = Image.fromarray(np.clip(rgb, 0, 255).astype(np.uint8))
    height = 0.25 * rings - 0.4 * sharp - 0.8 * pores + 0.25 * fibre
    rough = np.clip(0.43 - 0.04 * rings + 0.08 * sharp + 0.2 * pores + 0.03 * fibre, 0, 1)
    # glTF: green = roughness, blue = metalness.
    orm = Image.fromarray(np.dstack([np.full(s, 255), rough * 255, np.zeros(s)]).astype(np.uint8))
    return colour, normal_map(height, 0.35), orm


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
