#version 300 es
precision highp float;
uniform vec2 resolution;
uniform vec3 bands;
uniform float eclipse;
uniform float progress;
uniform float clock;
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
// Height and both spatial derivatives, sharing the same phases.
vec3 tide(vec2 q) {
  float x=q.x, z=q.y;
  float a=z*1.26+x*.36+.29*bands.y;
  float b=x*1.28;
  float c=2.14*x+z;
  vec4 phase=vec4(1.8*x+.74*z+.82*sin(a), .94*x-1.47*z+.62*cos(b),
                  2.66*x+2.55*z, 3.45*x-2.11*z+.92*sin(c));
  vec4 v=sin(phase), d=cos(phase);
  float height=.57*v.x+.52*v.y+.27*d.z+.12*v.w;
  vec2 slope=.57*d.x*(vec2(1.8,.74)+.82*cos(a)*vec2(.36,1.26))
            +.52*d.y*vec2(.94-.7936*sin(b),-1.47)
            -.27*v.z*vec2(2.66,2.55)
            +.12*d.w*(vec2(3.45,-2.11)+.92*cos(c)*vec2(2.14,1.));
  vec3 swells=vec3(height,slope);
  if(eclipse==0.) return swells;

  // The strings stretch the choppy peaks into much longer, sideways folds.
  float bend=z*1.2+clock*8.;
  float roll=clock*10.+z;
  float wave=x*1.47+.65*sin(bend)+z*.66+bands.y*.91;
  float echo=x*2.83-z*1.7+.6*sin(roll);
  vec2 gradient=cos(wave)*vec2(1.47,.66+.78*cos(bend))
               +.24*cos(echo)*vec2(2.83,-1.7+.6*cos(roll));
  return mix(swells,vec3(sin(wave)+.24*sin(echo),gradient),.68*eclipse);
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
  q.x += eclipse * .31 * sin(clock*13. + d*.61);
  vec3 value=tide(q);
  float gain=.328 + .08*bands.x + .069*eclipse + .055*trail.g;
  float groove = textureLod(spectrum,vec2(fract(q.y*.039),.5),0.).r;
  height = (value.x*gain + groove*.044 + .046*trail.b*(1.-eclipse))*smoothstep(.24,1.15,d);
  normal=normalize(vec3(-value.y*gain,1.,-value.z*gain));
  float camera= .83 + .22*sin(progress*23.+1.)-.095*eclipse;
  world=vec3(x,height-camera,d);
  coord=q;
  float horizon = .516+portrait*.082 + .018*cos(progress*21.);
  gl_Position=vec4(2.*x/aspect,2.*world.y+(2.*horizon-1.)*d,d-.18,d);
}
