import * as T from 'three'
export function makeCar(kit){
 const {group,scene,box,cylinder,orb,rod,glow,stain,use,mat,lightMat,ink,cream}=kit
 const car=group(scene),body=group(car),wheels=[]
 const green=0x93c83e,blue=0x164b50,trim=0x152a2c
 const stop=new T.MeshStandardMaterial({color:0xff2111,emissive:0xff2211,emissiveIntensity:1.2})
 use(body)
 box(0,.48,0,1.61,.35,2.63,trim,.13)
 box(0,.73,0,1.66,.52,2.52,green,.105)
 box(0,1.09,.27,1.46,.83,1.45,blue,.14)
 box(0,.95,-.86,1.5,.24,.84,green,.068)
 for(const j of [-1,0,1])box(.23*j,1.076,-.86,.095,.022,.31,trim)
 for(const d of [-1,1])box(d*.52,1.076,-.855,.104,.014,.76,cream)
 box(0,1.55,.26,1.6,.16,1.66,cream,.09)
 box(0,1.7,.36,1.28,.11,1.11,trim,.04)
 for(const x of [-.46,-.23,0,.23,.46])box(x,1.77,.36,.08,.06,.92,0x61858e)
 for(const side of [-1,1]){
  for(const z of [-.38,.28,.91])box(side*.71,1.24,z,.069,.61,.068,green,.02)
  box(side*.736,1.09,.25,.041,.051,1.38,0x56a7a9)
  box(side*.841,.782,.15,.034,.11,1.95,0xffb324)
  box(side*.87,1.24,-.36,.23,.14,.11,trim,.04)
  for(const z of [-.8,.8]){
   box(side*.86,.85,z,.39,.155,.92,trim,.06)
   box(side*.86,.943,z,.32,.058,.84,green)
  }
  box(side*.51,.734,-1.265,.42,.22,.07,lightMat,.024)
  box(side*.55,.766,1.27,.29,.165,.05,stop,.02)
  glow(body,side*.51,.75,-1.36,1.5)
  box(side*.542,.53,-1.41,.17,.12,.11,0xffb527)
 }
 for(const z of [-1.32,1.32])box(0,.43,z,1.86,.218,.19,trim,.06)
 for(let n=-2;n<=2;n++)box(n*.103,.757,-1.277,.044,.16,.045,ink)
 box(0,1.88,-.04,.84,.19,.29,trim,.05)
 for(let n=-1;n<=1;n++)box(n*.24,1.88,-.192,.16,.11,.027,lightMat)
 rod([-.6,1.48,.87],[-.68,2.29,1.08],.022,ink)
 orb(-.68,2.29,1.08,.065,.074,.065,0xff4421)
 const radar=group(body,0,1.85,.62);use(radar)
 cylinder(0,0,0,.28,.2,cream,.28,24);cylinder(0,.025,0,.282,.08,ink,.282,24)
 box(0,.025,.284,.09,.045,.02,lightMat)
 for(const side of [-1,1])for(const z of [-.81,.81]){
  const pivot=group(car,side*.866,.394,z),tire=group(pivot)
  wheels.push({pivot,tire,side,z});use(tire)
  for(const [x,r,w,c] of [[0,.38,.39,trim],[.2,.251,.06,cream],[.245,.159,.05,0x374351],[.28,.084,.03,green]]){
   cylinder(side*x,0,0,r,w,c,r,20).rotation.z=Math.PI/2
  }
  for(let j=0;j<12;j++){
   const a=j*Math.PI/6
   box(0,Math.sin(a)*.38,Math.cos(a)*.38,.398,.11,.046,0x263043).rotation.x=-a
   if(j%2===0)box(side*.279,.118*Math.sin(a),.118*Math.cos(a),.03,.035,.035,cream)
  }
 }
 stain(car,0,0,4.1,4.9);stain(car,0,0,2.95,3.72)
 const light=new T.SpotLight(0xffda8e,55,10,.54,.74,1.38)
 light.position.set(0,.94,-1.31);light.target.position.set(0,-.07,-5.72);car.add(light,light.target)
 const rear=new T.PointLight(0xff2d11,1.7,2.6);rear.position.set(0,.58,1.55);car.add(rear)
 return (s,time,dark)=>{
  car.position.set(s.x,0,s.z);car.rotation.y=s.yaw
  body.position.y=s.heave+.006*Math.sin(time*20);body.rotation.x=s.pitch;body.rotation.z=s.roll
  radar.rotation.y=time*3
  stop.emissiveIntensity=s.braking?5:1;rear.intensity=(s.braking?6:.87)*dark;light.intensity=65*dark
  for(const {pivot,tire,z,side} of wheels){
   pivot.rotation.y=z<0?Math.atan(Math.tan(s.steer)/(1+side*.866*Math.tan(s.steer)/1.62)):0
   tire.rotation.x=-s.travel/.399
  }
 }
}
