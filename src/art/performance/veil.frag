#version 300 es
precision highp float;
uniform vec2 resolution;
uniform vec2 entrance;
out vec4 frag;
void main(){
  float r = length(gl_FragCoord.xy-.5*resolution)/resolution.y;
  float paper = 1.-entrance.y*(1.-smoothstep(entrance.x*.91,entrance.x,r));
  frag=vec4(.961,.957,.937,paper);
}
