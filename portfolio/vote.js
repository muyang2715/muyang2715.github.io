function vote(){
 const el=q('#vote')
 el.innerHTML='<h3>窗口放行模拟</h3><p class="note">根据板二源码复现判定规则。前四帧均为空闲，选择第五帧。</p><div class="controls"></div><output aria-live="polite"></output>'
 for(const [state,msg] of [['空闲','5 / 5　允许放行。末两帧一致，没有状态冲突。'],['忙碌','4 / 5　暂缓放行。新一帧与旧状态冲突，多数票失效。'],['未知','4 / 5　继续采样。票数足够，但末两帧没有共同确认。']]){
  const b=document.createElement('button');b.textContent=state
  b.onclick=()=>{el.querySelectorAll('button').forEach(o=>o.setAttribute('aria-pressed',o===b));el.querySelector('output').textContent=msg}
  el.querySelector('.controls').append(b)
 }
 el.querySelectorAll('button')[1].click()
 el.insertAdjacentHTML('beforeend','<p class="note">放行条件包括至少 3 票、占总帧数至少 70%、最后两帧与多数结果一致，且没有相互冲突的有效状态。</p>')
}
