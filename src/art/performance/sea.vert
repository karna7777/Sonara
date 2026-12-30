#version 300 es
precision highp float;
uniform vec2 resolution;
uniform vec3 bands;
uniform float eclipse;
uniform float progress;
uniform float clock;
uniform float dawn;
uniform vec2 score;
uniform float travel;
uniform float portrait;
uniform vec2 grid;
uniform sampler2D spectrum;
out vec3 world;
out vec2 coord;
out vec3 normal;
out float height;
out vec3 trail;
float tide(vec2 q) {
  float x=q.x, z=q.y;
  float swells=.57*sin(1.8*x+.74*z+.82*sin(z*1.26+x*.36+.29*bands.y))
              + .52*sin(.94*x-1.47*z+.62*cos(x*1.28))
              + .27*cos(2.66*x+2.55*z)
              + .12*sin(3.45*x-2.11*z+.92*sin(2.14*x+z));
  // The strings stretch the choppy peaks into much longer, sideways folds.
  float sheet = sin(x*1.47+.65*sin(z*1.2+clock*.37)+z*.66+bands.y*.91)
              + .24*sin(x*2.83-z*1.7+.6*sin(clock*.45+z));
  return mix(swells, sheet, .68*eclipse);
}
void main(){
  float side = float(gl_VertexID/2)/grid.x*2.-1.;
  float deep = float(gl_InstanceID+gl_VertexID%2)/grid.y;
  float d = .17 + 3.64*deep+24.*deep*deep*deep;
  float aspect=resolution.x/resolution.y;
  float x = side * .53 * aspect*d;
  vec2 q=vec2(x+.46*sin(travel*.36),d+travel);
  float delay = 1.75/(1.+d*.71);
  trail = textureLod(spectrum,vec2((score.x-delay)*score.y,.5),0.).rgb;
  q.x += eclipse * .31 * sin(clock*.56 + d*.61);
  float value=tide(q);
  float gain=.328 + .08*bands.x + .069*eclipse + .055*trail.g;
  float groove = textureLod(spectrum,vec2(fract(q.y*.039),.5),0.).r;
  height = (value*gain + groove*.044 + .046*trail.b*(1.-eclipse))*smoothstep(.24,1.15,d);
  normal=normalize(vec3((value-tide(q+vec2(.008,0.)))*gain,.008,(value-tide(q+vec2(0.,.008)))*gain));
  float camera= .83 + .22*sin(progress*23.+1.)-.095*eclipse;
  world=vec3(x,height-camera,d);
  coord=q;
  float horizon = .516+portrait*.082 + .018*cos(progress*21.);
  gl_Position=vec4(2.*x/aspect,2.*world.y+(2.*horizon-1.)*d,d-.18,d);
}
