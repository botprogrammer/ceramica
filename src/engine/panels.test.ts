import { describe, expect, it } from 'vitest';
import type { Opening } from '../data/types';
import { mouldingTriangles, panelsOn } from './panels';

const door: Opening = { kind: 'door', wall: 'back', center: -1, width: 1.6, sill: 0, head: 2.7, panes: 2, curtains: false };

describe('panel mouldings', () => {
  it('fill a plain wall evenly, in two rows, clear of skirting and ceiling', () => {
    const panels = panelsOn(5.4, 3, []);
    expect(panels).toHaveLength(10);
    const widths = panels.map((p) => p.a1 - p.a0);
    expect(Math.max(...widths) - Math.min(...widths)).toBeLessThan(1e-9);
    for (const p of panels) {
      expect(p.y0).toBeGreaterThan(0.09);
      expect(p.y1).toBeLessThan(2.9);
      expect(Math.max(-p.a0, p.a1)).toBeLessThan(2.7);
    }
  });

  it('stay off windows and doors, and off stretches too narrow for a panel', () => {
    for (const p of panelsOn(5.4, 3, [door])) expect(p.a1 < -1.8 || p.a0 > -0.2).toBe(true);
    expect(panelsOn(1.9, 3, [{ ...door, center: 0 }])).toEqual([]);
  });

  it('stand out of the wall and face away from it', () => {
    const { positions, normals } = mouldingTriangles(panelsOn(2, 3, []));
    expect(positions).toHaveLength(normals.length);
    for (let i = 0; i < positions.length; i += 9) {
      const [a, b, c] = [0, 3, 6].map((o) => positions.slice(i + o, i + o + 3));
      const u = b.map((v, k) => v - a[k]), w = c.map((v, k) => v - a[k]);
      const cross = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]];
      // Drawn from the front: the triangle turns the way its normal points.
      expect(cross[0] * normals[i] + cross[1] * normals[i + 1] + cross[2] * normals[i + 2]).toBeGreaterThan(0);
      expect(normals[i + 2]).toBeGreaterThanOrEqual(0);
    }
    for (let i = 2; i < positions.length; i += 3) expect(positions[i]).toBeGreaterThanOrEqual(0);
  });
});
