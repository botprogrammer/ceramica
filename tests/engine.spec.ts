// Checks on the 3D engine itself.
import { expect, test } from '@playwright/test';
import { TILE_HASH_GLSL } from '../src/engine/tileMaterial';
import { tileHash } from '../src/tiles/layout';
import { openRoom, settle, waitForQualityDecision } from './helpers';

test.describe('engine', () => {
  test.skip(({ hasTouch }) => hasTouch, 'once is enough');

  test('the shader picks tile faces exactly like tiles/layout.ts', async ({ page }) => {
    await page.goto('/?test');
    const cells: [number, number][] = [[0, 0], [1, 0], [0, 1], [-1, 5], [-3, -2], [7, -4], [12, 9], [-20, 30]];
    const gpu = await page.evaluate(({ glsl, cells: list }) => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) throw new Error('no WebGL2');
      const compile = (type: number, src: string) => {
        const s = gl.createShader(type)!;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'compile failed');
        return s;
      };
      const n = list.length;
      const prog = gl.createProgram()!;
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){ vec2 p = vec2((gl_VertexID & 1) * 4 - 1, (gl_VertexID >> 1) * 4 - 1); gl_Position = vec4(p, 0, 1); }'));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, `#version 300 es
        precision highp float; precision highp int;
        uniform ivec2 cells[${n}];
        out uvec4 o;
        ${glsl}
        void main() { o = uvec4(tileHash(cells[int(gl_FragCoord.x)]), 0u, 0u, 1u); }`));
      gl.linkProgram(prog);
      gl.useProgram(prog);
      gl.uniform2iv(gl.getUniformLocation(prog, 'cells'), new Int32Array(list.flat()));
      const tex = gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texStorage2D(gl.TEXTURE_2D, 1, gl.R32UI, n, 1);
      const fb = gl.createFramebuffer();
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      gl.viewport(0, 0, n, 1);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      const out = new Uint32Array(n * 4);
      gl.readPixels(0, 0, n, 1, gl.RGBA_INTEGER, gl.UNSIGNED_INT, out);
      return Array.from({ length: n }, (_, i) => out[i * 4]);
    }, { glsl: TILE_HASH_GLSL, cells });
    expect(gpu).toEqual(cells.map(([c, r]) => tileHash(c, r)));
  });

  test('graphics memory stays flat while you use the room', async ({ page }) => {
    await openRoom(page);
    await waitForQualityDecision(page);
    const cycle = async (i: number) => {
      await page.getByRole('button', { name: i % 2 ? 'Glossy' : 'Matt', exact: true }).click();
      await page.evaluate((k) => window.ceramica?.move?.(k % 2 ? 0.3 : -0.3, 0), i);
      await page.getByRole('button', { name: 'Compare colour' }).click();
      await page.waitForTimeout(400);
      await page.getByRole('button', { name: 'Close colour check' }).click();
      // Select a piece (its outline is built for each selection), turn it, put it back, let go.
      await page.getByRole('button', { name: 'Move furniture' }).focus();
      await page.keyboard.press('Enter');
      await page.getByRole('button', { name: i % 2 ? 'Next piece' : 'Previous piece' }).click();
      await page.getByRole('button', { name: /^Turn the .* left$/ }).click();
      await page.waitForTimeout(300);
      await page.getByRole('button', { name: 'Reset', exact: true }).click();
      await page.getByRole('button', { name: 'Done' }).click();
    };
    // The first use of each feature builds things that are then kept for the visit
    // (the matt shader variant, the colour check's picture, the floor marks). Do that once first.
    await cycle(0);
    await cycle(1);
    await settle(page);
    // The mode is compared too: a switch to light mode builds its own effect images.
    const snapshot = () => page.evaluate(() => ({ ...window.ceramica?.gpuMemory?.(), quality: document.documentElement.dataset.quality }));
    const before = await snapshot();
    // A leak grows with every use: after many more uses, nothing may have been added.
    for (let i = 0; i < 10; i++) await cycle(i);
    await settle(page);
    const after = await snapshot();
    expect(after).toEqual(before);
  });
});
