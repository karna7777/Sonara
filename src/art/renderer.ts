import source from './loom.vert?raw';
import ink from './ink.frag?raw';
import { link } from './program';
import { smooth } from './performance/frame';
import { landscape, type Shot } from './performance/world';

export interface Pose {
  phase: number;
  silver: number;
  rotation: [number, number];
  energy: [number, number, number];
}

// The vertex shader generates the entire surface from vertex and instance IDs.
// No per-frame geometry uploads and no meshes to download.
export function createRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', {
    alpha: true,
    antialias: false,
    powerPreference: 'low-power',
  });
  if (!gl) return null;
  const program = link(gl, source, ink);
  if (!program) return null;
  const scene = landscape(gl);
  gl.useProgram(program);
  gl.enable(gl.DEPTH_TEST);
  const uniform = (name: string) => gl.getUniformLocation(program, name);
  const phase = uniform('phase');
  const silver = uniform('silver');
  const turn = uniform('turn');
  const energy = uniform('energy');
  const steps = uniform('steps');
  const count = uniform('count');
  const zoom = uniform('zoom');
  const opening = uniform('opening');
  const entrance = uniform('entrance');
  const framing = uniform('framing');
  return {
    immersive: !!scene,
    draw(pose: Pose, size: number, highQuality = false, shot?: Shot, light = 0) {
      const scale = shot ? size / Math.max(shot.width, shot.height) : 1;
      const width = shot ? Math.round(shot.width * scale) : size;
      const height = shot ? Math.round(shot.height * scale) : size;
      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
        gl.viewport(0, 0, width, height);
      }
      const rings = highQuality ? 320 : size < 800 ? 136 : 192;
      const sides = highQuality ? 256 : size < 800 ? 76 : 104;
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      const p = shot?.progress ?? 0;
      const aperture = smooth(0.006, 0.108, p);
      if (shot && scene) {
        const { width: w, height: h, side, left, top } = shot;
        const center = 1 - smooth(0, 0.09, p);
        const diameter =
          side +
          (h * 1.51 - side) * smooth(0, 0.109, p) +
          Math.hypot(w, h) * 3.15 * smooth(0.085, 0.24, p) ** 2;
        // The smallest open radius is .404 in model space. Once the whole
        // viewport fits inside it, neither the mask nor the rim is visible.
        const through = aperture === 1 && diameter * 0.34 > Math.hypot(w, h);
        scene.draw(shot, diameter, through);
        if (through) return;
        gl.useProgram(program);
        gl.uniform4f(
          framing,
          diameter / w,
          diameter / h,
          ((2 * left) / w - 1) * center,
          (1 - (2 * top) / h) * center,
        );
      } else {
        gl.useProgram(program);
        gl.uniform4f(framing, 1, 1, 0, 0);
      }
      gl.uniform1f(entrance, light);
      gl.uniform1f(opening, aperture);
      // Pull back as the folds unfurl to keep the silhouette inside the jacket.
      const wide = (1 - Math.cos(pose.phase - 2.43)) / 2;
      const turned = Math.min(1, Math.hypot(...pose.rotation));
      gl.uniform1f(zoom, 0.85 - 0.085 * Math.max(wide, turned) * (1 - aperture));
      gl.uniform1f(phase, pose.phase);
      gl.uniform1f(silver, pose.silver);
      gl.uniform2fv(turn, pose.rotation);
      gl.uniform3fv(energy, pose.energy);
      gl.uniform1f(count, rings);
      gl.uniform1f(steps, sides);
      // The closed ribbon is wound outwards. Shade only its visible side,
      // especially when the opening fills the whole screen.
      gl.enable(gl.CULL_FACE);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 2 * (sides + 1), rings);
      gl.disable(gl.CULL_FACE);
    },
    dispose() {
      scene?.dispose();
      gl.deleteProgram(program);
    },
  };
}
