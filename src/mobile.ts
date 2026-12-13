import * as T from 'three'
export const mobile=navigator.maxTouchPoints>0||matchMedia('(pointer:coarse)').matches||location.search.includes('phone')
export const stick={x:0,z:0}
if(mobile)document.documentElement.classList.add('phone')
export function touch(cam:T.PerspectiveCamera,canvas:HTMLCanvasElement,reset:()=>void,mute:()=>boolean,toggle:()=>void,zoom:(on:boolean)=>void){
 const panel=document.createElement('div')
 panel.id='controls'
 panel.innerHTML='<div id="pad"><i></i></div><span>Left thumb to walk · Swipe to look</span><section><button>Reset</button><button>Mute</button><button>Crouch</button><button>Zoom</button></section>'
 document.body.append(panel)
 const pad=panel.querySelector('#pad') as HTMLElement, knob=panel.querySelector('i')!
 const [home,audio,low,lens]=Array.from(panel.querySelectorAll('button'))
 let move=-1,look=-1,x=0,y=0
 function stop(){move=look=-1;stick.x=stick.z=0;knob.style.transform='';pad.removeAttribute('style')}
 function release(e:PointerEvent){
 if(e.pointerId===look)look=-1
 if(e.pointerId===move){move=-1;stick.x=stick.z=0;knob.style.transform='';pad.removeAttribute('style')}
 }
 function walk(e:PointerEvent){
 const b=pad.getBoundingClientRect(),a=e.clientX-b.x-b.width/2,d=e.clientY-b.y-b.height/2
 const k=Math.max(b.width*.33,Math.hypot(a,d))
 stick.x=a/k;stick.z=d/k
 knob.style.transform='translate('+stick.x*32+'px,'+stick.z*32+'px)'
 }
 canvas.onpointerdown=e=>{
 e.preventDefault(); canvas.setPointerCapture(e.pointerId)
 panel.querySelector('span')!.hidden=true
 if(e.clientX<innerWidth*.42&&move<0){
 move=e.pointerId
 pad.style.left=Math.max(56, e.clientX-0)+'px'
 pad.style.top=Math.min(innerHeight-54,Math.max(54,e.clientY))+'px'
 pad.style.transform='translate(-50%,-50%)'
 walk(e)
 }else if(look<0){look=e.pointerId;x=e.clientX;y=e.clientY}
 }
 canvas.onpointermove=e=>{
 if(e.pointerId===move)walk(e)
 if(e.pointerId!==look)return
 const s=1.76/Math.max(260,innerHeight)*cam.fov/39.24
 cam.rotation.y-=(e.clientX-x)*s
 cam.rotation.x=T.MathUtils.clamp(cam.rotation.x-(e.clientY-y)*s,-1.56,1.56)
 x=e.clientX;y=e.clientY
 }
 canvas.onpointerup=canvas.onpointercancel=canvas.onlostpointercapture=release
 window.addEventListener('resize',stop);window.addEventListener('blur',stop)
 document.addEventListener('visibilitychange',stop)
 home.onclick=()=>{stop();reset();low.className=lens.className=''}
 audio.onclick=()=>{try{audio.textContent=mute()?'Sound':'Mute'}catch{audio.hidden=true}}
 low.onclick=()=>{toggle();low.classList.toggle('active')}
 lens.onclick=()=>zoom(lens.classList.toggle('active'))
}
