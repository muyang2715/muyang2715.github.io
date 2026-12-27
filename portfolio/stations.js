export const stops=[
 // slug, title, parking position, display position, orientation
 ['pollination','智能授粉',-16,0,-16,-4.68,0],
 ['driving','智能汽车',-9,0,-9,-4.68,0],
 ['pharmacy','智慧药房',-2,0,-2,-4.68,0],
 ['rehab','意驱新生',5,0,5,-4.68,0],
 ['campus','金牛湖校园',12,0,12,-4.68,0],
 ['eeg','脑控机械臂',19,0,19,-4.68,0]
]
export function exhibits(kit){
 const {T,scene,world,group,box,cylinder,orb,rod,glow,stain,use,ink,cream,lightMat}=kit
 const jade=0x208d89,orange=0xff7e21,rose=0xe45468,sky=0x4682bd
 const neon=c=>new T.MeshStandardMaterial({color:c,emissive:c,emissiveIntensity:1.18})
 const cyan=neon(0x4ce9cf),amber=neon(0xffc62e),coral=neon(0xff6331)
 const motion=[]
 const pos=[]
 function plaque(p,text,w,h,x,y,z,tilt=0){
  const cvs=document.createElement('canvas');cvs.width=1024;cvs.height=200
  const ctx=cvs.getContext('2d')
  ctx.fillStyle='#ffe4a5';ctx.textAlign='center';ctx.textBaseline='middle';ctx.font='bold 126px Arial';ctx.fillText(text,512,107,970)
  const tx=new T.CanvasTexture(cvs);tx.colorSpace=T.SRGBColorSpace
  const plate=new T.Mesh(new T.PlaneGeometry(w,h),new T.MeshBasicMaterial({map:tx,transparent:true,depthWrite:false}))
  plate.position.set(x,y,z);plate.rotation.y=tilt;p.add(plate)
 }
 const home=group(scene,-23,1.49,-3.22);use(home)
 box(0,0,0,2.15,.52,.12,ink,.04)
 plaque(home,'MUYANG  /  LAB',2.03,.44,0,0,.065)
 for(const u of [-1,1])box(u*.77,-.37,0,.05,.4,.06,ink)
 function arm(p,scale){
  const a=group(p,.35,.19,0);a.scale.setScalar(scale);use(a)
  cylinder(0,.18,0,.6,.36,ink);cylinder(0,.4,0,.46,.12,orange)
  const g=group(a,0,.45,0);use(g)
  rod([0,0,0],[.53,1.12,0],.19,orange);rod([.53,1.12,0],[-.57,1.53,0],.156,cream)
  rod([-.57,1.53,0],[-.97,1.14,0],.117,orange)
  for(const [x,y] of [[0,0],[.53,1.12],[-.57,1.53],[-.97,1.14]]){
   cylinder(x,y,0,.206,.37,ink).rotation.x=Math.PI/2
   cylinder(x,y,.195,.116,.036,cyan).rotation.x=Math.PI/2
  }
  for(const d of [-1,1])rod([-.97,1.14,0],[-.97+d*.14,.87,0],.038,ink)
  motion.push(t=>g.rotation.y=Math.sin(t*.83)*.47)
 }
 const steel=0x496968,black=0x22292d,green=0x83c43d,blue=0x2179ce
 const labels=['POLLINATION','AUTONOMY','DISPATCH','NEURO REHAB','JINNIU LAKE','EEG  /  PWM']
 function cable(points,r,c){for(let j=1;j<points.length;j++)rod(points[j-1],points[j],r,c)}
 function wheel(x,y,z,r){
  for(const [radius,depth,color] of [[r,.24,black],[r*.72,.256,cream],[r*.19,.28,steel]])cylinder(x,y,z,radius,depth,color).rotation.x=Math.PI/2
 }
 function trolley(x,z,c){
  box(x,.69,z,1.66,.31,1.06,ink,.085)
  box(x,.875,z,1.74,.12,1.04,c,.055)
  for(const u of [-1,1])for(const v of [-1,1])wheel(x+u*.55,.55,z+v*.49,.281)
  for(const v of [-1,1])cylinder(x-.824,.7,z+v*.18,.089,.08,cyan).rotation.z=Math.PI/2
 }
 function panel(x,y,z,w,h){
  box(x,y,z,w,h,.11,black,.045)
  box(x,y,z+.057,w-.1,h-.1,.018,0x0b3440)
 }
 stops.forEach(([id,name,px,pz,x,z,yaw],i)=>{
  const p=group(scene,x,0,z);p.userData.exhibit=true;p.rotation.y=yaw;use(p)

  
  pos.push(new T.Vector3(x,3.64,z))
  const signal=[amber,cyan,cyan,coral,cyan,amber][i]
  stain(p,0,0,7.2,5.5)
  box(0,.072,0,4.52,.21,2.82,ink,.09)
  box(0,.214,0,4.31,.1,2.61,[0xe9bc7b,steel,blue,0x879b94,jade,0xcd9766][i],.045)
  box(0,.143,1.396,3.9,.044,.04,signal)
  for(const d of [-1,1]){
   box(2*d,1.57,-1.14,.105,2.75,.13,steel)
   box(2*d,.58,-1.14,.18,.65,.21,ink)
   box(2*d,2.43,-1.14,.12,.48,.15,signal)
   rod([2*d,.32,-.51],[2*d,1,-1.13],.05,ink)
   for(let j=0;j<4;j++)box(d*(1.42+.16*j),.276,1.18,.084,.016,.23,cream).rotation.y=-.49
  }
  box(0,2.99,-1.13,4.31,.46,.23,ink,.055)
  box(0,3.234,-1.13,4.36,.04,.26,steel)
  box(0,2.755,-1.11,3.76,.035,.12,lightMat)
  plaque(p,'0'+(i+1)+'   /   '+labels[i],3.39,.43,0,3,-1)
  for(let j=0;j<3;j++)box(-1.94+j*.105,3,-1,.052,.17,.04,signal)
  if(i===0){
   for(const n of [-1,0,1])box(n*1.37,.27,-.24,.067,.009,1.62,blue)
   box(0,.27,-.96,3.55,.009,.083,blue)
   trolley(.69,.37,green)
   cylinder(.58,1.02,.34,.25,.2,black)
   const a=group(p,.58,1.1,.34);use(a)
   cable([[0,0,0],[.31,.58,0],[-.45,.91,0],[-1.31,.57,0]],.089,black)
   cable([[.03,0,.08],[.5,.45,.08],[.28,.8,.08],[-.4,1,.08],[-.84,.7,.08]],.019,steel)
   for(const [u,v] of [[0,0],[.31,.58],[-.45,.91],[-1.31,.57]]){
    cylinder(u,v,0,.133,.26,ink).rotation.x=Math.PI/2
    cylinder(u,v,.134,.066,.02,steel).rotation.x=Math.PI/2
   }
   rod([-1.31,.57,0],[-1.65,.57,0],.042,cream)
   orb(-1.65,.57,0,.065,.065,.065,amber)
   motion.push(t=>a.rotation.y=Math.sin(t*1.15)*.24)
   use(p)
   for(let j=0;j<3;j++){
    const z=j*.82-.76
    box(-1.58,.32,z,.63,.1,.48,0x843f33)
    cylinder(-1.58,1,z,.042,1.38,cream)
    box(-1.56,1.66,z,.052,.53,.74,green)
    for(let k=-1;k<=1;k++){
     cylinder(-1.52,1.66,z+k*.228,.106,.04,rose,.106,6).rotation.z=1.571
     cylinder(-1.49,1.66,z+k*.228,.065,.04,amber).rotation.z=1.571
    }
   }
   for(let n=0;n<5;n++){
    const u=-1.15+n*.65
    rod([u,.65,-.89],[u,2.49,-.89],.016,jade)
    for(let k=0;k<6;k++)orb(u+(k%2?.09:-.09),2.34-k*.265,-.85,.16,.092,.09,k%2?jade:green).rotation.z=k%2?.56:-.56
   }
  }
  if(i===1){
   for(let n=0;n<14;n++)for(let j=0;j<2;j++)box((n-6.5)*.28,2.25+j*.28,-1.13,.28,.28,.1,(n+j)%2?black:cream)
   for(const d of [-1,1])box(0,.27,d*.92,3.8,.012,.064,cream)
   const car=group(p,0,0,.12);use(car)
   car.scale.setScalar(1.31);car.position.y=-.08
   trolley(0,0,black)
   box(.33,1.04,0,.83,.21,.82,steel,.04)
   box(.37,1.32,0,.17,.77,1,ink,.04).rotation.z=.45
   box(.45,1.36,0,.026,.64,.88,blue).rotation.z=.45
   for(let k=0;k<3;k++)box(.49-k*.045,1.28+.094*k,0,.026,.028,.68-k*.12,cyan).rotation.z=.45
   cylinder(-.29,1.32,0,.034,.79,cream)
   for(const d of [-1,1]){
    box(-.29,1.72,d*.166,.19,.155,.28,steel,.03)
    cylinder(-.408,1.72,d*.166,.07,.083,ink).rotation.z=1.57
   }
   cable([[-.29,1.7,.15],[-.48,1.48,.29],[-.52,1.12,.4],[-.18,.95,.42],[.32,1.18,.43]],.023,ink)
   use(p)
   for(const d of [-1,1]){
    cylinder(d*1.66,.54,.49,.245,.54,orange,.041)
    cylinder(d*1.66,.56,.49,.158,.09,cream,.121)
   }
  }
  if(i===2){
   box(0,1.44,-1.06,3.85,2.34,.09,blue)
   panel(-.6,1.9,-.94,2.45,1.08)
   plaque(p,'化验区忙碌中',2.12,.45,-.6,2.09,-.87)
   plaque(p,'请等待 5 秒',1.74,.39,-.6,1.69,-.87)
   for(let j=0;j<3;j++){
    box(1.31,.56+j*.63,-.68,1.02,.09,.63,cream)
    for(let k=0;k<3;k++){
     const x=1+k*.31
     cylinder(x,.8+j*.63,-.68,.11,.35,cream)
     cylinder(x,1+j*.63,-.68,.095,.08,j%2?jade:rose)
    }
   }
   box(1.31,2.32,-.82,.61,.16,.11,cyan);box(1.31,2.32,-.82,.16,.61,.11,cyan)
   const bot=group(p,-.5,0,.42);use(bot);trolley(0,0,jade)
   box(0,1.14,0,1.33,.42,.87,cream,.055)
   box(0,1.35,0,1.37,.076,.92,jade)
   cylinder(-.44,1.47,0,.19,.16,ink)
   box(.06,1.14,.44,.35,.07,.025,jade);box(.06,1.14,.44,.07,.32,.025,jade)
   motion.push(t=>bot.position.x=-.39+.42*Math.sin(t*.65))
  }
  if(i===3){
   panel(-.66,1.59,-.74,2.4,1.72)
   box(-.66,.67,-.74,.22,.85,.14,ink)
   box(-.66,.37,-.14,2.49,.17,1.42,steel,.06)
   for(let j=0;j<5;j++)for(let k=0;k<11;k++)box(k*.19-1.61,.47,-.49+j*.137,.16,.02,.11,black)
   plaque(p,'MOTOR IMAGERY',1.83,.26,-.66,2.17,-.665)
   for(let j=0;j<3;j++)for(let k=0;k<24;k++){
    const pt=n=>[-1.65+n*.083,1.77-j*.31+.083*Math.sin(n*(1.1+j*.34))+.04*Math.sin(4*n),-.65]
    rod(pt(k),pt(k+1),.016,j===1?coral:cyan)
   }
   const hand=group(p,1.02,.33,.45);use(hand)
   hand.rotation.z=-.18
   box(0,.32,0,.86,.58,.45,black,.085)
   box(0,.38,0,.9,.16,.47,rose,.03)
   box(0,.92,0,.92,.93,.38,ink,.14)
   rod([-.29,.73,0],[-.73,1.16,.1],.144,black)
   rod([-.73,1.16,.1],[-.82,1.48,.19],.116,black)
   for(let j=0;j<4;j++){
    const x=(j-1.5)*.227,l=[.47,.55,.51,.36][j]
    use(hand);rod([x,.62,.19],[x,1.34,.19],.034,0xd2a06a)
    const finger=group(hand,x,1.32,0);use(finger)
    cylinder(0,l/2,0,.099,l,black)
    cylinder(0,l/2,.1,.035,l,0xd2a06a)
    const tip=group(finger,0,l,0);use(tip)
    cylinder(0,l*.41,0,.092,l*.82,black)
    orb(0,l*.82,0,.095,.09,.092,steel)
    cylinder(0,.04,0,.096,.064,cyan)
    motion.push(t=>{finger.rotation.x=.65*(1+Math.sin(t*1.7));tip.rotation.x=finger.rotation.x*1.12})
   }
  }
  if(i===4){
   box(0,.31,0,4.18,.09,2.55,0x5d984d)
   for(const d of [-1,1])box(0,.37,d*1.12,4.08,.022,.19,blue)
   for(let j=0;j<3;j++)box(0,.365,j*.83-.83,3.96,.02,.084,cream)
   for(let j=0;j<6;j++){
    const x=j*.64-1.58
    box(x-.3,.36,0,.061,.014,2,cream)
    for(const d of [-1,1]){
     if(d===1&&j<2)continue
     const h=[.44,.78,.51,.87,.65,.48][j]*(d===1?.61:1)
     for(let k=0;k<3;k++){
      box(x,.37+h*.5,d*.43+(k-1)*.196,.45,h,.143,cream)
      box(x,.38+h,d*.43+(k-1)*.196,.47,.042,.16,sky)
      box(x,.37+h*.68,d*.43+(k-1)*.196+.075,.37,.047,.015,lightMat)
     }
    }
   }
   for(const [w,d,c,h] of [[.54,.29,rose,.4],[.44,.21,green,.43]])orb(-1.27,h,.45,w,.052,d,c)
   for(let j=0;j<13;j++)orb(-1.85+j*.31,.5,.91,.108,.17,.1,j%2?green:jade)
   plaque(p,'N U I S T',2.04,.43,0,2.25,-.91)
   box(0,2.26,-.97,2.19,.53,.09,ink)
   for(const d of [-1,1])box(d*.86,1.21,-.97,.046,1.81,.05,steel)
  }
  if(i===5){
   arm(p,1.17);use(p)
   box(-1.37,.42,.18,1.29,.21,1.86,jade,.042)
   box(-1.41,.56,.18,.48,.092,.59,ink)
   for(let j=0;j<8;j++){
    const z=j*.195-.52
    box(-1.92,.61,z,.18,.16,.13,cream)
    box(-1.03,.54,z,.37,.035,.047,0xe5ab59)
    box(-.88,.61,z,.084,.097,.074,j%2?cyan:amber)
   }
   panel(-1.33,1.38,-.84,1.2,1.35)
   plaque(p,'ADS1299',1,.24,-1.33,1.87,-.77)
   for(let j=0;j<8;j++)box(-1.76+j*.123,1.13,-.76,.068,.29+.7*Math.abs(Math.sin(j*2)),.024,j%2?cyan:amber)
   for(let j=0;j<3;j++)cable([[-.77,.57,j*.15],[-.56,.59,.6+j*.15],[-.31,.4,.71+j*.15],[.28,.34,.44]],.024,[rose,blue,orange][j])
  }
 })
 for(const {x,z,title,id} of window.trails){
  const p=group(scene,x,0,z-3.1);use(p);p.userData.exhibit=true
  box(0,.31,0,2.38,.62,1.37,ink,.09)
  panel(0,1.47,0,2.34,1.68)
  plaque(p,id+' / '+title,2.1,.39,0,2.03,.08)
  for(let j=0;j<8;j++){
   const h=id==='B'?.25+.53*Math.abs(Math.sin(j*1.2)):id==='C'?.18+.09*(j%4):id==='D'?.7-.07*j:.19
   box(-.88+j*.25,z>0?.88+h/2:1.22+.25*Math.sin(j*.8),.09,.16,h,.04,j<6?({A:cyan,B:coral,C:amber,D:cream})[id]:amber)
  }
 }
 // Collapse rigid components per station. Keep moving joints and text independent.
 for(const p of scene.children.slice()){
  if(!p.userData.exhibit)continue
  const rigid=new T.Group()
  for(const m of p.children.slice())if(m.isMesh&&!m.material.transparent)rigid.add(m)
  kit.batch(rigid,p)
 }
 return {motion,pos}
}

