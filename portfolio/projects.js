const stationIDs=['pollination','driving','pharmacy','rehab','campus','eeg']
const stopNames=['智能授粉','智能汽车','智慧药房','意驱新生','三维校园','脑控机械臂']
const door=document.getElementById('catalog'),detail=document.getElementById('case')
const q=s=>document.querySelector(s),num=i=>String(i+1).padStart(2,'0')
const ids=stationIDs
function media(file,desc){
 const isVideo=file.endsWith('.mp4')
 const el=document.createElement(isVideo?'video':'img')
 el.src=file.startsWith('../')?file:'media/'+file+(isVideo?'#t=0.1':'')
 if(isVideo){el.muted=true;el.controls=true;el.playsInline=true;el.loop=true;el.setAttribute('aria-label',desc);return el}
 el.alt=desc;const link=document.createElement('a');link.href=el.src;link.target='_blank';link.rel='noopener';link.append(el);return link
}
const trails=window.trails
const total=trails.reduce((sum,t)=>sum+t.items.length,0)
const field=q('#field')
const tabs=(first="")=>'<div class="paths">'+first+trails.map(t=>'<a href="#trail-'+t.id+'"><b>'+t.id+'</b>'+t.title+'</a>').join('')+'</div>'
q('#catalog .cards')?.insertAdjacentHTML('afterend','<section class="minor"><h2>支线手记 · '+total+' 篇</h2>'+tabs()+'</section>')
function related(code){
 const ref={A02:2,A03:0,B02:3,D03:3}[code]
 return ref===undefined?'':'<a style="display:block;margin-top:6px" href="#'+ids[ref]+'">相关项目 · '+projects[ref].name+' →</a>'
}
function showTrail(t){
 const sel=t?[t]:trails
 field.innerHTML='<div class="top"><a href="#park">← 返回园区</a><a href="#work">主路六站 ↗</a></div><h1>支线手记</h1><p>从实车排障到课程实验，记录我在项目之外追过的问题和做过的工具。</p>'+tabs('<a href="#trails">全部 '+total+'</a>')+'<div class="collections"></div>'
 for(const a of field.querySelectorAll('.paths a'))if(a.hash===location.hash)a.setAttribute('aria-current','page')
 field.querySelector('.collections').innerHTML=sel.map(g=>'<section><div class="sectionHead"><h2>'+g.id+'　'+g.title+'</h2>'+(window.goTrail?'<button data-trail="'+g.id+'">前往支路 →</button>':'')+'</div><div class="journal">'+g.items.map((o,k)=>'<article><small>'+g.id+num(k)+'　/　'+o.tag+'</small><h3>'+o.title+'</h3><p>'+o.text+'</p>'+(o.post?'<a href="../blog/index.html#'+o.post+'" target="_blank" rel="noopener">打开交互笔记 ↗</a>':'')+related(g.id+num(k))+'</article>').join('')+'</div></section>').join('')
 field.querySelectorAll('[data-trail]').forEach(b=>b.onclick=()=>{window.goTrail(b.dataset.trail);location.hash='park'})
 field.scrollTop=0
 field.querySelector('a').focus({preventScroll:true})
}
function show(i){
 const p=projects[i],next=(i+1)%projects.length
 detail.innerHTML='<a class="back" href="#park">←　返回园区</a>　<a class="back" href="#work">全部项目 ↗</a><h1>'+p.name+'</h1><div class="inline"><small>'+p.honor+'</small><span>'+p.tag+'</span><span>'+p.tech+'</span></div><div class="spread"><section class="screen"><div id="frame"></div><div class="controls tabs"></div><p id="caption"></p></section><section class="story"><h2>'+p.question+'</h2><p>'+p.body+'</p><h3>'+['保留行驶历史的快速复测','双摄像头与事件队列','把状态和等待时间一起投票','从训练提示到动作反馈','为不同任务保留不同版本','分开验证三个时间尺度'][i]+'</h3><p>'+p.action+'</p>'+(i===0?p.extra:'')+'<p>'+p.result+'</p>'+(p.demo?'<div id="vote"></div>':'')+(i===0?'':p.extra||'')+(p.post?'<a target="_blank" rel="noopener" href="../blog/index.html#'+p.post+'">阅读相关技术笔记 ↗</a>':'')+'</section></div><a class="next" href="#'+ids[next]+'"><span>下一个项目</span>'+projects[next].name+' →</a>'
 p.media.forEach(([file,name,desc])=>{
  const b=document.createElement('button');b.textContent=(file.endsWith('.mp4')?'▶  ':'')+name
  b.onclick=()=>{
   document.querySelectorAll('.tabs button').forEach(o=>o.setAttribute('aria-pressed',o===b))
   q('#frame').replaceChildren(media(file,desc,'player'));q('#caption').textContent=desc
  };q('.tabs').append(b)
 })
 q('.tabs button').click()
 if(p.demo)vote()
}
