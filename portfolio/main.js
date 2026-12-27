import {exhibits,stops} from './stations.js'
import {makeCar} from './rover.js'
import * as T from 'three'
import {RoundedBoxGeometry} from 'three/examples/jsm/geometries/RoundedBoxGeometry.js'
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js'
import {chassis,step,simulate} from './drive.mjs'
const $=s=>document.querySelector(s),canvas=$('canvas')
function setup(){
const r=new T.WebGLRenderer({canvas,antialias:true,powerPreference:'high-performance'})
r.setPixelRatio(Math.min(1.6,devicePixelRatio));r.shadowMap.enabled=true;r.shadowMap.type=T.PCFShadowMap
const scene=new T.Scene(),camera=new T.PerspectiveCamera(25,1,.1,200),lamp=0xffca71,ink=0x17292c,red=0xd4402a,cream=0xfff4d8
scene.background=new T.Color(0xa9d8db);scene.fog=new T.FogExp2(0x8eafac,.018)
const ambient=new T.HemisphereLight(0xcbebff,0xc4b592,1.38),sun=new T.DirectionalLight(0xffb583,2.7)
scene.add(ambient,sun,sun.target);sun.castShadow=true
Object.assign(sun.shadow.camera,{left:-15,right:15,top:15,bottom:-15,near:.5,far:92})
sun.shadow.mapSize.set(2048,2048);sun.shadow.bias=-.00025;sun.shadow.normalBias=.018
const world={w:26,h:25,road:(x,z)=>(Math.abs(x-1.5)<1.3&&z<0)||(Math.abs(x)<1.9&&z>=0)||Math.abs(z)<2.48||Math.abs(Math.hypot(x,z)-17)<1.8}
let seed=23
const random=()=>((seed=seed*16807%2147483647)/2147483647)
const staticGroup=new T.Group(),materials=new Map(),unit=new T.BoxGeometry(),ball=new T.IcosahedronGeometry(1,0)
const group=(p,x=0,y=0,z=0)=>{const o=new T.Group();o.position.set(x,y,z);p.add(o);return o}
let base=staticGroup
function mat(c){
 if(typeof c!=='number')return c
 if(!materials.has(c))materials.set(c,new T.MeshStandardMaterial({color:c,flatShading:true,roughness:.88}))
 return materials.get(c)
}
function mesh(g,c,x,y,z){
 const m=new T.Mesh(g,mat(c));m.position.set(x,y,z);m.receiveShadow=true;m.castShadow=true;base.add(m);return m
}
function box(x,y,z,w,h,d,c,s=0){
 const m=mesh(s?new RoundedBoxGeometry(w,h,d,2,s):unit,c,x,y,z)
 if(!s)m.scale.set(w,h,d);return m
}
function cylinder(x,y,z,r,h,c,top=r,n=10){return mesh(new T.CylinderGeometry(top,r,h,n),c,x,y,z)}
function orb(x,y,z,w,h,d,c){const o=mesh(ball,c,x,y,z);o.scale.set(w,h,d);return o}
function rod(a,b,r,c){
 const v=new T.Vector3(...a),u=new T.Vector3(...b),pos=v.clone().lerp(u,.5)
 const o=cylinder(...pos.toArray(),r,v.distanceTo(u),c,r,7)
 o.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),u.sub(v).normalize());return o
}
function texture(fn){
 const c=document.createElement('canvas');c.width=c.height=128;const g=c.getContext('2d')
 fn(g);return new T.CanvasTexture(c)
}
function fade(power){
 return texture(g=>{const radial=g.createRadialGradient(64,64,0,64,64,64)
 for(let j=0;j<=20;j++)radial.addColorStop(j/20,'rgba(255,255,255,'+(1-j/20)**power+')')
 g.fillStyle=radial;g.fillRect(0,0,128,128)})
}
const soft=fade(1.5),star=fade(3.2),plane=new T.PlaneGeometry(1,1)
const lightMat=new T.MeshStandardMaterial({color:lamp,emissive:0xff922e,emissiveIntensity:3})
const glowMat=new T.SpriteMaterial({map:star,color:0xffac4c,opacity:1,transparent:true,depthWrite:false,blending:T.AdditiveBlending})
const aoMat=new T.MeshBasicMaterial({color:0x072620,map:soft,transparent:true,opacity:.8,depthWrite:false})
const pool=new T.MeshBasicMaterial({color:0xffab4e,map:soft,transparent:true,opacity:.7,depthWrite:false,blending:T.AdditiveBlending})
function glow(p,x,y,z,s,m=glowMat){const a=new T.Sprite(m);p.add(a);a.scale.setScalar(s);a.position.set(x,y,z);return a}
function stain(p,x,z,w,d,m=aoMat,h=.022){const o=new T.Mesh(plane,m);p.add(o);o.position.set(x,h,z);o.rotation.x=-Math.PI/2;o.scale.set(w,d,1);return o}
function batch(src,dest){
 const map=new Map()
 for(const m of src.children){
  m.updateMatrix()
  const g=m.geometry.index?m.geometry.toNonIndexed():m.geometry.clone()
  g.deleteAttribute('uv');g.applyMatrix4(m.matrix)
  if(!map.has(m.material))map.set(m.material,[])
  map.get(m.material).push(g)
 }
 for(const [material,arr] of map){
  const geo=mergeGeometries(arr),o=new T.Mesh(geo,material)
  o.castShadow=o.receiveShadow=true;dest.add(o)
 }
 src.clear()
}
const grass=[0x77a65f,0x4e936b,0x659456,0xa7ba58],wood=0x744333
function tuft(x,z,s){
 const prev=base.children.length
 const c=grass[Math.floor(random()*4)]
 for(let n=0;n<4;n++){
  const stem=cylinder(x+(random()-.5)*s,.17*s,z+(random()-.5)*s,.057*s,(.24+random()*.42)*s,c,.003,3)
  stem.rotation.z=(random()-.5)*.98;stem.rotation.x=(random()-.5)*.9
 }
 if(random()>.82)orb(x,.42*s,z,.088*s,.06*s,.09*s,random()>.5?cream:0xf59848)
 if(Math.abs(z)<3.25||stops.some(([,,,,a,b,r])=>{const u=x-a,v=z-b;return Math.abs(u*Math.cos(r)-v*Math.sin(r))<2.5&&Math.abs(v*Math.cos(r)+u*Math.sin(r))<1.68}))base.children.splice(prev)
}
function tree(x,z,s,shade){
 stain(scene,x,z,4*s,3.2*s)
 cylinder(x,1.25*s,z,.22*s,2.5*s,wood,.12*s,9)
 const palette=shade?[0x12635d,0x27836e,0x54985a,0x95bf69]:[0x24685c,0x598935,0x9bb939,0xe7be3d]
 for(let j=0;j<7;j++){
  const a=j*2.4,dist=(1-j/9)*.95*s,xx=x+Math.sin(a)*dist,zz=z+Math.cos(a)*dist,yy=(2.15+j*.23)*s
  rod([x,s*(1+j*.16),z],[xx,yy,zz],.082*s,wood)
  orb(xx,yy,zz,s*.88,s*.84,s*.91,palette[Math.floor(j*.52)])
  for(let k=0;k<21;k++){
   const u=random()*Math.PI*2,t=random()*2-1,f=Math.sqrt(1-t*t)*s
   const leaf=orb(xx+Math.sin(u)*f*.86,yy+t*s*.84,zz+Math.cos(u)*f*.86,.23*s,.22*s,.28*s,palette[Math.min(3,Math.max(0,Math.floor(j*.45+t*.7+.5)))])
   leaf.rotation.y=u
  }
 }
 for(let i=0;i<9;i++)tuft(x+random()*1.6-.8,z+random()*1.6-.8,.85)
}
const lanterns=[]
function light(x,z,h=2){
 stain(scene,x,z,1.7,1.7)
 cylinder(x,.15,z,.26,.3,ink,.19,8);cylinder(x,h/2,z,.107,h,ink,.07,8)
 cylinder(x,h,z,.33,.15,ink,.3,8);cylinder(x,h+.35,z,.23,.62,lightMat,.25,8)
 for(const u of [-1,1])for(const v of [-1,1])box(x+.18*u,h+.34,z+.18*v,.034,.62,.034,ink)
 cylinder(x,h+.8,z,.39,.29,ink,.09,8);orb(x,h+1,z,.084,.12,.084,lamp)
 lanterns.push(new T.Vector3(x,h+.3,z));glow(scene,x,h+.33,z,4.1);stain(scene,x,z,6.8,6.8,pool,.034)
}
function fence(x,z,n,dx=1,dz=0){
 for(let j=0;j<=n;j++){
  const a=x+dx*j*1.35,b=z+dz*j*1.35
  box(a,.53,b,.15,1.12,.15,wood)
  box(a,1.07,b,.18,.07,.18,0xf9b867)
  if(j)for(const y of [.34,.83])box(a-dx*.675,y,b-dz*.675,dx?1.33:.09,.13,dz?1.33:.09,0xa36442)
 }
 
}
function bench(x,z){
 for(let j=0;j<4;j++)box(x,.5,z+(j-1.5)*.16,1.92,.084,.145,0xc97436)
 for(const d of [-1,1]){
  box(x+.73*d,.58,z-.29,.09,1.13,.1,ink);box(x+.73*d,.245,z+.23,.09,.46,.1,ink)
 }
 for(const y of [.78,1.02])box(x,y,z-.3,1.92,.18,.075,0xb66c45)
 stain(scene,x,z,3.35,1.75)
}
box(0,-.61,0,53.7,1.1,51.7,0x699b65,.32)
const stone=[0xc3bca5,0xc7c3ac,0xc1b9a6,0xb8b7a7,0xc3c4b6,0xb9b8aa]
for(let j=-36;j<=36;j++)for(let i=-30;i<=30;i++){
 const x=(i+(j%2)*.5)*.88,z=j*.7
 if(Math.abs(x)>25.65)continue
 if(world.road(x,z)){
  box(x,-.043,z,.868,.086,.686,Math.abs(z)<2.48?0x535f60:stone[Math.floor(random()*stone.length)])
  if(Math.abs(z)>2.48&&random()<.1)box(x,.009,z,.11,.01,.07,random()>.5?0xed9a34:0x8e4a38).rotation.y=6*random()
 }else if(random()>.45){
  const h=random()
  for(let t=0;t<3;t++)tuft(x+random()-.5,z+random()-.5,.46+h*.72)
 }
}
for(let j=0;j<105;j++){
 const x=random()*49-24.5,z=random()*48-24
 if(Math.abs(z)<8||Math.abs(x)<5||world.road(x,z)||Math.hypot(x,z)<7||stops.some(([,,u,v,a,b])=>Math.hypot(x-a,z-b)<4||Math.hypot(x-u,z-v)<4))continue
 if(random()<.51)tree(x,z,.62+random()*.87,random()<.47)
 else orb(x,.32,z,.82,.76,.85,0x568446)
}
box(0,-.056,0,51.9,.092,4.9,0x535f60)
for(let x=-23;x<=22;x+=5)if(Math.abs(x-1.5)>2.5)tree(x,-9.4,.74+random()*.38,true)
for(let x=-19.5;x<24;x+=7)if(Math.abs(x-1.5)>1)light(x,-2.98,1.45)
for(const z of [-18,-10,10,18])light(-2.3,z,1.64)
bench(-23,-3.11)
for(const x of [-21,-12,-6,6,12,20]){
 if(!world.road(x,6))tree(x,6.8,.63,true)
}
for(const x of [-13,-6,5,11])fence(x,3.64,2)

