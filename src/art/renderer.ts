import source from './loom.vert?raw';
import ink from './ink.frag?raw';

export interface Pose {
  phase: number;
  silver: number;
  rotation: [number, number];
  energy: [number, number, number];
}

// The vertex shader generates the entire surface from vertex and instance IDs.
// No per-frame geometry uploads and no meshes to download.
export function createRenderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' });
  if (!gl) return null;
  const program = gl.createProgram();
  if (!program) return null;
  for (const [type, text] of [
    [gl.VERTEX_SHADER, source],
    [gl.FRAGMENT_SHADER, ink],
  ] as const) {
    const shader = gl.createShader(type);
    if (!shader) return null;
    gl.shaderSource(shader, text);
    gl.compileShader(shader);
    gl.attachShader(program, shader);
    gl.deleteShader(shader);
  }
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }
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
  return {
    draw(pose: Pose, size: number, highQuality = false) {
      if (canvas.width !== size || canvas.height !== size) {
        canvas.width = canvas.height = size;
        gl.viewport(0, 0, size, size);
      }
      const rings = highQuality ? 320 : size < 800 ? 144 : 208;
      const sides = highQuality ? 256 : size < 800 ? 80 : 112;
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      // Pull back as the folds unfurl to keep the silhouette inside the jacket.
      const wide = (1 - Math.cos(pose.phase - 2.43)) / 2;
      const turned = Math.min(1, Math.hypot(...pose.rotation));
      gl.uniform1f(zoom, 0.85 - 0.085 * Math.max(wide, turned));
      gl.uniform1f(phase, pose.phase);
      gl.uniform1f(silver, pose.silver);
      gl.uniform2fv(turn, pose.rotation);
      gl.uniform3fv(energy, pose.energy);
      gl.uniform1f(count, rings);
      gl.uniform1f(steps, sides);
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 2 * (sides + 1), rings);
    },
    dispose() {
      gl.deleteProgram(program);
    },
  };
}
