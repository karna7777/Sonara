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
vec3 orient(vec3 p) {
  p.yz = rotate((-.76+turn.y)*(1.-opening))*p.yz;
  p.xz = rotate((-.38+turn.x)*(1.-opening))*p.xz;
  p.xy = rotate(.97+.05*sin(phase)+opening*.73)*p.xy;
  return p;
}
void main(){
  float u = float(gl_InstanceID+gl_VertexID%2)*TAU/count;
  float v = float(gl_VertexID/2)*TAU/steps;
  uv = vec2(u,v);
  vec2 dir = vec2(cos(u),sin(u));
  float warp = sin(3.*u + phase + .6);
  float slope = 3.*cos(3.*u + phase + .6);
  float fold = 1.5*u + .42*warp + .68 + .6*sin(phase) + energy.y*.29;
  float radius = .50 + .06*sin(3.*u+1.) + .055*cos(2.*u-phase);
  float spread = .425 + .094*cos(2.*u+1.+phase) + .037*warp + energy.x*.075;
  float a = v + 1.5*u + .34*sin(3.*u+v*2.);
  mat2 basis = rotate(fold);
  vec2 axes = mix(vec2(spread,.135),vec2(.236,.24),opening);
  vec2 section = basis * (vec2(cos(a),sin(a))*axes);
  float r = mix(radius,.678+.034*warp,opening) + section.x;
  float zPhase = u*2.-.4+phase;
  float depth = .25-.17*opening;
  vec3 p = orient(vec3(r*dir, depth*sin(zPhase)+section.y));

  // Differentiate the ribbon once. The angular derivative in v is strictly
  // positive, so its magnitude drops out of the normalized surface normal.
  vec2 dv = basis * (vec2(-sin(a),cos(a))*axes);
  float ds = (-.188*sin(2.*u+1.+phase)+.037*slope)*(1.-opening);
  vec2 du = dv*(1.5+1.02*cos(3.*u+v*2.)) + basis[0]*(cos(a)*ds)
          + vec2(-section.y,section.x)*(1.5+.42*slope);
  float dr = mix(.18*cos(3.*u+1.)-.11*sin(2.*u-phase),.034*slope,opening) + du.x;
  vec3 along = vec3(dr*dir + r*vec2(-dir.y,dir.x),2.*depth*cos(zPhase)+du.y);
  normal = orient(normalize(cross(along,vec3(dv.x*dir,dv.y))));
  tangent = orient(normalize(along));
  position = p;
  vec2 projected=p.xy*zoom/(1.+max(0.,length(p.xy)-1.04)*.65);
  gl_Position = vec4(projected*framing.xy+framing.zw, -p.z*.65, 1.);
}
