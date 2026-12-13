#include <math.h>
#include <stdint.h>
typedef struct {float x,y,z;} V;
typedef struct { V pos;float power,kind,size;} Light;
typedef struct { V o;float start; V d;float t;float end;unsigned mask,id,flags;float pad[48];} Ray;
typedef void (*intersect)(void*,Ray*,void*);
static inline V add(V p,V q){return (V){p.x+q.x,p.y+q.y,p.z+q.z};}
static inline V mul(V a,float b){return (V){a.x*b,a.y*b,a.z*b};}
static inline float dot(V a,V b){return a.x*b.x+a.y*b.y+a.z*b.z;}
static inline float randomf(unsigned* state){unsigned x=*state;x^=x<<13;x^=x>>17;x^=x<<5;*state=x;return (x>>8)*(1.f/16777216);}
#define R randomf(&seed)
__declspec(dllexport) void bake(void *scene,intersect trace,Light *ls,int n,V *data,unsigned char *out,int size,int count){
unsigned seed=10831+size;
for(int i=0;i<size;i++){
 V normal=data[2*i+1],p=add(data[i*2],mul(normal,.0022f));
 _Alignas(16) Ray ray={.o=p,.start=.0005f,.mask=0xffffffff};
 float open=0;V bounce={0};
 for(int k=0;k<count;k++){
  V dir;float s;
  do {dir=(V){2*R-1,2*R-1,2*R-1};s=dot(dir,dir);}while(s>1||s<.001);
  dir=add(normal,mul(dir,1.f/sqrtf(s)));dir=mul(dir,1.f/sqrtf(dot(dir,dir)+1e-8f));
  ray.d=dir;ray.end=4.5f;trace(scene,&ray,0);
  open+=ray.end/(ray.end+.32f);
  if(ray.end<4.5f){
   V h=add(p,mul(dir,ray.end*.99f));
   int j=(int)(R*n);Light l=ls[j];V d=add(l.pos,mul(h,-1));
   float e=fminf(.2f,l.power/(dot(d,d)+.32f))*.126f*n;
   bounce=add(bounce,mul(l.kind==0?(V){1,.94f,.88f}:(V){1,.54f,.2f},e));
  }
 }
 open/=count; V total=mul(add((V){.143f,.126f,.111f},mul(bounce,1.f/count)),open*open+.092f);
 for(int j=0;j<n;j++){
  Light l=ls[j];V d=add(l.pos,mul(p,-1));float len=dot(d,d),nd=dot(d,normal);
  float t=l.power/(len+l.size*l.size+.04f);
  if(t<.012f||nd<-.08f)continue;
  int samples=t>.16?count/2:t>.065?count/4:2;
  float vis=0;
  for(int b=0;b<samples;b++){
   V off=mul((V){R-.5f,(R-.5f)*(l.kind==0?.06f:1.f),R-.5f},l.size);
   V vec=add(d,off);float L=sqrtf(dot(vec,vec));ray.d=mul(vec,1.f/L);
   float co=dot(normal,ray.d);if(co<.001)continue;
   ray.end=L-.009f;trace(scene,&ray,0);
   if(ray.end>L-.01f)vis+=co*(l.kind==0?fmaxf(.035f,.24f+.76f*ray.d.y):1);
  }
  V col=l.kind==0?(V){1,.947f,.906f}:l.kind==1?(V){1,.448f,.132f}:(V){1,.62f,.29f};
  total=add(total,mul(col,vis*t/samples));
 }
 for(int j=0;j<3;j++)out[i*3+j]=(unsigned char)fminf(255,sqrtf(((float*)&total)[j])*92);
}
}


