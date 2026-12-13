import json
from pathlib import Path
meta=json.loads(Path('raw/assets.json').read_text('utf-8'))
s="""# B-03 assets and credits

B-03 is a reconstruction of the supplied Bunker-reference.png. The reference is used for visual review only. The scene, props, original printed artwork, fabric surfaces, sounds and lighting were created for this project. Small photos on the board show earlier browser captures of this room.

The map uses Natural Earth 1:110m country geometry, public domain.
https://www.naturalearthdata.com/about/terms-of-use/

## Texture sources

Surface maps were assembled from the following CC0 Poly Haven assets. They were retinted, blended, packed or otherwise adjusted for this room.
https://polyhaven.com/license

"""
for k in 'dirty_concrete cracked_concrete_wall concrete_floor_worn_02 metal_plate_02 green_metal_rust rusty_metal_04 rusty_metal_02 rusty_painted_metal denim_fabric_03 wood_table_worn brown_leather'.split():
 s+='- '+meta[k]['name']+' by '+', '.join(meta[k]['authors'].keys())+'  https://polyhaven.com/a/'+k+'\n'
for k in ['three','meshoptimizer']:
 files=list(Path('node_modules',k).glob('LICENSE*'))
 if files:s+='\n## '+k+'\n\n'+files[0].read_text('utf-8')+'\n'
Path('public/CREDITS.txt').write_text(s,'utf-8')
Path('CREDITS.txt').write_text(s,'utf-8')
