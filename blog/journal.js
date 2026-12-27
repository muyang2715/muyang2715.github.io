const keys=['turn','map','eeg','evidence']
const titles={turn:'车头转得更准，为什么反而撞墙？',map:notes.map[1],eeg:notes.eeg[1],evidence:notes.evidence[1]}
const desc={turn:'从两次跨区导航的日志里，找出角度误差之外的另一个变量。',map:notes.map[2],eeg:notes.eeg[2],evidence:notes.evidence[2]}
const urls={turn:'pollination',map:'pharmacy',eeg:'eeg',evidence:'rehab'}
const blocks={
turn:`<p>我的授粉车从 B 区拐进 C 区，撞了墙。翻出那趟的日志一看，车头比预定方向偏了 6.7°。我又找来一趟顺利通过的记录，想看看角度还得调准多少。</p>
<p>结果那一趟偏了 <strong>7.8°</strong>。</p>
<p>试试下面这辆车。让它朝同一个方向开，先从<button class="preset" data-shift="0">正中间</button>出发，再把<span class="red">起点</span>挪开<button class="preset" data-shift="10">10 厘米</button>。拖动车道可以换个角度看。</p>
<div id="motion"></div>
<p>我把两次到达入口时的位置也抄了下来。下面是实车日志里的数值。</p>
<table><thead><tr><th>C 区入口</th><th>Y 坐标</th><th>地图航向</th><th>绝对角误差</th></tr></thead><tbody><tr><td>碰壁</td><td>−1.559 m</td><td>173.8°</td><td>6.7°</td></tr><tr><td>通过</td><td>−1.664 m</td><td>−171.7°</td><td>7.8°</td></tr></tbody></table>
<p>成功那次的绝对角误差大了 1.1°，但车在 Y 方向多走了 10.5 厘米。两次航向还分处 ±180° 的两侧。只盯着误差的大小，位置和方向这两条线索都丢了。</p>
<h2>车从哪里开始转？</h2><p>为了避免机器人长时间困在导航末端，我保留了提前结束导航的机制。它有个代价。只要退出时机不同，下一段旋转就可能从不同的位置开始。即便 IMU 把相对转角执行得很准，车身依然可能偏向一侧。</p>
<p>把开头的简化模型换成俯视图。把入口宽度设成 60 厘米，车身用半径 12 厘米的圆近似。从距入口 1.5 米处出发，角度偏差保持 4°。拖动起点，把偏移从 0 改到 +10 厘米，再试试 −10 厘米。</p>
<div class="lab"></div>
<p>在这个模型里，入口处的横向偏移等于起点偏移加上 <strong>150 × tan(航向偏差)</strong>，单位为厘米。4° 会多带来约 10.5 厘米的横移。同一个角度，有时放大原有偏移，有时恰好抵消它。</p>
<p>这里只计算车心通过入口截面的余量。实车的地图 Y 轴和示意图的横向轴不能直接等同，这里的横移量和日志中的位置差来自不同的计算。要还原现场，还得知道入口方向、车身轮廓和转弯过程。</p>
<h2>为什么不用手把车摆到入口？</h2>
<p>为了加快调试，我提出跳过识别、点花、播报和等待，让底盘仍然从原起点驶过 A、B 两区，进入 C 区后再恢复任务。手动摆车虽然更快，却会抹去我要追查的那段起点误差。</p>
<p>我也试过用 AMCL 读出地图朝向，再让 IMU 执行相对转角，停车后复查。额外补一次角有时又会过冲。那次成功入场发生在新补偿方案应用之前，不能拿来评价新方案。</p>
<p>如果再跑一轮，我会固定地图和车速，只改提前退出条件。每次同时保存退出位置、带符号的角误差、最小侧向间隙和通过结果。</p>`,
map:`<p>${notes.map[3][0]}</p><h2>拿卷尺量三段路</h2><p>${notes.map[3][1]}</p><p>假设地图上的距离整体偏大 3%，那么 2 米、4 米和 6 米的路段，误差应该依次为 6、12、18 厘米。试着只把 C 点<button class="preset" data-local="-18">往回调 18 厘米</button>，再看看另外两段。</p><div class="lab"></div><p>最后一段看起来完全准确，前两段依旧有偏差。只复测刚调好的窗口，就会把一次局部抵消误当成校准完成。</p>
<h2>回到实车，怎么排除干扰？</h2><p>我会在不同方向选取能反复定位的墙角和地面标记，先比对地图与卷尺读数，再单独测车的停靠偏差。地图比例和停靠表现对应两套测量过程。如果把它们混在一起，定位漂移也可能被当成地图误差。</p><p>${notes.map[3][2]}</p><p>${notes.map[4]}</p>`,
eeg:`<p>复查脑电分类实验时，我把每一折的训练名单和测试名单并排放在一起，逐个对编号。最容易漏掉的是，同一段脑电切出来的两个片段，文件名不同，却来自同一个人。</p><p>假设有 A、B、C 三位受试者，每人贡献三个片段。保持训练集和测试集的片段数不变，换一种分组方式，测试所回答的问题就变了。</p><div class="lab"></div><p>${notes.eeg[3][1]}</p><h2>名单没有交集，检查才过了一半</h2><p>${notes.eeg[3][2]}</p><p>我会把每一折的受试者清单、预处理参数的拟合范围、每位受试者的指标保存在一起。如果某一步允许用测试对象的数据做校准，还要单独标明用了多少、有没有标签。这样，后来复查的人才知道两组结果能否直接比较。</p><p>${notes.eeg[4]}</p>`,
evidence:`<p>准备“意驱新生”的答辩时，我得把 232.5 MB 的演示稿压到 30 MB 以内。删掉手套动作那段视频，文件一下就能小很多。可换成一张照片，评委怎么知道手套是在屏幕提示之前动的，还是之后动的？</p><p>我最后留下了那段视频。下面这三件事里，它能说明哪一件？</p><div class="lab"></div><h2>“用了现成芯片，你们做了什么？”</h2><p>这句追问把我从器件清单拉回了系统设计。回答时，我会先交代采集模块能提供什么数据，再说明团队如何安排提示、判定和手套反馈，最后指向我组织调研和协调训练流程的记录。让每一句“我做了”都能落在某份材料上。</p><p>${notes.evidence[3][1]}</p><p>${notes.evidence[4]}</p>`
}
const labs={map:mapLab,eeg:eegLab,evidence:evidenceLab,turn:el=>drive(el,true)}

