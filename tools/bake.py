import os,json,ctypes as c,concurrent.futures as cf,time,sys
import numpy as np,cv2
from PIL import Image
libs=os.add_dll_directory(os.path.abspath('.baker/embreex.libs'))
e=c.CDLL(os.path.abspath('.baker/embreex.libs/embree4.dll'))
b=c.CDLL(os.path.abspath('.baker/transport2.dll'))
ptr=c.c_void_p
def fun(name,args,res=ptr):
 f=getattr(e,'rtc'+name);f.argtypes=[ptr]+[c.c_int]*args;f.restype=res;return f
dev=fun('NewDevice',0)(None)
scene=fun('NewScene',0)(dev)
geom=fun('NewGeometry',1)(dev,0)
vertices=np.fromfile('raw/verts.bin','f').reshape(-1,6)
indices=np.fromfile('raw/tris.bin','I').reshape(-1,3)
for typ,array,fmt in [(1,vertices[:,:3].copy(),0x9003),(0,indices,0x5003)]:
 base=fun('SetNewGeometryBuffer',5)(geom,typ,0,fmt,12,len(array))
 assert base
 c.memmove(base,array.ctypes.data,array.nbytes)
fun('CommitGeometry',0,None)(geom)
e.rtcAttachGeometry.argtypes=[ptr,ptr]
e.rtcAttachGeometry(scene,geom)
fun('CommitScene',0,None)(scene)
assert fun('GetDeviceError',0,c.c_int)(dev)==0
cfg=json.load(open('raw/bake.json'));ls=np.array(cfg['lights'] or [[0,3,3,4,0,.5]],dtype='f')
b.bake.argtypes=[ptr,ptr,ptr,c.c_int,ptr,ptr,c.c_int,c.c_int];b.bake.restype=None
start=time.time()
pool=cf.ThreadPoolExecutor(11)
def bake(a,samples):
 a=np.ascontiguousarray(a,dtype='f').reshape(-1,6);out=np.empty((len(a),3),'uint8')
 def chunk(i):b.bake(scene,e.rtcIntersect1,ls.ctypes.data,len(ls),a[i:].ctypes.data,out[i:].ctypes.data,min(10000,len(a)-i),samples)
 list(pool.map(chunk,range(0,len(a),10000)))
 return out
s=int(sys.argv[1]) if len(sys.argv)>1 else 32
bake(vertices,s).tofile('raw/light.bin')
print('vertex',len(vertices),time.time()-start,flush=True)
img=np.zeros((cfg['height'],cfg['W'],3),'uint8')
for i,t in enumerate(cfg['regions']):
 w,h,x,y=[t[k] for k in ('w','h','x','y')]
 u,v=np.array(t['u']),np.array(t['v']);n=np.cross(u,v);n/=np.linalg.norm(n)
 yy,xx=np.mgrid[:h,:w]
 pts=np.empty((h,w,6),'f');pts[:,:,:3]=t['o']+u*((xx+.5)/w)[:,:,None]+v*((yy+.5)/h)[:,:,None];pts[:,:,3:]=n
 a=bake(pts,s).reshape(h,w,3)
 a=cv2.bilateralFilter(a,5,19,1.7)
 img[y-4:y+h+4,x-4:x+w+4]=np.pad(a,((4,4),(4,4),(0,0)),mode='edge')
 if i%20==0:print('chart',i,len(cfg['regions']),time.time()-start,a.mean(),flush=True)
Image.fromarray(img).save('public/baked.webp',quality=97)
print('complete',time.time()-start)

