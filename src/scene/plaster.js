import { MeshLambertMaterial } from 'three'

/*
 * The wall fills the screen, so its light has to be cheap: the same sums as three.js for a flat wall that faces the
 * camera, with eight plain shadow look-ups a light, turned a little at every point so the edges come out soft.
 */
const LIGHT = `
vec3 at=-vViewPosition,sum=vec3(0.);IncidentLight ray;
float lampLit=1.,sunLit=1.;
#if defined(USE_SHADOWMAP) && NUM_SPOT_LIGHT_SHADOWS>0 && NUM_DIR_LIGHT_SHADOWS>0
{
  float a=rand(gl_FragCoord.xy)*6.283;
  vec3 c=vSpotLightCoord[0].xyz/vSpotLightCoord[0].w,e=vDirectionalShadowCoord[0].xyz;
  c.z+=spotLightShadows[0].shadowBias;e.z+=directionalLightShadows[0].shadowBias;
  bool lampIn=spotLights[0].color.r>.01&&all(greaterThan(c,vec3(0.)))&&all(lessThan(c,vec3(1.)));
  bool sunIn=directionalLights[0].color.r>.01&&all(greaterThan(e,vec3(0.)))&&all(lessThan(e,vec3(1.)));
  float s1=0.,s2=0.;
  for(int i=0;i<8;i++){
    float t=a+float(i)*2.4;vec2 o=vec2(cos(t),sin(t))*sqrt((float(i)+.5)/8.);
    if(lampIn)s1+=texture2DCompare(spotShadowMap[0],c.xy+o*.008,c.z);
    if(sunIn)s2+=texture2DCompare(directionalShadowMap[0],e.xy+o*.006,e.z);
  }
  if(lampIn)lampLit=s1/8.;
  if(sunIn)sunLit=s2/8.;
}
#endif
getSpotLightInfo(spotLights[0],at,ray);sum+=ray.color*max(ray.direction.z,0.)*lampLit;
for(int i=1;i<3;i++){getSpotLightInfo(spotLights[i],at,ray);sum+=ray.color*max(ray.direction.z,0.);}
for(int i=0;i<NUM_POINT_LIGHTS;i++){if(pointLights[i].color.r>.01){getPointLightInfo(pointLights[i],at,ray);sum+=ray.color*max(ray.direction.z,0.);}}
sum+=directionalLights[0].color*max(directionalLights[0].direction.z,0.)*sunLit;
reflectedLight.directDiffuse=sum*diffuse*RECIPROCAL_PI;
reflectedLight.indirectDiffuse=getHemisphereLightIrradiance(hemisphereLights[0],vec3(0.,0.,1.))*diffuse*RECIPROCAL_PI;`

/* The wall's paint. */
export function wallPaint() {
  const material = new MeshLambertMaterial()
  material.onBeforeCompile = (shader) => {
    shader.fragmentShader = shader.fragmentShader
      .replace('#include <lights_fragment_begin>', LIGHT)
      .replace('#include <lights_fragment_maps>', '')
      .replace('#include <lights_fragment_end>', '')
  }
  return material
}