const box=$('input[type=search]')
const pics={turn:'robot.jpg',map:'proj-robot.png',eeg:'../assets/rong/proj-eeg.png',evidence:'proj-bci.png'}
const labels={turn:['导航','实车日志'],map:['导航','地图'],eeg:['脑电','交叉验证'],evidence:['脑电','康复手套']}
const blurbs={
 turn:'从 B 区开往 C 区，授粉车碰了壁。那一趟车头偏了 6.7°，顺利通过的那趟却偏了 7.8°。把两次运行的起点也画在图上，事情就有点意思了。',
 map:'药房小车停在窗口外，差了几厘米。把目标点挪一下当然最快，可是开到下一个窗口呢？我拿出卷尺，挑了三段长短不同的路。',
 eeg:'把三个人的脑电切成九段，可以有好几种分法。训练集和测试集的大小完全一样，最后测到的却可能是两件事。',
 evidence:'为了把 232.5 MB 的答辩稿压到 30 MB 以内，我差点删了手套动作的视频。换成照片后，有个问题就很难讲清楚了。'}
let cat='全部',tag='',parts=[]
const menu=$('#menu')
function fold(open){menu.setAttribute('aria-expanded',String(open));$('header').classList.toggle('open',open)}
menu.onclick=()=>fold(menu.getAttribute('aria-expanded')!=='true')
document.addEventListener('click',e=>{if(!menu.contains(e.target))fold(false)})
document.addEventListener('keydown',e=>{if(e.key==='Escape')fold(false)})
function search(){
 const term=box.value.trim().toLowerCase()
 document.querySelectorAll('[data-cat]').forEach(b=>b.setAttribute('aria-pressed',cat===b.dataset.cat))
 document.querySelectorAll('[data-tag]').forEach(b=>b.setAttribute('aria-pressed',tag===b.dataset.tag))
 keys.forEach(k=>{
  const text=[titles[k],desc[k],blurbs[k],labels[k].join(' '),blocks[k].replace(/<[^>]*>/g,''),notes[k][0]].join(' ').toLowerCase()
  $('#row-'+k).hidden=(cat!=='全部'&&notes[k][0]!==cat)||(tag&&!labels[k].includes(tag))||!text.includes(term)
 })
 $('#empty').hidden=!!$('.entry:not([hidden])')
}
for(const k of keys){
 const a=document.createElement('a');a.id='row-'+k;a.className='entry';a.href='#'+k
 a.innerHTML='<div><h3>'+titles[k]+'</h3><p>'+blurbs[k]+'</p><small>2026 年秋 · '+notes[k][0]+' · #'+labels[k].join('  #')+'</small></div><img src="'+pics[k]+'" alt="">'
 $('#entries').append(a)
}
for(const c of ['全部',...new Set(keys.map(k=>notes[k][0]))]){
 const b=document.createElement('button');b.dataset.cat=c;b.textContent=c+' ('+keys.filter(k=>c==='全部'||notes[k][0]===c).length+')'
 b.onclick=()=>{cat=c;tag='';search()};$('.filters').append(b)
}
for(const t of new Set(Object.values(labels).flat())){
 const b=document.createElement('button');b.dataset.tag=t;b.textContent='#'+t
 b.onclick=()=>{tag=tag===t?'':t;cat='全部';search()};$('.tags').append(b)
}
box.oninput=search;$('#empty button').onclick=()=>{cat='全部';tag='';box.value='';search()};search()
function track(){
 $('header').classList.toggle('compact',scrollY>25)
 const cur=parts.filter(el=>el.getBoundingClientRect().top<innerHeight*.34).length-1
 document.querySelectorAll('#rail button').forEach((b,i)=>b.classList.toggle('current',i===Math.max(0,cur)))
}
function outline(){
 parts=Array.from(document.querySelectorAll('#reader h1,article h2,#motion,.lab'))
 for(const el of parts){
  const name=el.tagName==='H1'?'开篇':el.tagName==='H2'?el.textContent:el.id?'小车试跑':'交互实验'
  for(const parent of [$('#rail'),$('#chapters')]){
   const b=document.createElement('button');b.textContent=name
   b.onclick=()=>{$('#chapters').open=false;el.scrollIntoView({block:'start',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'})}
   parent.append(b)
  }
 }
}
window.addEventListener('scroll',track,{passive:true})
function route(){
 const k=location.hash.slice(1)||'home',i=keys.indexOf(k),read=i>=0
 fold(false);parts=[];$('#rail').replaceChildren();$('#rail').hidden=!read
 window.stopRover?.()
 const reader=$('#reader')
 reader.replaceChildren();reader.hidden=!read;$('#front').hidden=read
 document.title=(read?titles[k]:k==='archive'?'文章':'个人博客')+' – 许穆杨'
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash===(read||k==='archive'?'#archive':'#home')&&a.pathname===location.pathname))
 if(read){
  const next=keys[(i+1)%keys.length]
  reader.innerHTML='<h1>'+titles[k]+'</h1><div class="heading">2026 年秋 · <a href="#archive">'+notes[k][0]+'</a> · #'+labels[k].join('  #')+'</div><details id="chapters"><summary>目录</summary></details><article>'+blocks[k]+'</article><div class="pager"><a href="../portfolio/index.html#'+urls[k]+'">相关项目 ↗</a><a href="#'+next+'">下一篇　'+titles[next]+' →</a></div>'
  const title=reader.querySelector('h1')
  if(titles[k].includes('，'))title.innerHTML=titles[k].split('，').map((t,j)=>'<span>'+t+(j?'':'，')+'</span>').join('')
  outline();labs[k]($('#reader .lab'))
  if(k==='turn')window.rover?.($('#motion'))
  reader.querySelectorAll('.preset').forEach(b=>b.onclick=()=>{
   const motion=b.hasAttribute('data-shift')&&$('#motion input')
   const parent=motion?$('#motion'):$('.lab')
   const sliders=parent.querySelectorAll('input')
   sliders[0].value=b.dataset.local?3:b.dataset.shift
   sliders[1].value=b.dataset.local||4
   sliders[0].dispatchEvent(new Event('input'))
   if(motion)parent.querySelector('button').click()
   if(parent.getBoundingClientRect().bottom>innerHeight)parent.scrollIntoView({block:'center'})
  })
 }
 if(k==='archive')$('#notebook').scrollIntoView();else scrollTo(0,0)
 track()
}
document.addEventListener('click',e=>{
 const a=e.target.closest('a')
 if(a?.getAttribute('href')===location.hash&&['#home','#archive'].includes(location.hash)){
  e.preventDefault()
  if(location.hash==='#archive')$('#notebook').scrollIntoView()
  else scrollTo(0,0)
 }
})
history.scrollRestoration='manual';window.onhashchange=route;route()

