import bpy,math,json
from math import sin,cos,pi,sqrt,exp
bpy.ops.wm.read_factory_settings(use_empty=True)
parts={}
def surface(name,w,h,fn):
 verts=[fn(i/w,j/h) for j in range(h+1) for i in range(w+1)]
 faces=[(k,k+1,k+w+2,k+w+1) for j in range(h) for i in range(w) for k in [j*(w+1)+i]]
 me=bpy.data.meshes.new(name);me.from_pydata(verts,[],faces)
 obj=bpy.data.objects.new(name,me);bpy.context.scene.collection.objects.link(obj)
 layer=me.uv_layers.new()
 for l in me.loops:
  k=l.vertex_index;layer.data[l.index].uv=(k%(w+1)/w,k//(w+1)/h)
 for p in me.polygons:p.use_smooth=True
 me.update()
 me.calc_loop_triangles()
 parts[name]=dict(pos=[round(q,6) for a in verts for q in a],uv=[q for j in range(h+1) for i in range(w+1) for q in [i/w,j/h]],idx=[k for t in me.loop_triangles for k in t.vertices])
def drape(u,v):
 s=u*1.53;a=0 if s<.942 else min(1.571,(s-.942)/.088)
 x=-.48+min(s,.942)+.088*sin(a)
 y=.013-.088*(1-cos(a))-max(0,s-.942-.138)
 z=.69*(v-.5)
 f=sin(36*v+1.3*sin(s*4))+sin(59*v+3*s)*.51+sin(89*v-5*s)*.22
 flutter=.015*f+.02*sin(v*14-s)+.008*sin(s*27+4*sin(v*9))
 return x+sin(a)*flutter,y+cos(a)*flutter+.032*sin(v*7)*u**6,z+.008*sin(12*u+3*v)
def signed(v):return math.copysign(abs(v)**.54,v)
def pillow(u,v):
 a,b=u*2*pi,(v-.5)*pi
 x,y,z=signed(cos(b)*sin(a)),signed(sin(b)),signed(cos(b)*cos(a))
 q=sin(23*x+sin(5*z)*2)*z**6+sin(26*z+sin(12*x))*x**6
 return .353*x*(1+.104*z*z),.107*y*(1-.18*x*x-.13*z*z)+.012*q+.021*x*x,.221*z*(1+.17*x*x)
def cushion(u,v):
 x,z=2*u-1,2*v-1
 return .487*x,.01*sin(z*15+x*7)+.01*sin(z*26+x*3)*x**4+.006*sin(z*64+sin(x*18))*x**4+.006*sin(x*25+z*5)-.028*(x**10+z**10),-.994*z
surface('blanket',68,62,drape);surface('pillow',76,38,pillow);surface('sheet',36,88,cushion)
json.dump(parts,open('raw/cloth.json','w'))
bpy.ops.wm.save_as_mainfile(filepath=bpy.path.abspath('//'+'raw/fabrics.blend') if bpy.data.filepath else __import__('os').path.abspath('raw/fabrics.blend'))