const exhibitsHere=exhibits({batch,T,scene,world,group,box,cylinder,orb,rod,glow,stain,use:p=>base=p,ink,cream,lightMat})
base=staticGroup
// One through lane, with small offshoots to the original loop.
for(const side of [-1,1]){
 for(let j=-25;j<=25;j++)if(Math.abs(j)>3&&Math.abs(Math.abs(j)-17)>2)
   box(j,.013,side*2.32,1,.018,.061,cream)
 for(const [,,x] of stops)box(x,.016,side*2.19,4.5,.016,.095,0xf5b83f)
}
for(let j=-25;j<=25;j+=2)if(Math.abs(j)>2&&Math.abs(j+21)>1)box(j,.012,0,1,.016,.062,cream)
for(const x of [-21,-12.5,-5.5,1.5,8.5,15.5])for(const d of [-1,1])for(let j=0;j<2;j++)
 box(x+j*.4,.021,d*.215,.12,.018,.517,0xffcd51).rotation.y=-d*.55
for(let j=0;j<11;j++)box(22,.02,(j-5)*.401,.56,.018,.18,cream)

for(let j=0;j<32;j++){
 const t=2*Math.PI*j/32
 box(Math.cos(t)*17,.015,Math.sin(t)*17,.12,.018,1.3,cream).rotation.y=-t
}
const water=new T.MeshStandardMaterial({color:0x278e96,roughness:.32})
box(0,-1.24,0,190,.1,190,water)
// Shoreline, arrival plaza and field plots
for(let z=-24;z<=24;z+=2){
 for(const d of [-1,1]){
  const x=d*26.35
  box(x,.037,z,.74,.18,1.965,0xe3d9ba,.035)
  if(Math.abs(z)>2){
   box(x,.43,z,.14,.83,.14,ink)
   box(x,.864,z,.18,.08,.18,cream)
   if(z!==-4&&z<24)for(const y of [.41,.74])box(x,y,z+1,.06,.055,2,ink)
  }
  const r=.46+random()*.66
  orb(x+d*(.6+random()*.7),-1.09,z+r,r,.55*r,1.5*r,0x537d77)
 }
}
const waveGroup=group(scene)
for(let j=0;j<260;j++){
 const w=new T.Mesh(unit,mat(j%3?0x5baea9:0xb4e2c9))
 w.position.set((j%2?1:-1)*(27+random()*17),-1.169,random()*55-27)
 w.scale.set(.28+random()*1.36,.018,.044+random()*.075)
 waveGroup.add(w)
}
const ripples=group(scene)
batch(waveGroup,ripples)
tree(-24.98,-5.68,1.24,true)
tree(-21.7,-6.3,.96,false)
light(-24.93,-2.95,1.45)
for(const [x,z] of [[-20.99,-3.27],[-24.4,3.2],[-14.2,-3.0],[-8,3.28],[8,3.28],[19.7,3.24]]){
 box(x,.2,z,1.85,.42,.68,0xac6947,.05)
 box(x,.43,z,1.91,.08,.74,0xdf9d65,.03)
 box(x,.47,z,1.79,.035,.63,0x714336)
 for(let j=0;j<16;j++){
  const u=x+random()*1.61-.8,v=z+random()*.46-.23,y=.65+random()*.25
  rod([u,.45,v],[u,y,v],.016,0x396237)
  orb(u,.61,v,.125,.18,.14,j%2?0x8fb642:0x438655)
  const c=[0xfff6cd,0xffb124,0xff693c][j%3]
  for(let k=0;k<5;k++)orb(u+.078*Math.cos(k*1.257),y,v+.078*Math.sin(k*1.257),.066,.05,.066,c)
  orb(u,y+.04,v,.051,.04,.051,0xffac12)
 }
}
for(const x of [-25.4,23.1])for(let n=0;n<3;n++){
 const z=2.86+n*.48
 box(x,.052,z,.38,.1,.38,ink,.02)
 cylinder(x,.32,z,.17,.5,0xf56a24,.046)
 cylinder(x,.33,z,.12,.095,cream,.098)
}
for(let j=0;j<12;j++){
 const x=-25+j*.5,y=3.45-.5*Math.sin(j/11*Math.PI)
 if(j)rod([x-.5,3.45-.5*Math.sin((j-1)/11*Math.PI),-4.1],[x,y,-4.1],.014,ink)
 orb(x,y-.09,-4.1,.066,.1,.066,lightMat);glow(scene,x,y-.09,-4.1,.58)
}
for(const x of [-25,-19.5])cylinder(x,1.73,-4.1,.047,3.5,ink)

