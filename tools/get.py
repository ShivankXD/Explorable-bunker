import requests,concurrent.futures as cf,os,json
names='concrete_floor_worn_02 damaged_concrete_floor_02 concrete_wall_004 concrete_wall_007 dirty_concrete cracked_concrete_wall rusty_metal_02 rusty_painted_metal green_metal_rust rusty_metal_04 metal_plate_02 wood_table_worn brown_leather denim_fabric_03 dirty_carpet'.split()
def fetch(n):
 try:
  a=requests.get('https://api.polyhaven.com/files/'+n,timeout=20).json()
  for k in ['Diffuse','nor_gl','Rough']:
   key=next(z for z in a if z.lower()==k.lower())
   res='2k' if 'concrete' in n or 'wood' in n else '1k'
   url=a[key][res]['jpg']['url']
   file='raw/'+n+'_'+k+'.jpg'
   if os.path.exists(file):continue
   r=requests.get(url,timeout=55); r.raise_for_status()
   open(file,'wb').write(r.content)
  print(n,'ok',flush=True)
 except Exception as e: print(n,e,flush=True)
with cf.ThreadPoolExecutor(6) as pool:list(pool.map(fetch,names))
