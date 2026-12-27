import * as T from "three"
window.rover=el=>{
 el.innerHTML='<canvas aria-label="可以拖动视角的小车过门实验"></canvas>'+slider('起点偏移',0,-22,22)+slider('航向偏差',4,-8,8,.5)+'<div class="playback"><button>▶ 试跑</button><button>复位</button><span class="verdict" aria-live="polite"></span></div><div class="caption">圆圈是车身在入口处的投影。门宽 60 cm，车身半径 12 cm，起点距门 1.5 m。</div>'
 const canvas=el.querySelector('canvas'),inputs=el.querySelectorAll('input'),[start,reset]=el.querySelectorAll('button'),out=el.querySelector('.verdict')
 let r
 try{r=new T.WebGLRenderer({canvas,antialias:true,alpha:true})}catch{el.innerHTML='<p>当前设备未启用 WebGL，可使用下方的俯视图继续实验。</p>';return}
 const scene=new T.Scene(),cam=new T.OrthographicCamera(-140,140,77,-77,1,900)
 r.setPixelRatio(Math.min(window.devicePixelRatio,2));r.shadowMap.enabled=true
 scene.add(new T.HemisphereLight(0xffffff,0xe4e5f6,1.82))
 const sun=new T.DirectionalLight(0xfff7e8,2.14)
 sun.position.set(-90,190,100);sun.castShadow=true;Object.assign(sun.shadow.camera,{left:-160,right:160,top:140,bottom:-140,near:5,far:500})
 sun.shadow.mapSize.set(1024,1024);sun.shadow.normalBias=.14;scene.add(sun)
 const car=new T.Group(),wheel=[],mats=new Map(),navy=0x193554,blue=0x295cda,rust=0xe45c2f
 scene.add(car)
 function mesh(g,parent,x,y,z,color){
  if(!mats.has(color))mats.set(color,new T.MeshStandardMaterial({color,roughness:.67}))
  const m=new T.Mesh(g,mats.get(color));m.position.set(x,y,z);m.receiveShadow=true;m.castShadow=parent===car||y>2
  parent.add(m);return m
 }
 function box(p,x,y,z,a,b,c,color){return mesh(new T.BoxGeometry(a,b,c),p,x,y,z,color)}
 function cyl(p,x,y,z,r,h,c){return mesh(new T.CylinderGeometry(r,r,h,40),p,x,y,z,c)}
 const floor=new T.Mesh(new T.PlaneGeometry(400,300),new T.ShadowMaterial({opacity:.15}))
 floor.rotation.x=-Math.PI/2;floor.receiveShadow=true;scene.add(floor)
 const guide=new T.MeshBasicMaterial({color:0xcfd4d7})
 for(let i=-10;i<=10;i++){
  const line=new T.Mesh(new T.BoxGeometry(.24,.04,i%5===0?84:68),guide)
  line.position.set(i*10,.04,0);scene.add(line)
 }
 for(const z of [-30,0,30]){
  const line=new T.Mesh(new T.BoxGeometry(200,.04,.29),guide)
  line.position.set(0,.04,z);scene.add(line)
 }
 const outline=new T.Mesh(new T.RingGeometry(11.5,12,72),new T.MeshBasicMaterial({color:blue,side:T.DoubleSide}))
 outline.rotation.x=-Math.PI/2;outline.position.set(75,.32,0);scene.add(outline)
 const clearance=box(scene,75,.31,0,1,.09,1,0x35996b)
 for(const side of [-1,1]){
  cyl(scene,75,16,side*32,2,32,navy)
  for(let k=0;k<3;k++)cyl(scene,75,5+10*k,side*32,2.07,5,0xffcf44)
  box(scene,75,0,side*60,.8,.14,56,navy)
  box(scene,75,32,side*39,1,9,15,blue)
  for(let j=0;j<4;j++)box(scene,75,31,side*(33+j*3),1.12,8,1.3,0xfdfaf0)
  for(const x of [-6,6]){
   const w=cyl(car,x,3.5,side*7.6,3.45,3.5,0x253448)
   w.rotation.x=Math.PI/2;wheel.push(w)
   cyl(car,x,3.5,side*9.4,2.25,.4,0xcfd9dc).rotation.x=Math.PI/2
   cyl(car,x,3.5,side*9.67,1.1,.3,rust).rotation.x=Math.PI/2
  }
 }
 
 cyl(car,0,4,0,11.96,1.4,navy);cyl(car,0,5.15,0,11.6,1.2,0xed783c)
 box(car,0,7,0,15,3.8,11,0xffa742)
 box(car,-2,10,0,9,3.5,10,0x30658a)
 box(car,-2,12,0,10,1,11,0xfefefe)
 cyl(car,-2,13.5,0,2.9,2.3,navy);cyl(car,-2,15,0,2.35,.8,0x68cddb)
 for(const s of [-1,1])box(car,7.6,7,s*3,1,1.9,2.3,0xffffff)
 const trail=new T.Group();scene.add(trail)
 for(let j=0;j<19;j++)box(trail,4+j*8,.13,0,4.4,.18,.88,blue)
 const point=cyl(scene,75,.23,0,2.2,.4,rust)
 const offset=box(scene,-75,.18,0,1.1,.19,1,rust)
 let az=-.14,tilt=.84,dist=0,ang=0,shift=0,gap=0,end=150,raf,drag
 function draw(){
  cam.position.set(Math.sin(az)*250*Math.cos(tilt),250*Math.sin(tilt),Math.cos(az)*250*Math.cos(tilt))
  cam.lookAt(0,3,0)
  car.position.set(-75+dist,0,shift+dist*Math.tan(ang));car.rotation.y=-ang
  r.render(scene,cam)
 }
 function size(){
  const w=canvas.clientWidth,h=canvas.clientHeight
  if(!w||!h)return
  const half=Math.max(112,Math.min(119,67*w/h))
  Object.assign(cam,{left:-half,right:half,top:half*h/w,bottom:-half*h/w})
  cam.updateProjectionMatrix();r.setSize(w,h,false);draw()
 }
 function sync(){
  cancelAnimationFrame(raf);dist=0;start.textContent='▶ 试跑'
  shift=Number(inputs[0].value);ang=Number(inputs[1].value)*Math.PI/180
  inputs.forEach((e,i)=>e.nextElementSibling.value=e.value+(i?'°':' cm'))
  trail.position.set(-75,0,shift);trail.rotation.y=-ang;trail.scale.x=1/Math.cos(ang)
  point.position.z=shift+150*Math.tan(ang);offset.position.z=shift/2;offset.scale.z=Math.abs(shift)
  gap=18-Math.abs(point.position.z)
  outline.position.z=point.position.z;outline.material.color.set(gap<0?rust:blue)
  const side=point.position.z>=0?1:-1
  clearance.scale.z=Math.abs(gap);clearance.position.z=side*(30-gap/2)
  clearance.material.color.set(gap<0?rust:0x35996b)
  out.textContent=(gap<0?'超出 ':'余量 ')+Math.abs(gap).toFixed(1)+' cm'
  out.style.color=gap<0?'#c54c2a':'#2351b4'
  draw()
 }
 inputs.forEach(e=>e.oninput=sync)
 start.onclick=()=>{
  sync();const before=performance.now();start.textContent='↺ 重跑'
  function run(t){
   const f=Math.min(1,(t-before)/2400)
   dist=150*(.5-.5*Math.cos(f*Math.PI))
   draw()
   if(f<1)raf=requestAnimationFrame(run)
   else out.textContent=gap<0?'越界 '+(-gap).toFixed(1)+' cm':'通过，余量 ' + gap.toFixed(1)+' cm'
  }
  raf=requestAnimationFrame(run)
 }
 reset.onclick=()=>{inputs[0].value=0;inputs[1].value=4;az=-.14;tilt=.84;sync()}
 canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag=[e.clientX,e.clientY,az,tilt]}
 canvas.onpointermove=e=>{
  if(!drag)return
  az=drag[2]-(e.clientX-drag[0])*.01;tilt=Math.max(.26,Math.min(1.54,drag[3]+(e.clientY-drag[1])*.009));draw()
 }
 canvas.onlostpointercapture=()=>drag=null
 const io=new IntersectionObserver(([entry])=>{if(!entry.isIntersecting)cancelAnimationFrame(raf)})
 io.observe(canvas)
 const ro=new ResizeObserver(size);ro.observe(canvas);size();sync()
 window.stopRover=()=>{cancelAnimationFrame(raf);ro.disconnect();io.disconnect();scene.traverse(o=>o.geometry?.dispose());mats.forEach(m=>m.dispose());r.dispose();r.forceContextLoss();window.stopRover=null}
}

