const covers=['field','car','robot','hand','dusk','proj-eeg']
const summaries=[
 '让底盘穿过三个作业区，停在花靶前，再由机械臂完成点花。',
 '双摄像头分担循迹和标志识别，让底盘独立更新舵角。',
 '小车读到窗口状态后，怎样决定现在送药还是原地等候？',
 '从运动想象到手套动作，把训练提示、脑电判定和手部反馈串起来。',
 '从实景照片校准建筑位置，在浏览器里漫游金牛湖校园。',
 '把八通道脑电采集、上位机波形和六轴控制拆开联调。'
]
const tiles=q('.cards')
tiles.innerHTML=projects.map((p,i)=>`<a href="#${ids[i]}" data-cat="${p.cat}"><figure><img src="covers/${covers[i]}.webp" alt="${['授粉赛道实拍','智能车实拍','配送车示意图','康复手套示意图','校园模型鸟瞰','采集板及机械臂示意图'][i]}"></figure><div class="meta">${p.cat}　·　${p.honor}</div><h2>${p.name}<span>↗</span></h2><p>${summaries[i]}</p><small>${p.tech}</small></a>`).join('')
const menu=q('#menu')
function fold(open){menu.setAttribute('aria-expanded',String(open));q('header').classList.toggle('open',open)}
menu.onclick=()=>fold(menu.getAttribute('aria-expanded')!=='true')
for(const cat of ['全部',...new Set(projects.map(p=>p.cat))]){
 const b=document.createElement('button');b.textContent=cat
 b.onclick=()=>{
  for(const tag of q('#filter').children)tag.setAttribute('aria-pressed',tag===b)
  for(const a of tiles.children)a.hidden=cat!=='全部'&&a.dataset.cat!==cat
 }
 q('#filter').append(b)
}
q('#filter button').click()
const back='<a class="back" href="#work">← 返回作品集</a>'
let lastTile=null
tiles.addEventListener('click',e=>{lastTile=e.target.closest('a')})
function route(){
 const key=location.hash.slice(1),i=ids.indexOf(key),trail=trails.find(t=>key==='trail-'+t.id)
 detail.replaceChildren();field.replaceChildren()
 detail.hidden=i<0;field.hidden=!trail&&key!=='trails'
 door.hidden=!detail.hidden||!field.hidden
 q('nav a[href="#work"]').classList.toggle('active',field.hidden)
 q('nav a[href="#trails"]').classList.toggle('active',!field.hidden)
 if(i>=0){
  show(i)
  detail.querySelectorAll('.back').forEach(el=>el.remove())
  detail.prepend(document.createRange().createContextualFragment(back))
  if(projects[i].media.length===1)q('.tabs').hidden=true
 }else if(!field.hidden){
  showTrail(trail);q('#field .top').innerHTML=back
 }
 document.title=(i>=0?projects[i].name:!field.hidden?'支线手记':'项目作品集')+' · 许穆杨'
 scrollTo(0,0);fold(false)
 if(!door.hidden&&lastTile){
  lastTile.scrollIntoView({block:'nearest'});lastTile.focus({preventScroll:true});lastTile=null
 }
}
window.addEventListener('scroll',()=>q('header').classList.toggle('compact',scrollY>25),{passive:true})
document.addEventListener('click',e=>{
 if(!menu.contains(e.target))fold(false)
 if(e.target.closest('nav a[href="#work"],footer a[href="#work"]')){lastTile=null;q('#filter button').click();scrollTo(0,0)}
})
document.addEventListener('keydown',e=>{if(e.key==='Escape'){if(q('header').classList.contains('open'))fold(false);else if(door.hidden)location.hash='work'}})
history.scrollRestoration='manual';window.onhashchange=route;route()
