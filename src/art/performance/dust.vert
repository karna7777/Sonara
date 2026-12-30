#version 300 es
precision highp float;
uniform float travel;
uniform float progress;
uniform float clock;
uniform vec2 resolution;
uniform vec3 sun;
uniform vec3 bands;
uniform float eclipse;
out float energy;
float random(float id) { return fract(sin(id * 78.233 + 43.17)*43758.53); }
void main(){
  float id=float(gl_VertexID)+1.;
  float d=fract(random(id)-travel*.038);
  float depth = .08+d;
  vec2 uv = vec2(random(id+67.)-.5,random(id+89.)-.5);
  float rise=sin(clock*3.+id*2.7+travel*.49)*.056;
  uv.y += rise;
  float drift = fract(random(id+89.) + clock*(7./6.28318530718) + travel*.055);
  uv.y = mix(uv.y,drift-.5,eclipse);
  uv.x += eclipse * .09*sin(clock*11.+3.*uv.y+id);
  uv.x += .057*cos(id*.844+travel*.37+clock*2.);
  uv = uv / depth + .5;
  float flicker=.55+.45*sin(id+clock*46.+travel*4.);
  float sharp=smoothstep(.0,.28,d);
  energy=(.24+.6*flicker)*(.29+.55*eclipse+bands.z*.53)*smoothstep(.12,.38,uv.y)
           *(.12+.88*sharp)*smoothstep(.06,.42,length(uv-sun.xy));
  energy*=smoothstep(.0,.18,min(drift,1.-drift))*(1.+eclipse*(bands.y-.15));
  gl_Position=vec4(uv*2.-1.,.0,1.);
  gl_PointSize=clamp((.24+.95*random(id+372.))*resolution.y/550./depth,1.,21.);
}
