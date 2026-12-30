#version 300 es
precision highp float;
in vec3 normal;
in vec3 tangent;
in vec3 position;
in vec2 uv;
out vec4 frag;
uniform vec3 energy;
uniform float silver;
uniform float entrance;

float gg(vec3 n,vec3 l,float exponent){
  return pow(max(0.,dot(n,normalize(l))),exponent);
}
void main(){
  vec3 n = normalize(normal);
  if (n.z<0.) n=-n;
  // Fade the micro-grooves before they become smaller than a pixel.
  float x = uv.x*222.+sin(uv.y)*11.+cos(uv.y*2.-uv.x*3.)*4.;
  float visible = 1.-smoothstep(1.8,6.,fwidth(x));
  float ridge = .5+.5*sin(x)*visible;
  vec3 axis = normalize(tangent);
  axis = normalize(axis-n*dot(n,axis));
  vec3 b = normalize(n+axis*cos(x)*visible*1.2);
  vec3 key=normalize(vec3(-.6,.8,.36));
  float light=.38+.51*dot(key,n)+.22*dot(key,b)+.14*n.z;
  float ao = .27 + .94*smoothstep(-.32,.5,position.z);
  float rim = pow(1.-n.z,2.);
  float f = light*ao+.13*ridge+.17*rim;
  vec3 dark=mix(vec3(.04,.002,.012),vec3(.034,.028,.05),silver);
  vec3 mid=mix(vec3(1.,.038,.011),vec3(.52,.55,.62),silver);
  vec3 bright=mix(vec3(1.,.375,.17),vec3(1.,.95,.85),silver);
  vec3 color=mix(dark,mid,smoothstep(-.12,.65,f));
  color=mix(color,bright,smoothstep(.4,1.3,f));
  float spec=gg(b,vec3(-.12,.48,1.),40.)*.4+gg(b,vec3(.83,-.09,.76),60.)*.54;
  color *= .76+.24*ridge;
  color+=vec3(1.,.87,.75)*spec*(.92+energy.z*1.45);
  color += (.1*rim + pow(ridge,6.)*.11)*vec3(1.,.48,.18);
  // A single softbox crosses the fabric, grazing the raised edges. Its
  // contribution is zero in the first and last frames, including exports.
  if (entrance > 0. && entrance < 1.) {
    float distance = position.x - .42*position.y - .24*position.z - mix(-1.62,1.62,entrance);
    float beam = exp(-5.2*distance*distance) * sin(3.141593*entrance);
    float grazing = .18 + .48*ridge + .65*gg(b, vec3(.1,.65,1.), 6.);
    color += vec3(.29,.175,.078)*grazing*beam;
  }
  color *= mix(.47,1.,smoothstep(-.3,.4,position.z));
  color+= (fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.54)-.5)*.075;
  frag=vec4(color,1.);
}
