// World units are metres. Forward points down local -Z.
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v))
const approach=(a,b,d)=>a+clamp(b-a,-d,d)
const damp=(a,b,k,dt)=>a+(b-a)*(1-Math.exp(-k*dt))
export const step=1/120
export function chassis(portrait=false){
 return {x:0,z:0,yaw:portrait?0:-Math.PI/2,steer:0,vel:0,side:0,omega:0,travel:0,
  pitch:0,roll:0,pitchRate:0,rollRate:0,heave:0,rise:0,braking:false,grass:false}
}
function spring(s,key,rate,target,hz,friction,dt){
 s[rate]+=((target-s[key])*hz*hz-s[rate]*friction)*dt
 s[key]+=s[rate]*dt
}
export function simulate(s,keys,world,dt=step){
 const throttle=+keys.has('up')-keys.has('down'),turn=+keys.has('left')-keys.has('right')
 const v=Math.abs(s.vel),forward=s.vel,grip=world.road(s.x,s.z)
 s.grass=!grip
 const max=grip?(keys.has('boost')?16:5):4.2
 s.braking=keys.has('brake')||throttle*s.vel<-.08
 if(s.braking)s.vel=approach(s.vel,0,(grip?15:10)*dt)
 else if(throttle){
  const limit=throttle>0?max:max*.46
  s.vel=approach(s.vel,limit*throttle,dt*(v>limit?6:(throttle>0?(keys.has('boost')?16:7.4):6)*(1-.63*clamp(v/limit,0,1))))
 }else s.vel=approach(s.vel,0,(grip?1.26+.29*v:4+.43*v)*dt)
 const goal=turn*(.5/(1+.003*v*v))
 s.steer=approach(s.steer,goal,dt*(turn?2.2:3.2))
 const yawRate=clamp(s.vel*Math.tan(s.steer)/1.62,-2.25,2.25)
 s.omega=damp(s.omega,yawRate,grip?13:8,dt)
 s.yaw+=s.omega*dt
 s.side=damp(s.side,s.omega*s.vel*(grip?.034:.067),9,dt)
 const sn=Math.sin(s.yaw),cs=Math.cos(s.yaw)
 const x=s.x+(s.side*cs-s.vel*sn)*dt,z=s.z+(-s.vel*cs-s.side*sn)*dt
 // Keep the camera on the island. Scenery never applies an impulse.
 s.x=clamp(x,1-world.w,world.w-1)
 s.z=clamp(z,1-world.h,world.h-1)
 s.travel+=s.vel*dt
 const accel=clamp((s.vel-forward)/dt,-16,10)

 spring(s,'pitch','pitchRate',accel*.0056,14,18,dt)
 spring(s,'roll','rollRate',-s.omega*s.vel*.0045,13,17,dt)
 spring(s,'heave','rise',grip?0:Math.sin(s.travel*6.5)*.022*Math.min(1,v),19,18,dt)
}

