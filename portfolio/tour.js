const directory=q('#directory')
directory.querySelector('div').innerHTML=projects.map((p,i)=>'<a data-project href="#'+ids[i]+'"><span>'+num(i)+'</span>'+p.name.replace('意驱新生 · 手康复系统','意驱新生 · 手康复')+'</a>').join('')+'<a class="more trails" href="#trails">支线手记　·　'+total+' 篇　↗</a><a href="#work">主路项目与实拍　↗</a>'
const compact=matchMedia('(max-width: 980px), (max-height: 625px)')
function adapt(){directory.open=!compact.matches}
adapt();compact.addEventListener('change',adapt)
directory.addEventListener('click',e=>{if(compact.matches&&e.target.closest('a'))directory.open=false})
const visited=new Set()
function fillIndex(){
 q('.cards').innerHTML=projects.map((p,i)=>'<article><a href="#'+ids[i]+'"><small>'+num(i)+'　/　'+p.honor+(visited.has(i)?'　✓ 已看':'')+'</small><h2>'+p.name+'</h2><p>'+p.tech+'</p></a><div class="actions"><a href="#'+ids[i]+'">查看项目　↗</a><button data-stop="'+i+'">前往站点</button></div></article>').join('')
 q('.cards').querySelectorAll('button').forEach(b=>{b.hidden=!window.arriveAt;b.onclick=()=>{window.arriveAt(+b.dataset.stop);location.hash='park'}})
}
function navigate(){
 const slug=location.hash.slice(1),i=ids.indexOf(slug)
 door.hidden=slug!=='work';detail.hidden=i<0
 const trail=trails.find(t=>slug==='trail-'+t.id)
 field.hidden=slug!=='trails'&&!trail
 const reading=!detail.hidden||!door.hidden||!field.hidden
 if(!field.hidden)showTrail(trail)
 document.body.classList.toggle('reading',reading)
 window.dispatchEvent(new CustomEvent('readmode',{detail:reading}))
 detail.replaceChildren()
 if(i>=0){
  visited.add(i);show(i);detail.scrollTop=0
  detail.querySelector('.back').focus({preventScroll:true})
 }
 if(!door.hidden){fillIndex();door.scrollTop=0;q('.top button').focus({preventScroll:true})}
 document.title=(!field.hidden?(trail?.title||'支线手记'):i>=0?projects[i].name:'驾驶作品集')+' · 许穆杨'
}
window.addEventListener('hashchange',navigate)
q('.top button').onclick=()=>location.hash='park'
window.addEventListener('keydown',e=>{if(e.key==='Escape'&&document.body.classList.contains('reading'))location.hash='park'})


