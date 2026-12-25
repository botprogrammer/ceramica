// Checks on the 3D engine itself.
import { expect, test } from '@playwright/test';
import { TILE_AT_GLSL, TILE_HASH_GLSL, TILE_RELIEF_GLSL } from '../src/engine/tileMaterial';
import { patterns } from '../src/data/tileOptions';
import { livingSpacious as spacious } from '../src/data/rooms/living-spacious';
import { atlasUv, tileAt, tileGrid, tileHash } from '../src/tiles/layout';
import { lay, openCompare, openRoom, pick, settle, waitForQualityDecision } from './helpers';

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

  for (const pattern of patterns) {
    test(`the shader lays tiles exactly like tiles/layout.ts: ${pattern.name.toLowerCase()}`, async ({ page }) => {
      await page.goto('/?test');
      // Spots all over the room, for a long and a square tile. Uneven steps, so none falls exactly on
      // the middle of a joint, where the graphics chip's shorter numbers may round to either tile.
      const spots = [[1200, 600], [300, 300]].flatMap((size) => {
        const grid = tileGrid({ groutMm: 2.5 }, { size: [size[0], size[1]], pattern }, spacious);
        return Array.from({ length: 60 }, (_, i) => ({ grid, x: (((i * 0.6180339887) % 1) - 0.4999) * spacious.width, z: (((i * 0.4142135624) % 1) - 0.4999) * spacious.depth }));
      });
      const gpu = await page.evaluate(({ glsl, list }) => {
        const gl = document.createElement('canvas').getContext('webgl2');
        if (!gl?.getExtension('EXT_color_buffer_float')) throw new Error('no float images');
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
          uniform vec4 spots[${n}]; // the spot, from where the layout starts; tile size
          uniform float offset;
          out vec4 o;
          ${glsl}
          void main() {
            vec4 s = spots[int(gl_FragCoord.x)];
            vec2 local;
            vec2 cell = tileAt(s.xy, s.zw, offset, local);
            o = vec4(cell, local / s.zw);
          }`));
        gl.linkProgram(prog);
        gl.useProgram(prog);
        gl.uniform4fv(gl.getUniformLocation(prog, 'spots'), new Float32Array(list.flatMap(({ grid: g, x, z }) => [x - g.originX, z - g.originZ, g.sizeX, g.sizeZ])));
        gl.uniform1f(gl.getUniformLocation(prog, 'offset'), list[0].grid.offset);
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.texStorage2D(gl.TEXTURE_2D, 1, gl.RGBA32F, n, 1);
        gl.bindFramebuffer(gl.FRAMEBUFFER, gl.createFramebuffer());
        gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, gl.getParameter(gl.TEXTURE_BINDING_2D), 0);
        gl.viewport(0, 0, n, 1);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        const out = new Float32Array(n * 4);
        gl.readPixels(0, 0, n, 1, gl.RGBA, gl.FLOAT, out);
        return list.map((_, i) => ({ col: out[i * 4], row: out[i * 4 + 1], u: out[i * 4 + 2], v: out[i * 4 + 3] }));
      }, { glsl: TILE_AT_GLSL, list: spots });
      spots.forEach((s, i) => {
        const t = tileAt(s.x, s.z, s.grid);
        expect([gpu[i].col, gpu[i].row]).toEqual([t.col, t.row]);
        expect(gpu[i].u).toBeCloseTo(t.u, 3);
        expect(gpu[i].v).toBeCloseTo(t.v, 3);
      });
    });
  }

  // A small height picture with one straight slope: it rises from the foot of
  // each face to its head. On a tile laid straight that is uphill along the room's
  // x; on a tile laid turned 180° it must be downhill, so light hits the other side.
  test('relief turns with a tile that is laid turned 180°', async ({ page }) => {
    await page.goto('/?test');
    const spots = [
      { u: 0.3, v: 0.4, face: 0, turned: false },
      { u: 0.3, v: 0.4, face: 0, turned: true },
      { u: 0.8, v: 0.6, face: 5, turned: false },
      { u: 0.8, v: 0.6, face: 5, turned: true },
    ];
    const gpu = await page.evaluate(({ glsl, list }) => {
      const gl = document.createElement('canvas').getContext('webgl2');
      if (!gl) throw new Error('no WebGL2');
      const compile = (type: number, src: string) => {
        const s = gl.createShader(type)!;
        gl.shaderSource(s, src);
        gl.compileShader(s);
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s) ?? 'compile failed');
        return s;
      };
      const prog = gl.createProgram()!;
      gl.attachShader(prog, compile(gl.VERTEX_SHADER, '#version 300 es\nvoid main(){ vec2 p = vec2((gl_VertexID & 1) * 4 - 1, (gl_VertexID >> 1) * 4 - 1); gl_Position = vec4(p, 0, 1); }'));
      gl.attachShader(prog, compile(gl.FRAGMENT_SHADER, `#version 300 es
        precision highp float; precision highp int;
        uniform sampler2D heights;
        uniform vec4 spots[${list.length}]; // u, v, face, turned
        layout(location = 0) out vec4 o;
        ${glsl}
        void main() {
          vec4 s = spots[int(gl_FragCoord.x)];
          Laid t = Laid(int(s.z), s.w > 0.5, vec2(3.0, 2.0), vec2(1.2, 0.6));
          vec2 slope = reliefSlope(heights, s.xy, t, 0.02, vec2(0.0), vec2(0.0));
          o = gl_FragCoord.y < 1.0 ? vec4(slope * 0.1 + 0.5, 0.0, 1.0) : vec4(atlasUv(s.xy, t), 0.0, 1.0);
        }`));
      gl.linkProgram(prog);
      gl.useProgram(prog);
      // The atlas: 3 × 2 faces, each rising from foot (0) to head (255). WebGL's first row is the bottom one.
      const w = 96, h = 256, px = new Uint8Array(w * h);
      for (let y = 0; y < h; y++) px.fill(((y % 128) / 127) * 255, y * w, (y + 1) * w);
      gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1);
      gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.R8, w, h, 0, gl.RED, gl.UNSIGNED_BYTE, px);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.uniform4fv(gl.getUniformLocation(prog, 'spots'), new Float32Array(list.flatMap((s) => [s.u, s.v, s.face, s.turned ? 1 : 0])));
      gl.canvas.width = list.length;
      gl.canvas.height = 2;
      gl.viewport(0, 0, list.length, 2);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      const out = new Uint8Array(list.length * 2 * 4);
      gl.readPixels(0, 0, list.length, 2, gl.RGBA, gl.UNSIGNED_BYTE, out);
      const at = (x: number, y: number) => [out[(y * list.length + x) * 4] / 255, out[(y * list.length + x) * 4 + 1] / 255];
      return list.map((_, i) => ({ slope: at(i, 0).map((n) => (n - 0.5) * 10), uv: at(i, 1) }));
    }, { glsl: TILE_RELIEF_GLSL, list: spots });

    // The picture read back has 256 steps, so allow a step or so of rounding.
    const rise = 1 / 1.2; // foot to head over the tile's 1.2 m
    spots.forEach((s, i) => {
      expect(Math.abs(gpu[i].slope[0] - (s.turned ? -rise : rise))).toBeLessThan(0.08);
      expect(Math.abs(gpu[i].slope[1])).toBeLessThan(0.05); // level across
      const uv = atlasUv(s.u, s.v, s.face, s.turned, 3, 2);
      expect(Math.abs(gpu[i].uv[0] - uv.s)).toBeLessThan(0.006);
      expect(Math.abs(gpu[i].uv[1] - uv.t)).toBeLessThan(0.006);
    });
  });

  test('graphics memory stays flat while you use the room', async ({ page }) => {
    await openRoom(page);
    await waitForQualityDecision(page);
    const cycle = async (i: number) => {
      // Every finish in turn, then the other tile and back.
      const finish = ['Matt', 'Satin', 'Carving'][i % 4];
      if (finish) await pick(page, 'finish', finish);
      else {
        await pick(page, 'tile', 'Travertine');
        await page.waitForTimeout(400);
        await pick(page, 'tile', 'Statuario Bianco');
      }
      await page.evaluate((k) => window.ceramica?.move?.(k % 2 ? 0.3 : -0.3, 0), i);
      await lay(page, 'Pattern', i % 2 ? 'Half offset' : 'Straight');
      await openCompare(page);
      await page.waitForTimeout(400);
      await page.getByRole('button', { name: 'Close colour check' }).click();
    };
    // The first use of each feature builds things that are then kept for the visit
    // (the mirror image, the relief's picture, the colour check's picture). Do that once first.
    for (let i = 0; i < 4; i++) await cycle(i);
    await settle(page);
    // The mode is compared too: a switch to light mode builds its own effect images.
    const snapshot = () => page.evaluate(() => ({ ...window.ceramica?.gpuMemory?.(), quality: document.documentElement.dataset.quality }));
    const before = await snapshot();
    // A leak grows with every use: after many more uses, nothing may have been added.
    for (let i = 0; i < 12; i++) await cycle(i);
    await settle(page);
    const after = await snapshot();
    expect(after).toEqual(before);
  });
});
