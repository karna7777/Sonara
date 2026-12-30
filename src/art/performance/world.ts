import { fps, duration } from '../../content/wave.json';
import { scoreTexture } from '../../scripts/media';
import { link } from '../program';
import { framing, smooth } from './frame';
import plane from './sky.vert?raw';
import sky from './sky.frag?raw';
import grid from './sea.vert?raw';
import silk from './sea.frag?raw';
import points from './dust.vert?raw';
import glints from './dust.frag?raw';
import veil from './veil.frag?raw';
import atmosphere from './atmosphere.glsl?raw';

export interface Shot {
  progress: number;
  width: number;
  height: number;
  side: number;
  left: number;
  top: number;
  at: number;
  motion: [number, number, number];
  analysis: Uint8Array;
}

export function landscape(gl: WebGL2RenderingContext) {
  function prepare(vertex: string, fragment: string) {
    const program = link(gl, vertex, fragment.replace('// @atmosphere', atmosphere));
    if (!program) return null;
    const uniforms = new Map<string, WebGLUniformLocation | null>();
    function uniform(name: string) {
      if (!uniforms.has(name)) uniforms.set(name, gl.getUniformLocation(program!, name));
      return uniforms.get(name)!;
    }
    return { program, uniform };
  }
  const air = prepare(plane, sky);
  const sea = prepare(grid, silk);
  const dust = prepare(points, glints);
  const mask = prepare(plane, veil);
  const passes = [air, sea, dust, mask];
  if (!air || !sea || !dust || !mask) {
    passes.forEach((pass) => gl.deleteProgram(pass?.program ?? null));
    return null;
  }
  function texture(unit: number, values: Uint8Array, width: number, rgb = false) {
    const map = gl.createTexture();
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, map);
    gl.texImage2D(
      gl.TEXTURE_2D,
      0,
      rgb ? gl.RGB8 : gl.R8,
      width,
      rgb ? 1 : values.length / width,
      0,
      rgb ? gl.RGB : gl.RED,
      gl.UNSIGNED_BYTE,
      values,
    );
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    return map;
  }
  let seed = 11;
  const noise = texture(
    0,
    Uint8Array.from({ length: 256 * 256 }, () => {
      seed = (1664525 * seed + 1013904223) >>> 0;
      return seed >>> 24;
    }),
    256,
  );
  const length = duration * 10;
  const spectrum = texture(1, new Uint8Array(length * 3), length, true);
  // Delayed samples at the start must read the silent tail of the master.
  // Clamping here would light every ridge with the first pluck at once.
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.REPEAT);
  let loaded: Uint8Array | null = null;
  function score(analysis: Uint8Array) {
    if (analysis.length !== duration * fps * 3 || loaded === analysis) return;
    const samples = scoreTexture(analysis, fps);
    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, spectrum);
    gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, length, 1, gl.RGB, gl.UNSIGNED_BYTE, samples);
    loaded = analysis;
  }
  return {
    draw(shot: Shot, diameter: number, through: boolean) {
      const { progress: p, width, height, at, motion } = shot;
      const { cx, cy, radius, eclipse, dawn, portrait, cold } = framing(p, width, height);
      const w = gl.drawingBufferWidth,
        h = gl.drawingBufferHeight;
      const coarse = w * h < 520000;
      const cols = Math.min(240, Math.max(80, Math.ceil(w * 0.14)));
      const rows = Math.min(202, Math.max(90, Math.ceil(h * 0.18)));
      // One revolution per master. Whole harmonics keep the terrain, corona
      // and suspended grains in phase across the repeat point.
      const phase = (at / duration) * 2 * Math.PI;
      const travel = p * 22 + Math.sin(phase * 4) * 0.32;
      function use(pass: NonNullable<typeof air>) {
        gl.useProgram(pass.program);
        const u = pass.uniform;
        gl.uniform2f(u('resolution'), w, h);
        gl.uniform3fv(u('bands'), motion);
        gl.uniform3f(u('sun'), cx, cy, radius);
        gl.uniform1f(u('travel'), travel);
        gl.uniform1f(u('progress'), p);
        gl.uniform1f(u('clock'), phase);
        gl.uniform1f(u('portrait'), portrait);
        gl.uniform1f(u('eclipse'), eclipse);
        gl.uniform1f(u('dawn'), dawn);
        gl.uniform1f(u('cold'), cold);
        gl.uniform2f(u('score'), shot.at, 1 / duration);
        gl.uniform1i(u('noiseMap'), 0);
        gl.uniform1i(u('spectrum'), 1);
      }
      const reveal = smooth(0.069, 0.112, p);
      if (reveal > 0) {
        score(shot.analysis);
        // The paper mask is opaque outside the aperture. Bound the three
        // landscape passes to its footprint until the rim leaves the frame.
        const radiusPx = Math.ceil((0.29 * diameter * h) / height) + 1;
        const insetX = Math.max(0, Math.floor(w / 2) - radiusPx);
        const insetY = Math.max(0, Math.floor(h / 2) - radiusPx);
        if (insetX || insetY) {
          gl.enable(gl.SCISSOR_TEST);
          gl.scissor(insetX, insetY, w - 2 * insetX, h - 2 * insetY);
        }
        // Draw front to back so hidden sky fragments can fail the depth test early.
        use(sea);
        gl.uniform2f(sea.uniform('grid'), cols, rows);
        gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 2 * (cols + 1), rows);
        use(air);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
        gl.disable(gl.DEPTH_TEST);
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
        use(dust);
        gl.drawArrays(gl.POINTS, 0, coarse ? 1700 : 3400);
        if (insetX || insetY) gl.disable(gl.SCISSOR_TEST);
        if (!through) {
          gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
          gl.useProgram(mask.program);
          gl.uniform2f(mask.uniform('resolution'), w, h);
          gl.uniform2f(mask.uniform('entrance'), (0.29 * diameter) / height, reveal);
          gl.drawArrays(gl.TRIANGLES, 0, 3);
        }
        gl.disable(gl.BLEND);
        gl.enable(gl.DEPTH_TEST);
        if (!through) gl.clear(gl.DEPTH_BUFFER_BIT);
      }
    },
    dispose() {
      passes.forEach((pass) => gl.deleteProgram(pass!.program));
      gl.deleteTexture(spectrum);
      gl.deleteTexture(noise);
    },
  };
}
