#version 300 es
precision highp float;

uniform vec3 energy;
uniform float phase;
uniform vec2 turn;
uniform float steps;
uniform float count;
uniform float zoom;
uniform vec4 framing;
uniform float opening;
out vec2 uv;
out vec3 position;
out vec3 normal;
out vec3 tangent;

const float TAU=6.28318530718;
mat2 rotate(float angle){
  float s = sin(angle), c = cos(angle);
  return mat2(c,s,-s,c);
}
vec3 surface(float u,float v){
  // Travel once around the dial in u and around its changing section in v.
  float warp = sin(3.*u + phase + .6);
  float fold = 1.5*u + .42*warp + .68 + .6*sin(phase) + energy.y*.29;
  float radius = .50 + .06*sin(3.*u+1.) + .055*cos(2.*u-phase);
  float spread = .425 + .094*cos(2.*u+1.+phase) + .037*warp + energy.x*.075;
  float a = v + 1.5*u + .34*sin(3.*u+v*2.0);
  vec2 section = rotate(fold)*vec2(cos(a)*spread, sin(a)*.135);
  // Gently unwind the original fold into the rim of the aperture.
  vec2 tube = rotate(fold)*vec2(.236*cos(a),.24*sin(a));
  section = mix(section,tube,opening);
  float r = mix(radius,.678+.034*warp,opening) + section.x;
  vec3 p = vec3(r*cos(u), r*sin(u), (.25-.17*opening)*sin(u*2.-.4+phase)+section.y);
  p.yz = rotate((-.76+turn.y)*(1.-opening))*p.yz;
  p.xz = rotate((-.38+turn.x)*(1.-opening))*p.xz;
  p.xy = rotate(.97+.05*sin(phase)+opening*.73)*p.xy;
  return p;
}
void main(){
  float u = float(gl_InstanceID+gl_VertexID%2)*TAU/count;
  float v = float(gl_VertexID/2)*TAU/steps;
  uv = vec2(u,v);
  vec3 p = surface(u,v);
  vec3 du = normalize(surface(u+.001,v)-surface(u-.001,v));
  vec3 dv = normalize(surface(u,v+.001)-surface(u,v-.001));
  normal = normalize(cross(du,dv));
  tangent=du;
  position = p;
  vec2 projected=p.xy*zoom/(1.+max(0.,length(p.xy)-1.04)*.65);
  gl_Position = vec4(projected*framing.xy+framing.zw, -p.z*.65, 1.);
}
