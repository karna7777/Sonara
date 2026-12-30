#version 300 es
// @atmosphere
out vec4 frag;
void main() {
  vec2 uv = screen();
  vec2 pos = solar(uv);
  float r = length(pos);
  float dist = r-sun.z;
  float haze = glow(uv);
  vec2 wind = pos*vec2(1.3,4.8)+vec2(.036*travel,1.);
  float clouds = noise(wind*3.)*.55+noise(wind*9.)*.26+noise(wind*37.)*.115+noise(wind*79.)*.075;
  float ridge = .505+portrait*.11+.03*(clouds-.5);
  float altitude = max(0.,uv.y-ridge);
  float shadow = exp(-altitude*(4.8+eclipse*1.8))*(.32+.68*haze);
  vec3 sky = mix(vec3(.117,.017,.019),vec3(.029,.034,.046),eclipse);
  sky = mix(sky,vec3(.48,.105,.035),dawn);
  vec3 horizon = horizonColor(haze);
  vec3 amber = mix(vec3(.98,.21,.05),vec3(.525,.56,.61),eclipse);
  vec3 color = mix(sky,horizon,clamp(shadow*1.25,0.,1.));
  color += .26*amber*exp(-3.*max(0.,dist));
  color += (clouds-.5)*(.086+.125*shadow);
  // An aureole, occulted from the side during the string passage.
  float visible = 1.-smoothstep(.754,.80,progress);
  float halo = exp(-max(0.,dist)*13.)*visible;
  color += mix(vec3(.79,.284,.074),vec3(.63,.59,.47),eclipse) * halo * (.65+.35*haze);
  color += vec3(.62,.48,.31)*exp(-max(0.,dist)*130.)*visible;
  float edge = 1.1/resolution.y;
  vec3 core = vec3(1.12,1.01,.77) + pos.y * .83;
  color=mix(color,core,visible*(1.-smoothstep(-edge,edge,dist)));
  float cover=length(pos-vec2(-2.16,.2)*sun.z*(1.-eclipse))-.978*sun.z;
  vec3 moon = vec3(.038,.04,.052)+vec3(.17,.15,.14)*pow(max(0.,1.-abs(cover)/sun.z),4.);
  moon += max(.0,-pos.y)*.44+.02*clouds;
  color=mix(color,moon, (1.-smoothstep(-edge,edge,cover))*(1.-smoothstep(-edge,edge,dist)));
  color+=vec3(.9,.77,.54)*exp(-abs(dist)*76.)*eclipse;
  color-=.075*dot(uv-.5,uv-.5);
  frag=vec4(color+grain()*.058,1.);
}
