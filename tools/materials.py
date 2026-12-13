import numpy as np,cv2,json
from PIL import Image
def read(n,kind='Diffuse',sz=1024):
 return cv2.resize(cv2.imread('raw/'+n+'_'+kind+'.jpg')[:,:,::-1],(sz,sz),interpolation=cv2.INTER_AREA).astype('f')/255
def save(name,a,q=91):Image.fromarray(np.uint8(np.clip(a*255,0,255))).save('public/'+name+'.webp',quality=q,method=4)
for key,n,s,contrast,strength,rough in [
 ('wall','dirty_concrete',2048,1.8,2,.69),('plaster','cracked_concrete_wall',2048,1.45,1.4,.73),
 ('floor','concrete_floor_worn_02',2048,1.85,1.4,.42),('iron','metal_plate_02',1024,1.1,.75,.44),
 ('steel','green_metal_rust',1024,1.65,.74,.49),('rust','rusty_metal_04',1024,1.3,1,.59),
 ('paint','rusty_metal_02',1024,1,.65,.53),('red','rusty_painted_metal',1024,1,.74,.41),
 ('cloth','denim_fabric_03',1024,1.2,1,.89),('wood','wood_table_worn',2048,1.3,1.8,.57),
 ('hide','brown_leather',1024,1.04,.76,.45)]:
 a=read(n,sz=s); f=a.mean(2); lum=(f/f.mean()-1)*contrast+.83
 rgb=lum[:,:,None]+(a-a.mean((0,1))-f[:,:,None]+f.mean())*.54
 N=read(n,'nor_gl',s);R=read(n,'Rough',s)[:,:,0]
 norm=(N[:,:,:2]-.5)*strength
 R=rough+(R-R.mean())*.73
 if key in ['wall','plaster','floor','iron','steel','paint']:
  b=read('cracked_concrete_wall',sz=s)
  g=b.mean(2); mask=np.clip((.58-g)*5,0,.74)
  if key in ['wall','floor','iron','steel']:
   rgb*=1-mask[:,:,None]*.81
   norm+=(read('cracked_concrete_wall','nor_gl',s)[:,:,:2]-.5)*.74
  if key in ['wall','plaster','iron','steel','paint']:
   rust=read('rusty_metal_04',sz=s);mask=np.clip((.36-rust.mean(2))*4,0,.9)
   mask*=.83 if key=='paint' else .48
   rgb=rgb*(1-mask[:,:,None])+np.array([.42,.22,.09],'f')*mask[:,:,None]
  if key=='floor':
   a=read('dirty_concrete',sz=s).mean(2)
   rgb*=np.clip((a/.54)**1.3,.4,1.29)[:,:,None]
   wet=np.clip((.52-a)*7,0,1)
   R=R*(1-.65*wet);rgb*=1-.2*wet[:,:,None]
 if key=='wood':rgb=lum[:,:,None]*np.array([1.1,.97,.8])+rgb*.045
 save(key,rgb); save(key+'P',np.dstack([norm+.5,R]),94)
 print(key,flush=True)
