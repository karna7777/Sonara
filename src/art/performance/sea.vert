#version 300 es
precision highp float;
uniform vec2 resolution;
uniform vec3 bands;
uniform float eclipse;
uniform float progress;
uniform float travel;
uniform float portrait;
uniform vec2 grid;
uniform sampler2D spectrum;
out vec3 world;
out vec2 coord;
out vec3 normal;
out float height;
float tide(vec2 q) {
  float x=q.x, z=q.y;
  float swells=.57*sin(1.8*x+.74*z+.82*sin(z*1.26+x*.36+.29*bands.y))
              + .52*sin(.94*x-1.47*z+.62*cos(x*1.28))
              + .27*cos(2.66*x+2.55*z)
              + .12*sin(3.45*x-2.11*z+.92*sin(2.14*x+z));
  return swells;
}
void main(){
  float side = float(gl_VertexID/2)/grid.x*2.-1.;
  float deep = float(gl_InstanceID+gl_VertexID%2)/grid.y;
  float d = .17 + 3.64*deep+24.*deep*deep*deep;
  float aspect=resolution.x/resolution.y;
  float x = side * .53 * aspect*d;
  vec2 q=vec2(x+.46*sin(travel*.36),d+travel);
  float value=tide(q);
  float gain=.327 + .099*bands.x + .085*eclipse;
  float groove = textureLod(spectrum,vec2(fract(q.y*.039),.5),0.).r;
  height = (value*gain + groove*.044)*smoothstep(.24,1.15,d);
  normal=normalize(vec3((value-tide(q+vec2(.008,0.)))*gain,.008,(value-tide(q+vec2(0.,.008)))*gain));
  float camera= .83 + .22*sin(progress*23.+1.)-.095*eclipse;
  world=vec3(x,height-camera,d);
  coord=q;
  float horizon = .516+portrait*.082 + .018*cos(progress*21.);
  gl_Position=vec4(2.*x/aspect,2.*world.y+(2.*horizon-1.)*d,d-.18,d);
}
