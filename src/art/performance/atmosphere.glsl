// Shared by the sky, the moving surface and its suspended particles.
precision highp float;
uniform vec2 resolution;
uniform vec3 sun;
uniform vec3 bands;
uniform float eclipse;
uniform float dawn;
uniform float progress;
uniform float travel;
uniform float clock;
uniform float portrait;
uniform sampler2D noiseMap;
uniform sampler2D spectrum;
vec2 screen() { return gl_FragCoord.xy/resolution; }
vec2 solar(vec2 uv) { return (uv - sun.xy)*vec2(resolution.x / resolution.y,1.); }
float grain(){ return texture(noiseMap,gl_FragCoord.xy/256.).r-.5; }
float noise(vec2 p){ return texture(noiseMap,p/256.).r; }
vec3 horizonColor(float h) {
  vec3 warm = mix(vec3(.77,.125,.038),vec3(1.,.515,.24),h);
  vec3 pearl = mix(vec3(.19,.225,.258),vec3(.94,.83,.73),h);
  vec3 flare = mix(vec3(.94,.29,.094),vec3(1.,.81,.55),h);
  return mix(mix(warm,pearl,eclipse),flare,dawn);
}
float glow(vec2 uv){
  return exp(-1.8*length(solar(uv)*vec2(1.,.5)));
}
uniform float cold;
uniform vec2 score;
// Every wave samples a progressively older moment of the same recording.
vec3 history(float seconds) {
  return texture(spectrum, vec2((score.x - seconds) * score.y, .5)).rgb;
}
