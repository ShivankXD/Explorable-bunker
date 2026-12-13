import fs from 'node:fs'
const {solid}=JSON.parse(fs.readFileSync('public/room.json'))
const code=fs.readFileSync('tools/release.mjs','utf8')
const points=JSON.parse(code.split('const points=')[1].split('const errors')[0].replace(/(^|[^0-9])\./g,'$10.'))
let collisions=0
for(let i=0;i<points.length-1;i++){
 const hits=new Set()
 for(let k=0;k<100;k++){
 const [x,y,z]=points[i].map((a,j)=>a+(points[i+1][j]-a)*k/100)
 solid.forEach(([X,Y,Z,w,h,d,a],id)=>{
 const c=Math.cos(a),s=Math.sin(a)
 if(Math.hypot(Math.max(0,Math.abs((x-X)*c-(z-Z)*s)-w/2),Math.max(0,Math.abs((x-X)*s+(z-Z)*c)-d/2))<.21)hits.add(id)
 })
 }
 if(hits.size){console.log(i,points[i],[...hits].map(j=>solid[j]));collisions++}
}
console.log('Segments with collision',collisions)
process.exitCode=collisions?1:0
