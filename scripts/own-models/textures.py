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


if __name__ == '__main__':
    import sys
    c, n, r = teak()
    c.save(f'{sys.argv[1]}/teak.png'); n.save(f'{sys.argv[1]}/teak-n.png'); r.save(f'{sys.argv[1]}/teak-orm.png'); terry().save(f'{sys.argv[1]}/terry-n.png')