batch(staticGroup,scene)


const beforeCar=scene.children.length
const pose=makeCar({group,scene,box,cylinder,orb,rod,glow,stain,use:p=>base=p,mat,lightMat,ink,cream})
const carParts=scene.children.slice(beforeCar)
const lights=Array.from({length:3},()=>{const l=new T.PointLight(0xffb05a,10,6.5,1.85);scene.add(l);return l})
const particles=new T.BufferGeometry(),dust=new Float32Array(210*3)
for(let i=0;i<dust.length;i+=3){dust[i]=random()*43-21;dust[i+1]=random()*3+.25;dust[i+2]=random()*43-21}
particles.setAttribute('position',new T.BufferAttribute(dust,3))
const fireflies=new T.Points(particles,new T.PointsMaterial({map:star,color:0xffbc61,size:.21,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));scene.add(fireflies)
// Dither only foreground vegetation that overlaps the rover.
const eyeFocus={value:new T.Vector3()}
for(const c of [0x12635d,0x27836e,0x54985a,0x95bf69,0x24685c,0x598935,0x9bb939,0xe7be3d,0x744333,0x568446]){
 const m=mat(c)
 m.onBeforeCompile=shader=>{
  shader.uniforms.carEye=eyeFocus
  shader.fragmentShader='uniform vec3 carEye;\n'+shader.fragmentShader.replace('#include <clipping_planes_fragment>',`
  #include <clipping_planes_fragment>
  vec3 pt=-vViewPosition;
  vec2 delta=pt.xy-carEye.xy*(pt.z/carEye.z);
  float windowDist=length(delta*vec2(.77,1.));
  float pixel=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.005837))));
  if(pt.z>carEye.z+.3 && windowDist<1.9 && pixel>.09+.91*smoothstep(.95,1.9,windowDist))discard;
  `)
 }
}
function spawn(){return Object.assign(chassis(),{x:-23})}
let state=spawn(),time=0,last=0,remaining=0,active=false,enter=0,level=.06,dark=.06,dist=22,zoom=22,near=null
const reduced=matchMedia('(prefers-reduced-motion:reduce)').matches
const held=new Set(),forward=new T.Vector3(),look=new T.Vector3(-23,.86,0),target=new T.Vector3(),offset=new T.Vector3(),focus=new T.Vector3()
const keys={w:'up',s:'down',a:'left',d:'right',arrowup:'up',arrowdown:'down',arrowleft:'left',arrowright:'right',' ':'brake',shift:'boost'}
const info=$('dialog'),hud=$('#hud')
function start(){
 if(active)return
 active=true;document.body.classList.add('driving');document.body.append($('#directory'));$('#begin').hidden=true;hud.hidden=false
}
function restart(){examine(false);menu.forEach(el=>el.classList.remove('here'));near=null;extra=null;state=spawn();held.clear();remaining=0;look.set(-23,.86,0);zoom=22}
function toggle(){level=level>.8?.05:level<.2?.58:1;$('#sun').textContent=level>.8?'☼':level<.2?'◒':'☾'}
function dialog(title,caption){held.clear();info.querySelector('h2').textContent=title;info.querySelector('p').textContent=caption;info.showModal()}
let paused=false,highlight=0
const pin=$('#pin'),map=$('#locator')
const chart=(x,z)=>[105+x*3.78,57+z*2.05]
map.innerHTML='<svg viewBox="0 0 210 114"><g fill="none" stroke="#95cfc677" stroke-width="4"><ellipse cx="105" cy="57" rx="64" ry="35"/><path d="M111 12V57H105V102M7 57H203" /></g>'+window.trails.map(t=>{
 const [u,v]=chart(t.x,t.z)
 return '<a href="#trail-'+t.id+'" aria-label="'+t.title+'"><title>'+t.title+'</title><circle cx="'+u+'" cy="'+v+'" r="10" fill="#a3e8d9"/><text x="'+u+'" y="'+(v+4)+'">'+t.id+'</text></a>'
}).join('')+stops.map(([id,title,x],i)=>{
 const u=chart(x,0)[0]
 return '<a href="#'+id+'" aria-label="'+title+'"><title>'+title+'</title><circle cx="'+u+'" cy="57" r="11" fill="#ffe1ad"/><text x="'+u+'" y="61">'+(i+1)+'</text></a>'
}).join('')+'<path id="marker" d="M0 -9 L6 7 0 4 -6 7Z" fill="#58ffdf" stroke="#0a292d" stroke-width="1.4" pointer-events="none"/></svg>'
const marker=$('#marker'),projection=new T.Vector3()
const menu=[...document.querySelectorAll('#directory a[data-project]')]
let extra=null

window.addEventListener('readmode',ev=>{
 paused=ev.detail;held.clear()
 if(paused){examine(false);state.vel=0;state.side=0;state.omega=0}
})
window.arriveAt=i=>{
 const [,,x,z,a,b]=stops[i]
 start();restart();state.x=x;state.z=z
 state.yaw=-Math.PI/2
 look.set(x,.42,z);enter=1
}
window.goTrail=id=>{
 const t=window.trails.find(t=>t.id===id)
 start();restart();state.x=t.x;state.z=t.z
 state.yaw=Math.atan2(-t.z,t.x);look.set(t.x,.42,t.z);enter=1
}
function interact(){
 if(near)location.hash=near[0]
 else if(extra)location.hash='trail-'+extra.id
 else if(state.x>22)restart()
}
let inspect=false,spin=0,dragX=null
canvas.onpointerdown=e=>{if(inspect){dragX=e.clientX;canvas.setPointerCapture(e.pointerId)}}
canvas.onpointermove=e=>{if(inspect&&dragX!==null){spin=T.MathUtils.clamp(spin+(dragX-e.clientX)*.007,-1.12,1.12);dragX=e.clientX}}
canvas.onlostpointercapture=()=>dragX=null
function examine(on){
 spin=0;dragX=null;inspect=!!(on&&near)
 document.body.classList.toggle('inspect',inspect)
 if(inspect){held.clear();state.vel=state.side=state.omega=0}
 for(const part of carParts)part.visible=!inspect
}
function stepStop(dir){
 const i=(stops.indexOf(near)+dir+stops.length)%stops.length
 window.arriveAt(i);near=stops[i];examine(true)
}
$('#previous').onclick=()=>stepStop(-1)
$('#following').onclick=()=>stepStop(1)
$('#home').onclick=()=>{
 restart();active=false;enter=0;hud.hidden=true;$('#begin').hidden=false
 document.body.classList.remove('driving')
 $('#dock').append($('#directory'));$('#directory').open=!matchMedia('(max-width:980px),(max-height:625px)').matches
}
pin.onclick=()=>examine(!inspect)
function signage(s,mix){const narrow=camera.aspect<1;
 const [x,y]=chart(s.x,s.z)
 marker.setAttribute('transform','translate('+x+' '+(Math.abs(s.z)<2.6?y+15:y)+') rotate('+(-s.yaw*180/Math.PI)+')')
 const next=stops.find(([,,x,z,a,b])=>Math.abs(x-s.x)<=3.48&&s.z>=-7.1&&s.z<=2.55)
 if(near!==next||inspect)menu.forEach((el,i)=>el.classList.toggle('here',next===stops[i]))
 near=next
 extra=window.trails.find(t=>Math.hypot(s.x-t.x,s.z-t.z)<4.8)
 if(!near&&mix>.8&&(extra||s.x>22&&Math.abs(s.z)<3)){
  pin.hidden=true;$('#hint').hidden=false
  $('#hint').textContent=extra?'支线 '+extra.id+'　·　'+extra.title+' ↗':'主路终点　·　返回起点 ↺'
  return
 }

 const visible=near&&mix>.8
 $('#hint').hidden=!visible;pin.hidden=!visible
 if(visible){
  const n=stops.indexOf(near)
  const hint='0'+(n+1)+' / 06　'+near[1]+'　·　查看项目 ↗'
  if($('#hint').textContent!==hint){$('#hint').textContent=hint;pin.textContent='0'+(n+1)+'　'+near[1]}
  pin.textContent=inspect?'← 返回驾驶':'0'+(n+1)+'　'+near[1]+'　近看 ⤢'
  if(inspect){pin.style.left='50%';pin.style.top='17%';return}
  projection.copy(exhibitsHere.pos[n]);projection.y+=.56;projection.project(camera)
  projection.x=T.MathUtils.clamp(projection.x,narrow?-.49:-.78,narrow?.49:.78);projection.y=T.MathUtils.clamp(projection.y,-.25,.68)
  pin.style.left=(projection.x+1)*50+'%';pin.style.top=(1-projection.y)*50+'%'
 }
}

$('#begin button').onclick=start;$('#begin button').disabled=false;$('#begin button').textContent='开始驾驶　→';$('#reset').onclick=restart;$('#sun').onclick=toggle
$('#help').onclick=()=>dialog('驾驶说明','↑ / W 前进，↓ / S 倒车，← → / A D 转向。行驶中按住反方向键，刹停后自动换向。空格刹车，Shift 加速，R 复位，L 换光照。用滚轮调整镜头。一直按住 ↑ 或 W，依次经过六站。小地图 A 到 D 是四处支线手记。靠近站点按 F 近看模型，按 E 查看项目。近看时可左右拖动，用中括号键切换站点，M 打开项目索引。小地图上的数字也可直接点击。触屏可同时按住方向和油门。')
$('#hint').onclick=interact;$('#close').onclick=()=>info.close()
window.addEventListener('keydown',e=>{
 if(paused||info.open||e.ctrlKey||e.metaKey||e.altKey)return
 const k=e.key.toLowerCase()
 if(k==='m'){location.hash='work';return}
 if(e.key==='Enter'&&e.target.closest('a,button,summary'))return
 if(!active&&(keys[k]||k==='enter')){start();e.preventDefault()}
 if(!active)return
 if(inspect&&!e.repeat&&(k==='['||k===']')){stepStop(k==='['?-1:1);return}
 if(k==='f'&&!e.repeat)examine(!inspect)
 if(inspect&&(k==='escape'||keys[k]))examine(false)
 if(keys[k]){held.add(keys[k]);e.preventDefault()}
 if(e.repeat)return
 if(k==='r')restart()
 if(k==='l')toggle()
 if(k==='e')interact()
})
window.addEventListener('keyup',e=>held.delete(keys[e.key.toLowerCase()]))
window.addEventListener('blur',()=>held.clear())
canvas.onwheel=e=>{if(active)zoom=T.MathUtils.clamp(zoom+e.deltaY*.016,15,30)}
// Two-finger zoom on touch screens.
let pinch=0
const span=e=>Math.hypot(e.touches[0].clientX-e.touches[1].clientX,e.touches[0].clientY-e.touches[1].clientY)
canvas.ontouchstart=e=>{if(e.touches.length===2)pinch=span(e)}
canvas.ontouchmove=e=>{if(active&&e.touches.length===2&&pinch){const now=span(e);zoom=T.MathUtils.clamp(zoom*pinch/now,15,30);pinch=now}}
canvas.onclick=start
for(const b of document.querySelectorAll('[data-k]')){
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);held.add(b.dataset.k);b.classList.add('pressed')}
 b.onlostpointercapture=()=>{held.delete(b.dataset.k);b.classList.remove('pressed')}
}
function resize(){
 camera.aspect=innerWidth/innerHeight;camera.updateProjectionMatrix();r.setSize(innerWidth,innerHeight,false)

}
resize();window.addEventListener('resize',resize)
const groundNight=new T.Color(0x41635e),mistDay=new T.Color(0xc1dcdb),mistNight=new T.Color(0x164251)
const sky1=new T.Color(0xe6f7ff),sky2=new T.Color(0x669abe),gold=new T.Color(0xffe6b8),moon=new T.Color(0x6aa4cc)
function update(t){
 requestAnimationFrame(update)
 const dt=Math.min(.1,(t-last)/1000);last=t
 if(paused||info.open||document.hidden)return
 time+=dt;if(!reduced){ripples.position.x=Math.sin(time*.42)*.32;ripples.position.z=Math.cos(time*.6)*.28};for(const f of exhibitsHere.motion)f(reduced?0:time)
 if(active){
  enter=reduced?1:Math.min(1,enter+dt/1.65)
  remaining+=dt
  while(remaining>=step){simulate(state,held,world);remaining-=step}
 }
 const mix=enter*enter*(3-2*enter),s=state
 const narrow=camera.aspect<1
 dark=T.MathUtils.damp(dark,level,3.1,dt)
 ambient.color.copy(sky1).lerp(sky2,dark);ambient.intensity=1.52-.42*dark;ambient.groundColor.set(0xb7a785).lerp(groundNight,dark);scene.fog.color.copy(mistDay).lerp(mistNight,dark)
 sun.color.copy(gold).lerp(moon,dark);sun.intensity=3.1-1.51*dark
 lightMat.emissiveIntensity=.5+dark*2.9;glowMat.opacity=.17+.82*dark;pool.opacity=.015+.67*dark
 scene.fog.density=.011+dark*.009
 fireflies.material.opacity=dark;fireflies.position.set(Math.sin(time*.39),Math.sin(time*1.23)*.18,Math.cos(time*.29))
 pose(s,time,dark)
 focus.set(s.x,0,s.z)
 lanterns.sort((a,b)=>a.distanceToSquared(focus)-b.distanceToSquared(focus))
 lights.forEach((l,i)=>{l.position.copy(lanterns[i]);l.intensity=(.5+dark*25)*T.MathUtils.smoothstep(12-l.position.distanceTo(focus),0,6)})
 sun.target.position.copy(focus);sun.position.copy(focus).add(offset.set(-18,24,-15))
 const speed=Math.abs(s.vel)
 forward.set(-Math.sin(s.yaw),0,-Math.cos(s.yaw))
 target.copy(focus).addScaledVector(forward,reduced?0:s.vel*.155)
 // Keep the framing steady when passing from one station to the next.
 const avenue=mix*T.MathUtils.clamp(1-Math.abs(s.z)/4,0,1)
 target.z-=avenue*1.95
 target.y=.42+.45*(1-mix)+avenue*.56

 look.lerp(target,1-Math.exp(-6.7*dt))
 dist=T.MathUtils.damp(dist,zoom+(reduced?0:speed*.31),2.4,dt)
 const radius=T.MathUtils.lerp(narrow?Math.max(18,9.6/camera.aspect):18.2,dist+(narrow?Math.min(20,8.2/camera.aspect-6):0)+avenue*5,mix)
 const phi=Math.PI*(.318-.008*mix)
 offset.setFromSphericalCoords(radius,phi,(.82+(reduced?0:.065*Math.sin(time*.36)))*(1-mix))
 const bias=(!matchMedia('(max-width:980px),(max-height:625px)').matches?Math.min(3.35,camera.aspect*1.46):0)*(1-mix)
 const frameCenter=focus.copy(look);frameCenter.x-=bias*.69;frameCenter.z+=bias*.73
 camera.position.copy(frameCenter).add(offset);camera.lookAt(frameCenter)
 if(inspect){
  const n=stops.indexOf(near),yaw=0
  const angle=spin+yaw+[.44,.54,.36,.36,.36,-.19][n]
  const distance=Math.max(13.4,12.8/camera.aspect)
  offset.setFromSphericalCoords(distance,n===4?.88:1.12,angle)
  const aim=target.set(near[4],1.41,near[5])
  lights[2].position.copy(aim).addScaledVector(offset,3.6/distance);lights[2].position.y+=1;lights[2].intensity=13+dark*29
  camera.position.copy(aim).add(offset);camera.lookAt(aim)
 }
 camera.updateMatrixWorld();eyeFocus.value.set(s.x,.8,s.z).applyMatrix4(camera.matrixWorldInverse)
 $('#status b').textContent=Math.round(speed*3.6)
 $('#status i').textContent=s.braking?'B':s.vel<-.01?'R':held.has('boost')?'S':'D'
 signage(s,mix)
 r.render(scene,camera)
}
requestAnimationFrame(update)
}
try{setup()}catch(err){console.error(err);$('#begin button').disabled=false;$('#begin button').textContent='浏览六个项目';$('#begin button').onclick=()=>location.hash='work';$('.enter-note').textContent='当前浏览器未启用 WebGL 2'}








