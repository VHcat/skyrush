const screenRoot=document.querySelector('#screen'), panel=document.querySelector('#panel'), notice=document.querySelector('#notice')
const skills=[['相位护盾','4 秒免撞击',0],['超频推进','4 秒极速飞行',95],['引力场','4 秒全屏收币',140]]
const parts=[['磁吸翼','拾取范围 +0.32 格',60],['复合外壳',`血量 +${armorUnit}`,85],['涡轮','巡航 +4 m/s',110]]
const modes={tour:'冒险远征',race:'人机竞速',daily:'每日逐影',practice:'训练场',custom:'创造模式'}
const defaults={money:500,bank:0,interest:0,levels:[1,1,1,1],compact:false,since:Date.now(),fuelAt:Date.now(),fuel:[60,null,null,null],model:0,skill:0,part:-1,skills:[0],parts:[],up:[0,0,0],track:[],sound:true,music:true,trail:true,log:{streak:0,stars:0,badges:[]},wins:0}
let save={...defaults},audio,noticeTimer,active=''
try{Object.assign(save,JSON.parse(localStorage.getItem('sky-rush-v1')))}catch{}
function persist(){
  try{localStorage.setItem('sky-rush-v1',JSON.stringify(save))}catch{toast('浏览器未允许存档，本次进度仅在当前页面有效')}
}
const bankPeriod=600000
const tiers=[[1000000,500000],[100000,10000],[10000,1000],[1000,100]]
const interestFor=balance=>tiers.find(([minimum])=>balance>=minimum)?.[1]??0
function refresh(){
  const now=Date.now(),minutes=Math.floor((now-save.fuelAt)/60000),periods=Math.floor((now-save.since)/bankPeriod)
  if(minutes>0){
    save.fuel=save.fuel.map((fuel,index)=>fuel===null?null:Math.min(planes[index].tank,fuel+minutes))
    save.fuelAt+=minutes*60000
  }
  if(periods>0){
    save.interest+=interestFor(save.bank)*Math.min(36,periods)
    save.since+=periods*bankPeriod
  }
  if(minutes>0||periods>0)persist()
}
function toast(text){
  if(panel.open)panel.append(notice)
  else document.body.append(notice)
  notice.textContent=text
  clearTimeout(noticeTimer)
  noticeTimer=setTimeout(()=>notice.textContent='',2400)
}
function tone(hz=430){
  if(!save.sound||!window.AudioContext)return
  audio??=new AudioContext()
  const wave=audio.createOscillator(),volume=audio.createGain()
  wave.type='triangle';wave.frequency.value=hz;volume.gain.value=.12
  volume.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.14)
  wave.connect(volume).connect(audio.destination);wave.start();wave.stop(audio.currentTime+.15)
}
const paths={
  journal:'M4 2h16v14l-8 6-8-6zm8 2-2 4-4 .7 3 3-.7 4.3 3.7-2 3.7 2-.7-4.3 3-3-4-.7z',
  daily:'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20m0 2a8 8 0 1 0 0 16 8 8 0 1 0 0-16m-1 1h2v6l4 3-1.5 2-4.5-4z',
  logo:'M0 4h24L10 22l-2-6 6-7H4zm1 7h10l-4 5H5z',
  home:'M2 11 12 2l10 9h-3v10h-5v-7h-4v7H5V11z',
  hangar:'M11 2h2l1 7 8 5v3l-8-3v5l3 2v2l-5-1-5 1v-2l3-2v-5l-8 3v-3l8-5z',
  shop:'M4 3h16l3 7-2 2v9H3v-9l-2-2zm2 10v5h7v-5z',
  bank:'M1 8l11-6 11 6v2H1zm3 4h3v7H4zm7 0h3v7h-3zm7 0h3v7h-3zM2 20h20v2H2z',
  tour:'M1 12 23 1 12 23l-2-9L20 4 8 12zm2 3h4l-6 7zm6 2v3l-5 3z',
  race:'M2 2h2v21H2zM5 3h17v13H5zM6 4v3.6h3.75V4zm7.5 0v3.6h3.75V4zm-3.75 3.6v3.8h3.75V7.6zm7.5 0v3.8H21V7.6zM6 11.4V15h3.75v-3.6zm7.5 0V15h3.75v-3.6z',
  practice:'M12 0 23 6v12l-11 6-11-6V6zm0 2.6L3.3 7.3v9.4l8.7 4.7 8.7-4.7V7.3zM5 9l7-4 7 4-7 4zm0 2.4 6 3.4V19l-6-3.4zm14 0v4.2L13 19v-4.2z',
  custom:'M2 16 15 3l6 6L8 22H2zm2 0v4h4zm13-15q2-2 4 0l2 2q2 2 0 4l-1 1-6-6zM13 22l10-10v10zm5-2h3v-3z',
  coin:'M12 1a11 11 0 1 0 0 22 11 11 0 1 0 0-22m0 2a9 9 0 1 0 0 18 9 9 0 1 0 0-18m0 1a8 8 0 1 0 0 16 8 8 0 1 0 0-16m0 2-1.8 4.2L6 12l4.2 1.8L12 18l1.8-4.2L18 12l-4.2-1.8z',
  fuel:'M3 2h12v19H2v-2h1zm3 3v6h6V5zm10 5h2v7h2V9l-3-4 1-2 5 6v9l-2 2h-3l-2-2z',
  sound:'M2 9h4l7-6v18l-7-6H2zm14-2 3 3v4l-3 3zm3-4 4 5v8l-4 5v-4l2-3v-4l-2-3z',
  mute:'M2 9h4l7-6v18l-7-6H2zm13 1 2-2 2 2 2-2 2 2-2 2 2 2-2 2-2-2-2 2-2-2 2-2z',
  arrow:'M7 4h4l8 8-8 8H7l8-8z'
}
const icon=name=>`<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="${paths[name]}"/></svg>`
const button=(label,action,value='',extra='')=>`<button data-action="${action}" data-value="${value}" ${extra}>${label}</button>`
const tabs={home:'大厅',hangar:'机库',shop:'商店',bank:'银行',journal:'日志'}
function lobby(){
  screenRoot.innerHTML=`<header><strong class="brand">${icon('logo')}SKYRUSH</strong><nav>${Object.entries(tabs).map(([key,label])=>button(icon(key)+`<span>${label}</span>`,key,'',`aria-label="${label}" class="${key===active||!active&&key==='home'?'active':''}"`)).join('')}</nav>
  <div class="resources"><b>${icon('coin')}${save.money}</b><b>${icon('fuel')}${save.fuel[save.model]}/${planes[save.model].tank}</b>${button(icon(save.sound?'sound':'mute'),'audio','','aria-label="音效"')}</div></header>
  <section class="hero"><h1>SKY<em>RUSH</em></h1><p>云 端 疾 驰</p><div class="modes">${Object.entries(modes).map(([key,name])=>button(`${icon(key)}<span>${name}</span><i>${icon('arrow')}${icon('arrow')}</i>`,key==='custom'?'edit':key==='daily'?'daily':key==='tour'&&!save.briefed?'brief':'start',key)).join('')}</div></section>
  <footer><small>${matchMedia('(pointer: coarse)').matches?'滑动飞行 · 轻触发动技能':'<kbd>WASD</kbd> 飞行　 <kbd>空格</kbd> 技能　 <kbd>Shift</kbd> 爆发　 <kbd>ESC</kbd> 暂停'}</small>${button(`${preview(save.model)}<small>Lv.${save.levels[save.model]}</small><b>${planes[save.model].name}</b>${icon('arrow')}`,'hangar','','class="craft"')}</footer>`
}
function preview(model){
  return `<i aria-hidden="true" class="preview model-${model}"></i>`
}
function home(){run=null;active='';panel.close();refresh();resize();lobby()}
function modal(title,subtitle,html,close=true){
  held.clear();drag=null
  panel.innerHTML=`<h2>${title}</h2>${close?button('×','home','','class="close" aria-label="关闭"'):''}<p>${subtitle}</p><div class="content">${html}</div>`
  if(!panel.open)panel.showModal()
  panel.scrollTop=0
}
const row=(label,desc,control)=>`<div class="row"><span>${label}<small>${desc}</small></span>${control}</div>`
function openPanel(name,message=''){
  run=null;active=name;refresh();resize();lobby()
  const current=save.model,plane=planes[current],missing=plane.tank-save.fuel[current]
  let html='',info=`余额 ${save.money} 金币`
  if(name==='hangar'){
    info+=' · 远征和竞速每次消耗 10 燃油'
    html=row(`${plane.name} · ${save.fuel[current]}/${plane.tank}`,'每分钟恢复 1 燃油',button(missing?`加满 · ${missing} 金币`:'已加满','fuel','',missing?'':'disabled'))
    html+=fleetPanel()
    html+='<h3>全机型升级</h3>'+['引擎 · 巡航 +2 m/s',`机身 · 血量 +${armorUnit}`,'芯片 · 冷却 −1 秒'].map((label,index)=>row(label,`等级 ${save.up[index]}/4`,button(save.up[index]===4?'已满级':`${(save.up[index]+1)*50} 金币`,'up',index,save.up[index]===4?'disabled':''))).join('')
  }else if(name==='shop'){
    info+=' · 技能和零件各装配一件'
    for(const [key,list,title] of [['skill',skills,'主动技能'],['part',parts,'被动零件']]){
      html+=`<h3>${title}</h3>`+list.map(([label,description,price],index)=>row(label,description,button(save[key]===index?'已装配':save[key+'s'].includes(index)?'装配':`${price} 金币`,key,index,save[key]===index?'disabled':''))).join('')
    }
  }else{
    info+=` · 存款 ${save.bank} 金币`
    html=row(`每 10 分钟 +${interestFor(save.bank)} 金币`,'<span id="interest"></span>',button('结算利息','claim'))
    html+='<input aria-label="交易金额" id="amount" type="number" min="1" step="1" placeholder="输入金币数量">'+button('存入','deposit')+button('取出','withdraw')
    html+='<h3>存款门槛 / 每期利息</h3>'+tiers.map(([minimum,amount])=>`<div class="tier ${interestFor(save.bank)===amount?'sonic':''}">${minimum.toLocaleString()}<b>+${amount.toLocaleString()}</b></div>`).reverse().join('')
    html+='<small>存款满 1,000 开始计息。存取后重新计时，已产生的利息保留。离线最多计 36 期，结算后转入钱包。</small>'
  }
  modal(tabs[name],message||info,html)
  if(name==='bank')updateBank()
}
function updateBank(){
  refresh()
  const minutes=Math.ceil((save.since+bankPeriod-Date.now())/60000)
  panel.querySelector('#interest').textContent=`待领 ${save.interest} · ${interestFor(save.bank)?minutes+' 分钟后计息':'未达门槛'}`
  panel.querySelector('[data-action="claim"]').disabled=!save.interest
}
setInterval(()=>{if(panel.open&&panel.querySelector('#interest'))updateBank()},1000)
function trade(action,index){
  let cost=0,feedback=''
  if(action==='deposit'||action==='withdraw'){
    const amount=Number(document.querySelector('#amount').value)
    if(!Number.isSafeInteger(amount)||amount<=0)return openPanel('bank','请输入正整数')
    cost=action==='deposit'?amount:-amount
    if(save.bank+cost<0)return openPanel('bank','存款不足')
  }else if(action==='level'){
    if(save.fuel[index]==null||save.levels[index]>=maxLevel)return
    cost=levelCost(save.levels[index])
  }else if(action==='claim')cost=-save.interest
  else if(action==='plane')cost=save.fuel[index]===null?planes[index].cost:0
  else if(action==='fuel')cost=planes[save.model].tank-save.fuel[save.model]
  else if(action==='up')cost=(save.up[index]+1)*50
  else if(!save[action+'s'].includes(index))cost=(action==='skill'?skills:parts)[index][2]
  if(save.money<cost)return toast(`还差 ${cost-save.money} 金币，参加远征或竞速赚取金币`)
  save.money-=cost
  if(action==='plane'){save.model=index;save.fuel[index]??=planes[index].tank}
  else if(action==='level'){
    const level=++save.levels[index],plane=planes[index]
    const unlocked=plane.stats(level-1).speed<sonicSpeed&&plane.stats(level).speed>=sonicSpeed
    feedback=`${plane.name} Lv.${level}${unlocked?' · 解锁音爆尾焰！':''}`
  }
  else if(action==='claim')save.interest=0
  else if(action==='fuel')save.fuel[save.model]=planes[save.model].tank
  else if(action==='up')save.up[index]++
  else if(action==='deposit'||action==='withdraw'){save.bank+=cost;save.since=Date.now()}
  else{save[action]=index;if(cost)save[action+'s'].push(index)}
  persist();const scroll=panel.scrollTop;openPanel(active);panel.scrollTop=scroll
  if(feedback)toast(feedback)
}
const raceControls={freeze:'冻结',strike:'打击'}
const coarsePointer=matchMedia('(pointer: coarse)')
function hud(){
  panel.close();drag=null;held.clear()
  screenRoot.innerHTML=`<div class="hud"><b>${run.mode==='tour'?`<em>0${run.stage+1} / 05</em> ${sectors[run.stage]}`:modes[run.mode]}</b><progress max="${run.length}" value="0"></progress>${button('Ⅱ','pause','','aria-label="暂停"')}</div>
    <div class="stats"></div><div class="chain"></div><div class="guidance"></div><div class="center"></div>
    <div class="feedback"></div>${button('','skillUse','','class="skill"')}${button('','burst','','class="burst"')}
    ${run.charges?Object.keys(raceControls).filter(action=>run.charges[action]).map(action=>button('',action,'','class="race-control"')).join(''):''}`
}
function flightHint(){
  if(run.count>0)return run.event||(run.charges?'技能自动锁定最靠前的对手':'方向键或滑动换位 · 点击技能或按空格')
  const next=run.route.find(item=>item.distance>run.distance)
  if(!next)return run.distance+150<run.length?'自由飞行':'终点在前方'
  const star=next.fork!==undefined
  const target=star&&run.aimLane===next.fork?next.fork:next.lane
  const across=Math.sign(target-run.aimLane)
  const vertical=Math.sign(next.level-run.aimLevel)
  const arrow=['↖','↑','↗','←','✓','→','↙','↓','↘'][4+across-vertical*3]
  let label=types[next.type]
  if(next.upcoming)label=next.upcoming==='towers'?'前方塔阵':'前方岩带'
  if(next.gate)label=next.gate==='towers'?'飞越塔阵':'下穿岩带'
  if(star)return `${arrow}　${['低空','中空','高空'][next.level+1]} · 金币 ${next.lane+3} 列 / ★ ${next.fork+3} 列 · ${Math.ceil(next.distance-run.distance)} m`
  return `${arrow}　${label} · ${['低空','中空','高空'][next.level+1]} · 第 ${next.lane+3} 列 · ${Math.ceil(next.distance-run.distance)} m`
}
function setReadout(element,text){
  if(element.textContent!==text)element.textContent=text
}
function updateHud(){
  screenRoot.querySelector('progress').value=run.distance
  const score=run.daily?daily.status():run.paid?'● '+run.earned:`拾取 ${run.picked} · 碰撞 ${run.crashes}`
  const armor=run.mode==='practice'?'∞':run.armor
  setReadout(screenRoot.querySelector('.stats'),`♥ ${armor}　${Math.round(run.velocity)} m/s　${score} ${run.mode==='race'?`第 ${rank()}/4 名`:''} ${run.burst?'爆发':run.slow?'减速':run.boost?'加速':run.magnet?'磁吸':run.inv?'护盾':''}`)
  setReadout(screenRoot.querySelector('.center'),run.count>0?String(Math.ceil(run.count)):'')
  const hint=flightHint(),guide=screenRoot.querySelector('.guidance')
  if(guide.textContent!==hint){
    guide.textContent=hint
    guide.classList.toggle('fork',hint.includes('★'))
    guide.classList.toggle('aligned',hint.startsWith('✓'))
    guide.classList.toggle('warning',/塔阵|岩带/.test(hint))
  }
  const trigger=screenRoot.querySelector('.skill')
  trigger.classList.toggle('charging',run.cool>0)
  setReadout(trigger,run.cool>0?`${Math.ceil(run.cool)} s`:skills[run.skill][0])
  const energy=screenRoot.querySelector('.burst')
  const ready=run.charge>=100&&!run.burst
  energy.classList.toggle('ready',ready)
  const filled=(run.burst?Math.ceil(run.burst*25):run.charge)+'%'
  if(energy.style.getPropertyValue('--filled')!==filled)energy.style.setProperty('--filled',filled)
  setReadout(energy,run.burst?'爆发 '+run.burst.toFixed(1)+'s':ready?'星能爆发':'星能 '+run.charge+'%')
  const stars=run.mode==='tour'?'★ '+run.stars+' / 15　':''
  setReadout(screenRoot.querySelector('.chain'),stars+run.streak+' 连击')
  setReadout(screenRoot.querySelector('.feedback'),run.feedback>0?run.message:'')
  if(run.charges){
    for(const action in raceControls){
      const control=screenRoot.querySelector(`[data-action="${action}"]`)
      if(!control)continue
      const disabled=run.count>0||!run.charges[action]
      if(control.disabled!==disabled)control.disabled=disabled
      const key=run.touch||coarsePointer.matches?'':action==='freeze'?'Q ':'E '
      setReadout(control,`${key}${raceControls[action]} ×${run.charges[action]}`)
    }
  }
}
function pause(){
  if(!run||run.paused)return
  run.paused=true
  const plan=run.mode==='tour'?`<p>★ 星标 ${run.stars}/15 · 收集 10 枚并通关解锁尾焰<br>${run.event}<br>${voyage.describe()}</p>`:run.charges?`<p>自动锁定最靠前且未冲线的对手。<br>Q 冻结 2 秒 · 剩余 ${run.charges.freeze} 次<br>E 打击扣除 ${run.attack} 血量并减速 · 剩余 ${run.charges.strike} 次</p>`:''
  modal('暂停飞行','方向键 / WASD / 滑动移动，空格使用技能。星能充满后按 Shift 或点击释放。青环加速，红环减速，绿十字维修。高塔可从上方飞越。',plan+button('继续飞行','resume')+musicButton()+button('结束并返回大厅','home'),false)
}
function resume(){panel.close();run.paused=false;last=performance.now()}
function flightButton(action){
  if(action==='skillUse')skill()
  if(action==='burst')burst()
  if(Object.hasOwn(raceControls,action))raceSkill(action)
}
document.addEventListener('click',event=>{
  const target=event.target.closest('[data-action]')
  if(!target)return
  const {action,value}=target.dataset
  if(action==='skillUse'||action==='burst'||Object.hasOwn(raceControls,action)){
    if(event.detail===0)flightButton(action)
    return
  }
  if(save.music)soundtrack.unlock()
  refresh();tone()
  if(action==='home')home()
  else if(action==='journal')journal()
  else if(action==='layout'){save.compact=!save.compact;persist();openPanel('hangar')}
  else if(action==='brief')briefing()
  else if(action==='daily')daily.open()
  else if(action==='trail'){save.trail=!save.trail;persist();journal()}
  else if(action==='music'){
    save.music=!save.music
    if(save.music)soundtrack.unlock()
    else soundtrack.stop()
    persist()
    target.textContent=save.music?'飞行配乐 · 开':'飞行配乐 · 关'
  }
  else if(action in tabs)openPanel(action)
  else if(action==='start'){
    if(value==='tour')save.briefed=true
    panel.close();start(value)
  }
  else if(action==='audio'){save.sound=!save.sound;persist();lobby()}
  else if(action==='edit'){run=null;resize();lobby();edit()}
  else if(action==='pause')pause()
  else if(action==='resume')resume()
  else trade(action,+value)
})
panel.oncancel=event=>{event.preventDefault();if(!run)home();else if(panel.querySelector('[data-action="resume"]'))resume()}
window.onkeydown=event=>{
  if(!run||run.paused)return
  if(event.key==='Escape'){event.preventDefault();pause()}
  else if(event.key==='Shift'){if(!event.repeat)burst()}
  else if(event.code==='KeyQ'||event.code==='KeyE'){if(!event.repeat)raceSkill(event.code==='KeyQ'?'freeze':'strike')}
  else if(event.code==='Space'){event.preventDefault();if(!event.repeat)skill()}
  else{
    const key=event.key.toLowerCase()
    if(!Object.hasOwn(directions,key)||event.repeat||drag)return
    event.preventDefault()
    run.touch=false
    steer(key)
    held.set(key,run.time+.4)
  }
}
window.onkeyup=event=>held.delete(event.key.toLowerCase())
window.onblur=pause
document.onvisibilitychange=()=>{if(document.hidden){pause();soundtrack.stop()}}
function swipeAxis(start,spacing){
  return {start,spacing,peak:start,direction:0,next:start,threshold:clamp(spacing*.16,9,14)}
}
function swipeTarget(axis,position,current,target,bound){
  const movement=position-axis.peak
  if(!movement)return target
  const direction=Math.sign(movement)
  let steps=0
  if(direction!==axis.direction){
    if(Math.abs(movement)<axis.threshold)return target
    target=direction>0?Math.max(target,Math.floor(current)):Math.min(target,Math.ceil(current))
    axis.direction=direction
    axis.next=axis.peak+direction*axis.spacing*1.5
    steps=1
  }
  axis.peak=position
  const beyond=(position-axis.next)*direction
  if(beyond>=0){
    const extra=1+Math.floor(beyond/axis.spacing)
    steps+=extra
    axis.next+=extra*direction*axis.spacing
  }
  return clamp(target+steps*direction,-bound,bound)
}
window.onpointerdown=event=>{
  if(!run||run.paused||event.button!==0)return
  const control=event.target.closest('button')
  if(control)return flightButton(control.dataset.action)
  if(drag||event.target!==world)return
  held.clear()
  run.touch=event.pointerType==='touch'||event.pointerType==='pen'
  drag={
    id:event.pointerId,startLane:run.aimLane,startLevel:run.aimLevel,
    horizontal:swipeAxis(event.clientX,Math.min(innerWidth/6,100)),
    vertical:swipeAxis(-event.clientY,Math.min(innerHeight/8,90))
  }
  if(event.isTrusted)world.setPointerCapture(event.pointerId)
}
function movePointer(event){
  if(drag?.id!==event.pointerId)return
  const {horizontal,vertical}=drag
  if(run.touch){
    run.aimLane=swipeTarget(horizontal,event.clientX,run.lane,run.aimLane,2)
    run.aimLevel=swipeTarget(vertical,-event.clientY,run.level,run.aimLevel,1)
  }else{
    run.aimLane=clamp(drag.startLane+Math.round((event.clientX-horizontal.start)/horizontal.spacing),-2,2)
    run.aimLevel=clamp(drag.startLevel+Math.round((-event.clientY-vertical.start)/vertical.spacing),-1,1)
  }
}
window.onpointermove=movePointer
window.onpointerup=event=>{
  if(drag?.id!==event.pointerId)return
  movePointer(event)
  drag=null
}
window.onpointercancel=world.onlostpointercapture=event=>{if(drag?.id===event.pointerId)drag=null}
window.onresize=resize
setInterval(()=>{refresh();if(!run&&!panel.open)lobby()},30000)
home();requestAnimationFrame(frame)
