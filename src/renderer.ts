import {mobile} from './mobile'
import { atmosphere } from './haze'
import * as T from 'three'
const vertexShader = `
uniform float clockTime;
attribute vec3 color;
attribute vec3 _light;
attribute vec2 uv1;
varying vec3 N,W,C,B;
varying vec2 U,L;
void main(){
 W=(modelMatrix*vec4(position,1.)).xyz;
 #ifdef EMIT
 if(color.r>.9 && color.b<.53 && W.y<1.2){
 float h=clamp((W.y-.91)*9.,0.,1.);
 W.x+=h*h*(.008*sin(clockTime*8.+W.z)+.005*sin(clockTime*14.9));
 W.y+=h*.011*sin(clockTime*9.41+W.z);
 }
 #endif
 N=mat3(modelMatrix)*normal;
 U=uv;L=uv1;C=color*color;B=_light;
 gl_Position=projectionMatrix*viewMatrix*vec4(W,1.);
}`
const fragmentShader = `
varying vec3 N,W,C,B;
varying vec2 U,L;
uniform sampler2D tex,packedTex,bake;
uniform samplerCube probe;
uniform vec4 loc[COUNT];
uniform vec3 hue[COUNT];
uniform float rough,metal,emissive,probeOn,clockTime;
vec3 perturb(vec3 n,vec2 d){
 vec3 p=dFdx(W),q=dFdy(W);
 vec2 a=dFdx(U),b=dFdy(U);
 vec3 x=cross(q,n),y=cross(n,p);
 vec3 t=x*a.x+y*b.x,s=x*a.y+y*b.y;
 return normalize(n+(t*d.x+s*d.y)*inversesqrt(max(max(dot(t,t),dot(s,s)),1.e-16)));
}
void main(){
 vec3 albedo=C;
 #ifdef MAP
 vec3 rgb=texture2D(tex,U).rgb;
  #ifdef MUTE
 rgb=mix(rgb,vec3(.765),.65);
 #endif
 
 #ifdef ENAMEL
 rgb=mix(rgb,vec3(.805),.29);
 #endif
 albedo*=rgb*rgb;
 #ifdef RUG
 float occlusion=1.-smoothstep(.12,.44,length((U-.5)*vec2(1.,.85)));
 albedo*=mix(vec3(.85,.94,1.),vec3(.303,.34,.42),occlusion);
 #endif
 #ifdef FLOOR
 albedo*=vec3(.89,.941,1.012);
 #endif
 #endif
 #ifdef CLOCK
 if(length(U-.5)>.5)discard;
 #endif
 #ifdef EMIT
 float k=1.;
 if(C.b<.45 && W.y<1.2)k=.87+.13*sin(10.*clockTime+W.x*4.)+.085*sin(23.1*clockTime);
 gl_FragColor=vec4(albedo*emissive*k,1.);return;
 #endif
 vec3 n=normalize(N)*(gl_FrontFacing?1.:-1.);
 float r=rough;
 vec3 normal=n;
 #ifdef PACK
 vec3 p=texture2D(packedTex,U).rgb;
 r=clamp(p.b,.135,.92);
 n=perturb(n,(p.xy-.5)*1.13);
 #endif
 vec3 light=B;
 if(L.x>=0.)light=texture2D(bake,L).rgb;
 light=light*light*7.68;
 vec3 V=normalize(cameraPosition-W);
 vec3 R=reflect(-V,n);
 float ndv=max(dot(V,n),.0);
 vec3 F0=mix(vec3(.043),albedo,metal);
 vec3 f=F0+(1.-F0)*pow(1.-ndv,5.);
 float a2=pow(max(r,.19),4.);
 vec3 spec=vec3(0.);
 float detail=0.,weight=.025;
 for(int i=0;i<COUNT;i++){
 vec3 d=loc[i].xyz-W;
 float power=loc[i].w;
 float dst=dot(d,d);
 float intensity=power/(dst+.08);
 if(intensity<.026)continue;
 vec3 l=d*inversesqrt(dst+.00001);
 float nl=dot(n,l);
 if(nl<.0)continue;
 float d0=dot(normal,l);
 detail+=intensity*(nl-max(d0,0.));weight+=intensity*max(d0,0.);
 vec3 h=normalize(l+V);
 float nh=max(dot(n,h),0.);
 float w=min(1.,a2+.037/(dst+.3));
 float denom=nh*nh*(w-1.)+1.;
 float dist=w/(3.14159*denom*denom+.000001);
 float k=(r+1.)*(r+1.)*.125;
 float g=1./(4.*(ndv*(1.-k)+k)*(nl*(1.-k)+k));
 spec+=hue[i]*intensity*nl*dist*g;
 }
 float access=clamp(dot(light,vec3(.333))/(.16+weight*.66),.04,1.);
 vec3 result=albedo*light*vec3(.95,.966,1.02)*(1.-metal*.4)*clamp(1.+detail/weight,.45,1.7);
 result+=spec*f*access;
 if(probeOn>.5){
 vec3 center=vec3(0.,1.6,5.);
 vec3 bound=(mix(vec3(-5.1,0.,0.),vec3(5.1,4.3,13.6),step(vec3(0.),R))-W)/R;
 vec3 ray=W-center+R*min(bound.x,min(bound.y,bound.z));
 vec3 env=textureCubeLodEXT(probe,ray,clamp(r*7.,1.,6.)).rgb;
 result+=env*f*min(1.,access+.21)*(1.-r*.86);
 }
 #ifdef SCREEN
 result+=albedo*emissive;
 #ifdef MONITOR
 vec2 pos=(U-vec2(.493,.5))*vec2(2.,1.);
 float a=mod(atan(pos.y,pos.x)+clockTime*1.24,6.283185);
 result+=vec3(.11,.64,.55)*(exp(-a*6.5)*.42+exp(-a*190.))*(1.-smoothstep(.418,.43,length(pos)));
 #endif
 #ifdef DIAL
 float u=(U.x-.5)*2.;
 float power=.39+.23*sin(clockTime*3.73)+.076*sin(clockTime*12.33);
 if(U.y>.255&&U.y<.282&&abs(u)<.92&&fract(U.x*52.)<.77&&U.x<power+.17)
 result+=vec3(.18,1.,.82);
 #endif
 #endif
 float alpha=1.;
 #ifdef GLASS
 alpha=.14+.65*pow(1.-ndv,3.);
 result+=vec3(.21,.16,.10);
 #endif
 result+=vec3(.008,.008,.009)*smoothstep(0.,13.,distance(cameraPosition,W));gl_FragColor=vec4(result,alpha);
}`
const postFrag = `
uniform sampler2D img,depth;
varying vec2 U;
uniform vec2 pixel;
uniform float exposure;
float readZ(vec2 p){float z=texture2D(depth,p).r;return .92/(40.-z*39.977);}
float noise(vec2 uv){return fract(52.982*fract(dot(uv,vec2(.06711056,.00583715))));}
void main(){
 vec3 c=texture2D(img,U).rgb;
 float z=readZ(U);
 float rand=noise(gl_FragCoord.xy);
 vec2 d=vec2(cos(rand*6.283),sin(rand*6.283));
 float ao=0.;
 vec3 bloom=vec3(0.);
 for(int i=0;i<SAMPLES;i++){
 float t=(float(i)+.5)/float(SAMPLES);
 vec2 stepUV=d*t*vec2(.56,1.)*.125/max(1.,z);
 float a=readZ(U+stepUV)-z,b=readZ(U-stepUV)-z;
 float rad=.19*t;
 ao+=clamp(-a/(rad+abs(a)) - b/(rad+abs(b))-.035,0.,1.)*(1.-smoothstep(.17,.48,min(abs(a),abs(b))));
 vec3 v=texture2D(img,U+d*t*t*vec2(.004,.007)).rgb;
 bloom+=clamp(v-.95,0.,6.);
 d=mat2(-.737,.676,-.676,-.737)*d;
 }
 c*=1.-min(.39,ao*(1.01/float(SAMPLES)));
 c+=bloom*.044/float(SAMPLES);
 c*=exposure*(1.06-.73*dot(U-.5,U-.5));
 c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);
 c=pow(clamp(c,0.,1.),vec3(.475));
 c=mix(c,vec3(dot(c,vec3(.24,.68,.08))),.093);gl_FragColor=vec4(c+(rand-.5)*.009,1.);
}`
export async function pipeline(
  renderer: T.WebGLRenderer,
  scene: T.Scene,
  cam: T.PerspectiveCamera,
  lights: number[][],
) {
  const texs: Record<string, T.Texture> = {},
    mats: Record<string, T.ShaderMaterial> = {}
  const packed =
    'wall floor steel rust iron red wood cloth hide plaster paint'.split(' ')
  const names = new Set(['baked'])
  const skip = ['plain', 'glass', 'glow', 'chrome']
  scene.traverse((o: any) => {
    if (!o.isMesh) return
    const id = o.name.split('__')[1]
    if (!skip.includes(id)) names.add(id)
    if (packed.includes(id)) names.add(id + 'P')
  })
  await Promise.all(
    [...names].map(async (id) => {
      const lite = mobile && 'atlas baked cloth clothP dial exit floor floorP hide hideP iron ironP monitor note paint paintP plaster plasterP red redP rug rust rustP steel steelP stripe tag wall wallP wood woodP'.split(' ').includes(id)
 const t = await new T.TextureLoader().loadAsync((lite?'./mobile/':'./')+id+'.webp')
      if (id === 'baked') t.flipY = false
      t.anisotropy = id === 'baked' ? 1 : 8
      if (id !== 'baked') t.wrapS = t.wrapT = T.RepeatWrapping
      texs[id] = t
    }),
  )
  const target = new T.WebGLCubeRenderTarget(mobile?128:256, {
    type: renderer.extensions.has("EXT_color_buffer_float") ? T.HalfFloatType : T.UnsignedByteType,
    generateMipmaps: true,
    minFilter: T.LinearMipMapLinearFilter,
  })
  const cube = new T.CubeCamera(0.05, 30, target)
  cube.position.set(0, 1.6, 5)
  const shared = {
    clockTime: { value: 0 },
    probe: { value: null as T.CubeTexture | null },
    probeOn: { value: 0 },
    bake: { value: texs.baked },
    loc: { value: lights.map((l) => new T.Vector4(...l.slice(0, 4))) },
    hue: {
      value: lights.map(
        (l) => new T.Vector3(1, l[4] ? 0.51 : 0.944, l[4] ? 0.21 : 0.92),
      ),
    },
  }
  scene.traverse((o: any) => {
    if (!o.isMesh) return
    const id = o.name.split('__')[1],
      glass = id === 'glass'
    const defs: any = { COUNT: lights.length }
    if (['wall', 'plaster', 'floor', 'paint'].includes(id)) defs.MUTE = 1
    if (id === 'rug') defs.RUG = 1
    if (id === 'steel' || id === 'paint') defs.ENAMEL = 1
    if (id === 'floor') defs.FLOOR = 1
    if (texs[id]) defs.MAP = 1
    if (packed.includes(id)) defs.PACK = 1
    if (id === 'glow') defs.EMIT = 1
    if (glass) defs.GLASS = 1
    if (id === 'clock') defs.CLOCK = 1
    if (id === 'monitor') defs.MONITOR = 1
    if (id === 'tuner') defs.DIAL = 1
    if (['monitor', 'tuner'].includes(id)) defs.SCREEN = 1
    const metal =
      (
        {
          chrome: 0.84,
          steel: 0.26,
          iron: 0.56,
          paint: 0.16,
          red: 0.34,
          rust: 0.34,
          glass: 0.63,
        } as any
      )[id] || 0.01
    o.material = mats[id] ??= new T.ShaderMaterial({
      vertexShader,
      fragmentShader,
      defines: defs,
      transparent: glass,
      depthWrite: !glass,
      side: T.DoubleSide,
      uniforms: {
        ...shared,
        tex: { value: texs[id] || null },
        packedTex: { value: texs[id + 'P'] || null },
        metal: { value: metal },
        rough: { value: id === 'chrome' || glass ? 0.23 : 0.8 },
        emissive: { value: id === 'glow' ? 6 : id === 'tuner' ? 0.96 : 0.64 },
      },
    })
  })
  cube.update(renderer, scene)
  atmosphere(scene, lights)
  shared.probe.value = target.texture
  shared.probeOn.value = 1
  const rt = new T.WebGLRenderTarget(1, 1, {
    type: renderer.extensions.has("EXT_color_buffer_float") ? T.HalfFloatType : T.UnsignedByteType,
    depthBuffer: true,
    samples: mobile?0:2,
  })
  rt.depthTexture = new T.DepthTexture(1, 1)
  const post = new T.Scene(),
    flat = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  const tone = new T.ShaderMaterial({
    defines: { SAMPLES: mobile?4:12 },
    uniforms: {
      img: { value: rt.texture },
      depth: { value: rt.depthTexture },
      pixel: { value: new T.Vector2() },
      exposure: { value: 0.72 },
    },
    vertexShader:
      'varying vec2 U;void main(){U=uv;gl_Position=vec4(position.xy,0.,1.);}',
    fragmentShader: postFrag,
  })
  post.add(new T.Mesh(new T.PlaneGeometry(2, 2), tone))
  function resize(scale: number) {
    const w = Math.round(innerWidth * scale),
      h = Math.round(innerHeight * scale)
    rt.setSize(w, h)
    renderer.setSize(w, h, false)
    cam.aspect = w / h
    cam.updateProjectionMatrix()
  }
  resize(1)
  return {
    resize,
    render(t: number) {
      shared.clockTime.value = t
      renderer.setRenderTarget(rt)
      renderer.render(scene, cam)
      renderer.setRenderTarget(null)
      renderer.render(post, flat)
    },
    tone,
    rt,
  }
}

