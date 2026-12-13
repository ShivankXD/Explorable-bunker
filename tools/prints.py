from PIL import Image,ImageDraw,ImageFont,ImageOps
import numpy as np,random,math,json
random.seed(431);np.random.seed(4);rand=random.randrange
def start(w,h,c):
 global im,d
 im=Image.new('RGB',(w,h),c);d=ImageDraw.Draw(im)
def text(x,y,t,s,c,font='courbd',a='mm'):
 d.text((x,y),t,font=ImageFont.truetype('C:/Windows/Fonts/'+font+'.ttf',s),fill=c,anchor=a)
def save(n,f=.18):
 w,h=im.size
 g=np.array(Image.open('raw/dirty_concrete_Diffuse.jpg').convert('L').resize((w,h)),dtype='f')
 arr=np.array(im)*(1+((g-g.mean())/70+np.random.normal(0,.3,g.shape))*f)[:,:,None]
 Image.fromarray(arr.clip(0,255).astype('uint8')).save('public/'+n+'.webp',quality=93)
dark='#372b1e';iv='#ead6aa';red='#962f18';blue='#243b48'
start(2400,1200,'#938869')
for f in json.load(open('raw/world.json',encoding='utf8'))['features']:
 g=f['geometry']
 if f['properties']['ADMIN']=='Antarctica':continue
 for ring in g['coordinates'] if g['type']=='MultiPolygon' else [g['coordinates']]:
  pts=[(1200+x*6.5,646-y*7.55) for x,y in ring[0]]
  d.polygon(pts,random.choice(['#c9ac7a','#c4a874','#d4b480','#cbb382']),outline='#826840')
for x in range(0,2400,75):d.line((x,0,x,1200),'#705941')
for y in range(0,1200,75):d.line((0,y,2400,y),'#705941')
for x,y,t in [(440,269,'N O R T H   A M E R I C A'),(789,754,'S O U T H   A M E R I C A'),(1340,570,'A F R I C A'),(1270,275,'E U R O P E'),(1820,290,'A  S  I  A'),(2060,869,'A U S T R A L I A')]:text(x,y,t,19,dark)
for a,b in [((400,350),(560,500)),((560,500),(880,830)),((400,350),(300,298)),((530,489),(1200,305)),((1200,305),(1650,509)),((1630,531),(1900,342)),((1390,640),(1170,330)),((1862,334),(2044,312)),((1672,561),(2040,899)),((1455,282),(1960,352))]:
 d.line([a,b],red,6);x,y=a;r=rand(27,97)
 for j in range(2):d.ellipse((x-r+j*6,y-r,x+r,y+r+j*3),outline=red,width=3)
text(50,1078,'TRANSIT  /  03',51,dark,'impact','lm');text(50,1138,'GLOBAL RELAY STATIONS      ·      1 : 36 000 000',18,dark,'courbd','lm')
for w in (16,23,32):d.rectangle((w,w,2400-w,1200-w),outline=dark,width=3)
save('atlas',.32)
start(800,1000,iv)
text(400,80,'STATION    /    THREE',53,dark,'impact');text(400,145,'LOG SHEET     09    •    SHIFT B',25,dark)
for i,t in enumerate(['Filter intake','Pump voltage','Stores audit','CW   /   08:50','North link','Check bearings','Relief  04:30','R. Conrad','','','']):
 y=208+i*64; d.line((38,y,762,y),dark,2);text(60,y+31,str(i+1).zfill(2),22,dark);text(130,y+33,t,35,blue,'segoesc','lm')
 if i<6:text(680,y+32,'OK',30,red,'segoesc')
d.line((615,209,615,847),dark,2);save('note')
start(1024,512,'#142728')
for x in range(0,1024,32):d.line((x,0,x,512),'#28403f')
for y in range(0,512,32):d.line((0,y,1024,y),'#28403f')
for rad in range(32,240,32):d.ellipse((505-rad,256-rad,505+rad,256+rad),outline='#558a86',width=2)
for i in range(20):
 y=i*23+42;text(10,y,'RX %02d  %04d  / %02d'%(i,rand(10000),rand(99)),16,'#82b2ac','cour','lm')
 d.line((800,y,800+rand(186),y),'#588f88',7)
