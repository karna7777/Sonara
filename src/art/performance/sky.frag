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
  float visible = 1.-smoothstep(.778,.863,progress);
  float halo = exp(-max(0.,dist)*13.)*visible;
  color += mix(vec3(.79,.284,.074),vec3(.63,.59,.47),eclipse) * halo * (.65+.35*haze);
  color += vec3(.62,.48,.31)*exp(-max(0.,dist)*130.)*visible;
  float edge = 1.1/resolution.y;
  vec3 core = vec3(1.12,1.01,.77) + pos.y * .83;
  color=mix(color,core,(1.-smoothstep(.757,.798,progress))*(1.-smoothstep(-edge,edge,dist)));
  // An attack leaves the sun, crosses the sky and catches successive ridges.
  if (cold < 1.) {
    float phase = max(0.,dist)*4.2;
    float wave = history(phase).b * (1.-smoothstep(.0,1.45,phase));
    color += vec3(.23,.13,.054) * wave * (1.-cold);
  }
  // Exposed strings pull hairline strands out of the corona at different rates.
  if (eclipse > .001) {
    float angle = atan(pos.y,pos.x);
    float arc = sin(5.*angle+clock*11.+travel) + .6*sin(9.*angle-clock*8.);
    float warp = arc*(.005+.009*bands.y)+.008*sin(angle*3.+clock*10.);
    float echo = history(dist*6.).g;
    float line = (dist + warp + echo*.012)*554.;
    float filaments = pow(.5+.5*cos(line),6.) * (1.-smoothstep(1.5,5.,fwidth(line)));
    float lace = exp(-abs(dist-.042-arc*.013)*21.)*(.15+.85*echo)*filaments;
    color += vec3(.54,.53,.5) * lace * eclipse * step(0.,dist);
  }
  // The shadow arrives from the left and stays aligned through the dawn.
  if (cold > 0. && progress < .79 && dist < edge) {
    float cover=length(pos-vec2(-2.16,.2)*sun.z*(1.-cold))-(.975+.025*dawn)*sun.z;
    vec3 moon = vec3(.038,.04,.052)+vec3(.17,.15,.14)*pow(max(0.,1.-abs(cover)/sun.z),4.);
    moon += max(.0,-pos.y)*.44+.02*clouds;
    if (dawn > .55) {
      float cut = smoothstep(.55,1.,dawn) * smoothstep(1.-dawn,1.16-dawn,r / sun.z);
      float groove = cos(r*1190.);
      float glint = pow(abs(cos(atan(pos.y,pos.x)*2.+.66-8.*clock)),5.);
      vec3 lacquer = vec3(.057,.055,.062) + (.09+.09*bands.z)*glint + .032*groove;
      moon = mix(moon,lacquer,cut);
    }
    color=mix(color,moon,(1.-smoothstep(.749,.79,progress))*(1.-smoothstep(-edge,edge,cover))*(1.-smoothstep(-edge,edge,dist)));
  }
  color+=vec3(.9,.77,.54)*exp(-abs(dist)*76.)*cold*visible;
  color-=.075*dot(uv-.5,uv-.5);
  frag=vec4(color+grain()*.058,1.);
}
