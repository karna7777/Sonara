#version 300 es
// @atmosphere
in vec3 world;
in vec2 coord;
in vec3 normal;
in float height;
in vec3 trail;
out vec4 frag;
void main(){
  vec2 uv=screen();
  float depth=world.z;
  float dist=abs(solar(uv).x);
  vec3 n = normalize(normal);
  vec3 v = normalize(-world);
  vec3 light=normalize(vec3((sun.x-.5)*resolution.x/resolution.y,.39,1.));
  vec3 h=normalize(light+v);
  // The folds carry a second, much smaller engraved surface.
  float groove = (coord.x*.45+coord.y+.115*sin(coord.x*2.36+coord.y*1.57)+height*.46)*164.;
  // The same cloth takes the curve of the record as the rhythm comes back.
  float circular = length(vec2(coord.x-.9,world.z-13.)) - travel;
  groove = mix(groove, -164.*(circular-.32*height), dawn*.84);
  float visibility = 1.-smoothstep(1.6,6.,fwidth(groove));
  float ridge=.5+.5*sin(groove)*visibility;
  vec3 axis=normalize(cross(vec3(1.,0.,-.46),n));
  vec3 b=normalize(n+.94*axis*cos(groove)*visibility);
  float ndl=dot(n,light);
  float back = smoothstep(-.6,.77,ndl);
  float rim = pow(max(0.,1.-abs(dot(n,v))),3.);
  float occlusion = smoothstep(-.5,.46,height);
  float key=(.14+back*.86)*(.22+.78*occlusion);
  float spec=pow(max(0.,dot(h,b)),22.);
  float reflection=pow(max(0.,dot(n,h)),9.);
  float glitter=noise(gl_FragCoord.xy*.68);
  float luster= (.21+.79*exp(-2.5*dist))*(.59+bands.z*.33+glitter*.32);
  vec3 dark=mix(vec3(.021,.004,.007),vec3(.016,.018,.023),eclipse);
  vec3 red=mix(vec3(.965,.058,.006),vec3(.44,.505,.597),eclipse);
  vec3 sheen=mix(vec3(1.,.35,.066),vec3(1.02,.96,.854),eclipse);
  vec3 color=mix(dark,red,smoothstep(.06,.85,key));
  color+=sheen*(.19*rim+ .45*reflection+.41*pow(key,4.))*luster;
  color*=.55+.52*ridge;
  color+=sheen*(spec*(.81+eclipse*.65)+rim*.16+pow(key,3.)*.37)*luster;
  color+=smoothstep(.88,1.,ridge)*vec3(.76,.68,.55)*eclipse*(.15+.46*rim)*luster;
  float crest = (.14+.86*rim) * (.25+.75*ridge);
  color += sheen * crest * (1.-eclipse) * trail.b * (.58+.32*dawn);
  color += sheen * eclipse * trail.g * (.1+.4*rim) * smoothstep(.73,1.,ridge);
  float fog=1.-exp(-.039*max(0.,depth-1.1));
  vec3 mist=horizonColor(glow(uv));
  color=mix(color,mist,fog*.96);
  color+=.32*sheen*exp(-dist*3.)*smoothstep(.22,.56,uv.y);
  color*=.76+.24*smoothstep(.0,.46,uv.y);
  frag=vec4(color+grain()*.054,1.);
}