for i in range(34):
 x,y=rand(370,652),rand(129,389);d.ellipse((x-3,y-3,x+4,y+4),fill='#fee6ae')
d.line((505,256,642,88),'#bddbbf',3);text(10,16,'B03   //   FIELD MONITOR       NORTH     328.440                 SYS · ONLINE',21,iv,'courbd','lm');save('monitor',.035)
start(640,390,'#184554')
for y in range(0,390,6):d.line((0,y,640,y),'#143d49')
for x in range(20,635,10):d.line((x,240,x,280 if x%50==0 else 259),'#8cdedb',3)
text(54,52,'RX   AM     CH. 06     SIG +24',32,'#abebed','courbd','lm')
text(316,153,'14.227.5',129,'#9bffff','bahnschrift');text(322,329,'RF    60       NB    OFF     USB',30,'#96d0cd')
save('tuner',.05)
for i,(color,name) in enumerate(zip(['#9e351a','#556045','#af6520','#315963','#743327','#955621'],['TOMATO','GARDEN','PEACHES','SARDINES','KIDNEY','COFFEE'])):
 start(768,320,color)
 for x in (160,570):
  d.rectangle((x-168,9,x+168,307),outline=iv,width=5)
  text(x,49,'VALLEY  •  FOODS',23,iv)
  d.ellipse((x-89,86,x+89,205),fill=iv)
  for j in range(4):
   q=x-55+j*33;d.ellipse((q,126-j*7,q+38,171-j*4),fill=color,outline=dark,width=3);d.line((q+20,123-j*7,q+8,110-j*7),'#566330',7)
  text(x,244,name,60,iv,'impact');text(x,288,'NET WT.  425g      /      LOT 59',13,iv)
 save('can'+str(i),.24)
for key,label,bg,fg,w in [('mark','B-03','#676158','#ebdebf',660),('aid','FIRST  AID','#a3382e',iv,760),('tag','03    /    RESERVE','#514e36',iv,1200),('exit','SERVICE    02','#383c38',iv,960),('dial','AURORA     •     HF  85','#302c29',iv,1390)]:
 start(w,240,bg);text(w//2,120,label,220 if key=='mark' else 145,fg,'impact' if key=='mark' else 'ARIALNB');save(key,.42)
start(1024,128,'#d89d2e')
for i in range(-128,1216,150):d.polygon([(i,0),(i+71,0),(i+186,128),(i+115,128)],'#2a2927')
save('stripe',.51)
start(512,512,'#d5cbb7')
for i in range(60):
 x=math.sin(i*math.pi/30);y=-math.cos(i*math.pi/30)
 d.line((256+239*x,256+239*y,256+220*x,256+220*y),dark,7 if i%5==0 else 2)
 if i%5==0:text(256+184*x,256+184*y,str(i//5 or 12),56,dark,'ARIALNB')
text(256,168,'NORD',21,dark);save('clock')
start(1800,1600,'#803428')
colors=['#d8a05c','#923b21','#403934','#c88545','#5c241e','#a24a2c']
def motif(x,y,r,j):
 for q in range(10,0,-1):
  pts=[]
  for i in range(32):
   a=i*math.pi/16;u=r*q/10*(1 if i%2 else 1.27)
   pts.append((x+u*math.sin(a),y+u*math.cos(a)))
  d.polygon(pts,colors[(j+q)%6],outline='#622822')
for y in range(160,1500,90):
 for x in range(200,1630,90):motif(x,y,39,(x//90+y//90)%5)
for w,c in [(150,'#502721'),(135,'#d59148'),(123,'#422f2a'),(107,'#a95127'),(93,'#53261f'),(84,'#372e29'),(25,'#b55831'),(18,'#65352a')]:d.rectangle((w,w,1800-w,1600-w),outline=c,width=9)
for i in range(60,1750,65):
 for y in [58,1542]:motif(i,y,24,i%4)
for i in range(125,1510,65):
 for x in [58,1742]:motif(x,i,24,i%4)
for j in (-1,0,1):motif(900+j*430,800,182,3)
im=Image.blend(im,Image.new('RGB',im.size,'#8e6b50'),.32)
save('rug',.51)
