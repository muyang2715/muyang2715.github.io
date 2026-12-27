const $=s=>document.querySelector(s)

function slider(label,v,min,max,step=1){
 return '<label class="param"><span>'+label+'</span><input type="range" min="'+min+'" max="'+max+'" step="'+step+'" value="'+v+'"><output></output></label>'
}
function drive(target,full){
 const el=document.createElement('div');el.className='sim';target.append(el)
 el.innerHTML=`<svg class="diagram" viewBox="0 0 540 254" role="img" aria-label="小车通过狭窄入口的俯视几何示意">
 <defs>
 <pattern id="grid" width="18" height="18" patternUnits="userSpaceOnUse"><path d="M18 0H0V18" fill="none" stroke="#c7d5ef" stroke-width=".85"/></pattern>
 <pattern id="hatch" width="7" height="7" patternUnits="userSpaceOnUse" patternTransform="rotate(35)"><path d="M0 0V7" stroke="#9baccb" stroke-width="2"/></pattern>
 <marker id="tip" markerWidth="7" markerHeight="7" refX="5" refY="3" orient="auto"><path d="M0 0L6 3 0 6Z" fill="#2851c8"/></marker>
 </defs>
 <rect width="540" height="254" rx="10" fill="url(#grid)"/>
 <g font-family="Consolas,monospace" font-size="14" fill="#526e9f"><text x="14" y="26">B / 起点</text><text x="463" y="26">C / 入口</text></g>
 <path d="M12 127H525" stroke="#899cbe" stroke-dasharray="6 6" stroke-width="1.7"/>
 <g stroke="#667ca4" stroke-width="1.6" fill="url(#hatch)"><path d="M402 12H438V61H402Z M402 193H438V242H402Z"/></g>
 <path d="M400 61H440M400 193H440" stroke="#233c72" stroke-width="4"/>
 <path class="corridor" stroke="#3863da" opacity=".12" fill="none"/>
 <path class="route" stroke="#2851c8" stroke-width="3" marker-end="url(#tip)" stroke-dasharray="9 5"/>
 <circle class="bound" cx="420" r="26.4" fill="#ffffffb8" stroke="#2851c8" stroke-width="2.2"/>
 <circle class="center" cx="420" r="4" fill="#2851c8"/>
 <g class="robot" stroke="#162e5d" stroke-width="2.3" stroke-linejoin="round">
 <rect x="-50" y="-29" width="107" height="64" rx="13" fill="#23375a" opacity=".13" transform="translate(2,4)" stroke="none"/>
 <path d="M-40-23H39M-40 23H39" stroke-width="14"/>
 <g fill="#253c65">${[-45,15].map(x=>[-36,20].map(y=>`<rect x="${x}" y="${y}" width="32" height="16" rx="4"/>`+Array.from({length:5},(_,k)=>`<path d="M${x+5+k*5} ${y+2}v12" stroke="#a8b9da" stroke-width="1.6"/>`).join('')).join('')).join('')}</g>
 <path d="M-51-16L-42-25H39L53-12V12L39 25H-42L-51 16Z" fill="#fff"/>
 <rect x="-43" y="-18" width="49" height="36" rx="6" fill="#f58b4a"/>
 <path d="M-36-10V10M-30-10V10M-24-10V10" stroke="#a94c26"/>
 <circle cx="14" r="17" fill="#d3dff6"/><circle cx="14" r="10" fill="#3358ba"/><circle cx="14" r="4" fill="white"/>
 <path d="M36-9L44 0 36 9" fill="none"/><path d="M-50 0H-67" stroke-width="4"/><circle cx="-67" r="3" fill="#ff894b"/>
 </g>
 <g fill="#345394" font-family="Consolas,monospace" font-size="14"><text x="15" y="237">俯视示意 / 非实测轨迹</text><text x="310" y="237">1.5 m</text></g>
 </svg>`+slider('起点偏移',0,-22,22)+(full?slider('航向偏差',4,-8,8,.5):'')+'<div class="result" aria-live="polite"></div>'
 const inputs=el.querySelectorAll('input')
 function draw(){
  const offset=Number(inputs[0].value),angle=inputs[1]?Number(inputs[1].value):4
  const end=offset+150*Math.tan(angle*Math.PI/180),gap=18-Math.abs(end),y=127+offset*2.2,z=127+end*2.2
  const attr=(s,k,v)=>el.querySelector(s).setAttribute(k,v)
  inputs.forEach((e,i)=>e.nextElementSibling.value=(Number(e.value)>0?'+':'')+e.value+(i?'°':' cm'))
  attr('.robot','transform','translate(90 '+y+') rotate('+angle+') scale(.72)')
  attr('.route','d','M130 '+(y+(z-y)*40/330)+'L504 '+(z+(z-y)*84/330))
  attr('.corridor','d','M90 '+y+'L420 '+z);attr('.corridor','stroke-width',52.8)
  for(const c of ['.bound','.center'])attr(c,'cy',z)
  attr('.bound','stroke',gap<0?'#da5325':'#2851c8')
  const out=el.querySelector('.result');out.classList.toggle('warn',gap<0)
  out.textContent=(gap<0?'超出边界 ':'入口余量 ')+Math.abs(gap).toFixed(1)+' cm　·　航向偏差 '+angle+'°'
 }
 inputs.forEach(e=>e.oninput=draw);draw()
}
function mapLab(el){
 el.innerHTML='<b>同一张地图，三段实测距离</b>'+slider('地图比例误差',3,-6,6)+slider('C 点局部偏差',0,-25,25)+'<div class="bars"></div><p class="micro">教学示例。线段表示测量误差，零点在中间。</p>'
 const [scale,local]=el.querySelectorAll('input')
 function refresh(){
  scale.nextElementSibling.value=scale.value+'%';local.nextElementSibling.value=local.value+' cm'
  el.querySelector('.bars').innerHTML=[2,4,6].map((d,i)=>{
   const err=d*Number(scale.value)+(i===2?Number(local.value):0)
   return '<div class="param"><span>'+['A','B','C'][i]+' · '+d+' m</span><div style="flex:1;background:linear-gradient(90deg,#dce4f8 49.6%,#566789 50%,#dce4f8 50.4%);padding:6px 0"><div style="height:9px;background:'+(err<0?'#d46a3f':'#284dc3')+';margin-left:'+(50+Math.min(err,0)*.8)+'%;width:'+Math.abs(err)*.8+'%"></div></div><output>'+err+' cm</output></div>'
  }).join('')
 }
 scale.oninput=local.oninput=refresh;refresh()
}
function toggleLab(el,labels,render){
 el.innerHTML='<div class="choices"></div><div class="output" aria-live="polite"></div>'
 labels.forEach((name,i)=>{
  const btn=document.createElement('button');btn.textContent=name;el.querySelector('.choices').append(btn)
  btn.onclick=()=>{el.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===btn));el.querySelector('.output').innerHTML=render(i)}
 })
 el.querySelector('button').click()
}
function eegLab(el){
 toggleLab(el,['按片段划分','按受试者划分'],i=>{
 const rows=i?[['A1','A2','A3','B1','B2','B3'],['C1','C2','C3']]:[['A1','A2','B1','B2','C1','C2'],['A3','B3','C3']]
 const both=new Set(rows[0].map(s=>s[0]).filter(x=>rows[1].some(s=>s[0]===x)))
 return rows.map((row,k)=>'<div class="group"><b>'+(k?'测试集':'训练集')+'</b><div class="tiles">'+row.map(s=>'<span class="'+(both.has(s[0])?'overlap':'')+'">'+s+'</span>').join('')+'</div></div>').join('')+'<div class="result '+(i?'':'warn')+'">两组名单重叠 '+both.size+' 人</div><div class="micro">字母代表受试者，数字代表片段。这里用的是虚构样本。</div>'
 })
}
function evidenceLab(el){
 toggleLab(el,['样机照片','连续演示','临床效果'],i=>[
 '照片能说明设备的外形和可见部件，无法判断一次训练是否由使用者的脑电触发。',
 '连续拍摄屏幕提示和手套动作，能说明两件事发生的顺序。要证明触发来自脑电，还需要对齐信号、判定与执行日志。',
 '单次演示无法判断临床效果。在缺少对应研究证据时，只描述原型功能和预期应用场景。'
 ][i])
}
