#version 300 es
precision highp float;
in float energy;
out vec4 frag;
void main(){
  float d=length(gl_PointCoord-.5);
  float a = (1.-smoothstep(.09,.5,d))*energy;
  frag=vec4(1.,.89,.69,a);
}
