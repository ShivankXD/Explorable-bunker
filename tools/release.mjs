import {mkdirSync} from 'node:fs'
mkdirSync('review',{recursive:true})
import {chromium} from 'playwright'
import fs from 'node:fs'
const browser=await chromium.launch({channel:'msedge',headless:true,args:['--enable-gpu','--disable-background-timer-throttling','--disable-renderer-backgrounding','--force-high-performance-gpu']})
const seconds=+process.argv[2]||0,mode=process.argv[3]||'auto',out=process.argv[4]||'release'
const points=[
[0,1.51,10.6,0,-.043],[.6,1.51,7.37,-.03,-.23],[.79,1.51,6.48,0,-.48],
[1.854,1.51,6.493,.801,-.46],[2.071,1.51,6.074,1.14,-.3],[2.59,1.51,5.84,1.293,-.31],[2.99,1.51,4.3,1.79,-.294],
[2.53,1.51,3.561,2.34,-.284],[.914,1.51,3.438,3.14159,-.49],[-.737,1.51,3.631,3.63,-.44],
[-.936,1.51,4.918,4.486,-.48],[-1.194,1.51,6.16,5.373,-.39],[-3.108,1.51,6.763,6.346,-.19],
[-3.152,1.51,5.35,7.17,-.119],[-2.883,1.51,4.1,7.81,-.14],[-2.83,.774,3.48,7.762,-.167],
[-2.535,1.51,2.129,6.54,-.181],[-2.425,1.51,1.51,6.17,.094],[-1.509,1.51,1.899,5.74,-.402],
[0,1.51,1.415,6.283,-.212],[0,1.51,1.348,6.237,1.163],[1.864,1.51,1.55,5.65,.144],
[2.85,1.51,1.355,6.211,-.273],[3.431,1.51,1.609,5.729,-.333],[3.61,1.51,2.453,4.995,-.401],
[3.635,1.51,3.64,4.712,-.68],[3.42,1.51,4.88,4.123,-.243],[2.68,1.51,5.74,3.545,-.231],
[2.086,1.51,5.982,3.6,-.17],[1.91,1.51,6.582,3.537,-.141],[.246,1.51,8.501,3.142,0],[0,1.51,10.6,3.142,-.043],
[0,1.51,10.6,4.713,-.043],[0,1.51,10.6,6.283,-.043],[0,1.51,10.6,7.854,-.043],
[0,1.51,10.6,9.425,-.043],[0,1.51,10.6,10.996,-.043],[0,1.51,10.6,12.566,-.043]]
const errors=[]
try{
const p=await browser.newPage({viewport:seconds?{width:1920,height:1080}:{width:1672,height:941}})
p.on('pageerror',e=>errors.push(e.toString()));p.on('console',m=>{if(['warning','error'].includes(m.type()))errors.push(m.text().slice(0,600))});p.on('response',r=>{if(r.status()>=400)errors.push(r.url())})
await p.goto('http://127.0.0.1:'+(process.env.PORT||5183)+'/?review&mode='+mode)
await p.waitForSelector('body[data-ready]',{timeout:90000})
const device=await p.evaluate(()=>{const g=document.querySelector('canvas').getContext('webgl2');return [navigator.userAgent,g.getParameter(g.getExtension('WEBGL_debug_renderer_info').UNMASKED_RENDERER_WEBGL),window.inspectRoom.info()]})
console.log(device,errors)
if(seconds){
 const summary={device,errors,points,passes:[]}
 for(const duration of seconds>=60?[14,seconds]:[seconds]){
 let result=await p.evaluate(([pts,t])=>window.inspectRoom.bench(pts,t),[points,duration])
 const {samples,...info}=result
 const sorted=samples.slice().sort((a,b)=>a-b),pct=q=>+sorted[Math.floor(q*(samples.length-1))].toFixed(2)
 const stats={duration,...info,frames:samples.length,medianFPS:+(1000/pct(.5)).toFixed(2),meanFPS:+(samples.length*1000/samples.reduce((a,b)=>a+b)).toFixed(2),p95:pct(.95),p99:pct(.99),max:pct(1),hitchesOver50ms:samples.filter(x=>x>50.1).length}
 summary.passes.push(stats)
 console.log(stats)
 fs.writeFileSync('review/'+out+'-'+duration+'-frames.json',JSON.stringify(samples.map(s=>+s.toFixed(2))))
 fs.writeFileSync('review/'+out+'-performance.json',JSON.stringify(summary,null,2))
 }
}else{
 const capture=async(label)=>{await p.waitForTimeout(240);await p.screenshot({path:'review/'+out+'-'+label+'.png'})}
 await capture('spawn')
 if(fs.existsSync('Bunker-reference.png')){await p.evaluate(async src=>{let img=new Image();img.id='comparison';img.src=src;await img.decode();img.style='position:fixed;inset:0;opacity:.5;width:100%;height:100%';document.body.append(img)},'data:image/png;base64,'+fs.readFileSync('Bunker-reference.png','base64'))
 await capture('overlay')
 await p.evaluate(()=>document.querySelector('#comparison').remove())}
 const check=async()=>p.evaluate(()=>window.inspectRoom.location())
 await p.mouse.click(821,521)
 console.log('pointer lock',await p.evaluate(()=>!!document.pointerLockElement))
 const tests={}
 await p.keyboard.down('w');await p.waitForTimeout(2970);await p.keyboard.up('w')
 tests.walk=await check()
 await p.keyboard.press('c');await p.mouse.down({button:'right'});await p.waitForTimeout(565);tests.crouchZoom=await check()
 await p.mouse.up({button:'right'});await p.keyboard.press('r');await p.waitForTimeout(238);tests.reset=await check()
 await p.keyboard.down('ArrowUp');await p.waitForTimeout(1400);await p.keyboard.up('ArrowUp');tests.up=await check()
 await p.keyboard.down('ArrowDown');await p.waitForTimeout(2580);await p.keyboard.up('ArrowDown');tests.down=await check()
 await p.keyboard.press('r')
 console.log(tests)
 for(const [label,pose] of Object.entries({table:[.866,1.338,6.297,-.017,-.409,46],bunks:[-2.16,1.32,5.966,.962,-.076,56],desk:[-2.388,1.365,2.38,-.117,-.124,49],kitchen:[3.1,1.425,4.966,-.992,-.169,58],pantry:[2.751,1.331,2.122,-.269,-.064,53],reverse:[.26,1.548,5.983,Math.PI,.021,48],door:[-.767,1.545,2.16,-.363,-.023,64]})){
 await p.evaluate(a=>window.inspectRoom.pose(a),pose);await capture(label)
 }
 fs.writeFileSync('review/'+out+'-tests.json',JSON.stringify({device,tests,errors},null,2))
 console.log(errors)
}
}finally{await browser.close()}



