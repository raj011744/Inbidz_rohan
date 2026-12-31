import type { IUniform, MeshStandardMaterial } from "three";

/**
 * Adds physical surface height (plaster, canvas weave, brushwork) to a standard material.
 * Computed in metres in the shader, so it stays sharp from across a hall down to a few centimetres.
 */
export type Surface = { plaster?: number; weave?: number; brush?: number; scale?: number; world?: boolean };

const glsl = /* glsl */ `
varying vec3 vSurf;
varying vec3 vOwn;
uniform vec4 uSurf;
float sHash(vec3 p){ p=fract(p*vec3(.1031,.1030,.0973)); p+=dot(p,p.yxz+33.33); return fract((p.x+p.y)*p.z); }
float sNoise(vec3 p){ vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(sHash(i),sHash(i+vec3(1,0,0)),f.x),mix(sHash(i+vec3(0,1,0)),sHash(i+vec3(1,1,0)),f.x),f.y),
             mix(mix(sHash(i+vec3(0,0,1)),sHash(i+vec3(1,0,1)),f.x),mix(sHash(i+vec3(0,1,1)),sHash(i+vec3(1,1,1)),f.x),f.y),f.z); }
float sKeep(float px,float size){ return 1.-smoothstep(.25,.7,px/size); }
float surfHeight(vec3 p){
  float px=length(fwidth(p)); float h=0.;
  if(uSurf.x>0.){
    h+=uSurf.x*(.012*sNoise(p*.9)+.004*sNoise(p*4.)*sKeep(px,.25)+.0016*sNoise(p*19.)*sKeep(px,.05)+.0006*sNoise(p*70.)*sKeep(px,.014));
  }
  if(uSurf.y>0.){
    vec2 q=(p.xy+.00035*(vec2(sNoise(p*260.),sNoise(p*260.+5.))-.5))/.0011; vec2 f=fract(q)-.5; float k=1.-2.*mod(floor(q.x)+floor(q.y),2.);
    vec2 c=cos(f*3.14159);
    float a=sqrt(max(c.x,0.))*(.5+.5*k*c.y), b=sqrt(max(c.y,0.))*(.5-.5*k*c.x);
    float fill=.35+.65*sNoise(p*vec3(90.,240.,1.));
    h+=uSurf.y*.0002*fill*max(a,b)*sKeep(px,.0011);
  }
  if(uSurf.z>0.){
    vec2 w=vec2(sNoise(p*7.),sNoise(p*7.+9.))*.09; vec2 q=p.xy+w;
    h+=uSurf.z*(.0011*sNoise(vec3(q.x*16.,q.y*210.,1.))*sKeep(px,.005)+.0005*sNoise(vec3(q.x*40.,q.y*900.,2.))*sKeep(px,.0011));
  }
  return h;
}
vec3 surfNormal(vec3 sp,vec3 n,float h){
  vec3 a=dFdx(sp),b=dFdy(sp); vec3 r1=cross(b,n),r2=cross(n,a); float det=dot(a,r1);
  vec3 g=sign(det)*(dFdx(h)*r1+dFdy(h)*r2); return normalize(abs(det)*n-g);
}`;

export function applySurface(
  mat: MeshStandardMaterial,
  s: Surface,
  extra?: { uniforms: Record<string, IUniform>; declare: string; main: string },
) {
  const scale = s.scale ?? 1;
  const uSurf = { value: [s.plaster ?? 0, s.weave ?? 0, s.brush ?? 0, scale] };
  // Lets an object that is scaled over time keep its bump in proportion: write the scale to index 3.
  mat.userData.surf = uSurf.value;
  mat.onBeforeCompile = (shader) => {
    Object.assign(shader.uniforms, { uSurf }, extra?.uniforms);
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vSurf;\nvarying vec3 vOwn;")
      .replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>\nvOwn=position; vSurf=${s.world ? "(modelMatrix*vec4(position,1.)).xyz" : "position"};`,
      );
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", `#include <common>\n${glsl}\n${extra?.declare ?? ""}`)
      .replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>\n${extra?.main ?? ""}`)
      .replace(
        "#include <normal_fragment_maps>",
        `#include <normal_fragment_maps>\nnormal=surfNormal(-vViewPosition,normal,surfHeight(${s.world ? "vSurf/uSurf.w" : "vSurf"})*uSurf.w);`,
      );
  };
  mat.customProgramCacheKey = () => `surface-${!!s.world}-${extra?.main ?? ""}`;
  return mat;
}
