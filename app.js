const screenRoot=document.querySelector('#screen'), panel=document.querySelector('#panel'), notice=document.querySelector('#notice')
const planes=[
  {name:'赤燕',speed:43,armor:4,value:1,tank:60,cost:0},
  {name:'青隼',speed:55,armor:3,value:1,tank:70,cost:240},
  {name:'夜鲸',speed:41,armor:7,value:1,tank:100,cost:350},
  {name:'金羽',speed:49,armor:4,value:1.7,tank:80,cost:520}
]
const skills=[['相位护盾','4 秒免撞击',0],['超频推进','4 秒极速飞行',95],['引力场','4 秒全屏收币',140]]
const parts=[['磁吸翼','拾取范围 +0.32 格',60],['复合外壳','装甲 +1',85],['涡轮','速度 +4',110]]
const modes={tour:'冒险远征',race:'人机竞速',practice:'训练场',custom:'创造模式'}
const defaults={money:60,bank:0,since:Date.now(),fuelAt:Date.now(),fuel:[60,null,null,null],model:0,skill:0,part:-1,skills:[0],parts:[],up:[0,0,0],track:[],sound:true,wins:0}
let save={...defaults},audio,noticeTimer,active=''
try{Object.assign(save,JSON.parse(localStorage.getItem('sky-rush-v1')))}catch{}
function persist(){
  try{localStorage.setItem('sky-rush-v1',JSON.stringify(save))}catch{toast('浏览器未允许存档，本次进度仅在当前页面有效')}
}
function refresh(){
  const now=Date.now(),minutes=Math.floor((now-save.fuelAt)/60000),periods=Math.floor((now-save.since)/600000)
  if(minutes>0){
    save.fuel=save.fuel.map((fuel,index)=>fuel===null?null:Math.min(planes[index].tank,fuel+minutes))
    save.fuelAt+=minutes*60000
  }
  if(periods>0){
    save.bank+=Math.floor(save.bank*.02)*Math.min(36,periods)
    save.since+=periods*600000
  }
  if(minutes>0||periods>0)persist()
}
function toast(text){notice.textContent=text;clearTimeout(noticeTimer);noticeTimer=setTimeout(()=>notice.textContent='',2400)}
function tone(hz=430){
  if(!save.sound||!window.AudioContext)return
  audio??=new AudioContext()
  const wave=audio.createOscillator(),volume=audio.createGain()
  wave.type='triangle';wave.frequency.value=hz;volume.gain.value=.12
  volume.gain.exponentialRampToValueAtTime(.001,audio.currentTime+.14)
  wave.connect(volume).connect(audio.destination);wave.start();wave.stop(audio.currentTime+.15)
}
const paths={
  logo:'M1 4h22L10 21l-2-5 6-7H4zm0 7h9l-4 5H3z',
  home:'M2 11 12 2l10 9h-3v10h-5v-7h-4v7H5V11z',
  hangar:'M11 2h2l1 7 8 5v3l-8-3v5l3 2v2l-5-1-5 1v-2l3-2v-5l-8 3v-3l8-5z',
  shop:'M4 3h16l3 7-2 2v9H3v-9l-2-2zm2 10v5h7v-5z',
  bank:'M1 8l11-6 11 6v2H1zm3 4h3v7H4zm7 0h3v7h-3zm7 0h3v7h-3zM2 20h20v2H2z',
  tour:'M3 20 8 11l5 5zm5-11 8-6 6-1-1 6-6 8zm1 0L2 8l4-3h7zm6 6 1 7 3-4v-7z',
  race:'M3 2h2v20H3zm3 1h5v5H6zm5 5h5v5h-5zm5-5h5v5h-5zM6 13h5v4H6zm10 0h5v4h-5z',
  practice:'M10 1h4v4h-4zM1 10h4v4H1zm18 0h4v4h-4zm-9 9h4v4h-4zM3 12a9 9 0 1 0 18 0 9 9 0 1 0-18 0m3 0a6 6 0 1 1 12 0 6 6 0 1 1-12 0m4-2h4v4h-4z',
  custom:'M3 16 15 4l5 5L8 21H3zm14-14h3l3 3-2 3-5-5z',
  coin:'M7 2h10v2h3v3h2v10h-2v3h-3v2H7v-2H4v-3H2V7h2V4h3zm3 5v10h4V7z',
  fuel:'M3 2h12v19H2v-2h1zm3 3v6h6V5zm10 5h2v7h2V9l-3-4 1-2 5 6v9l-2 2h-3l-2-2z',
  sound:'M2 9h4l7-6v18l-7-6H2zm14-2 3 3v4l-3 3zm3-4 4 5v8l-4 5v-4l2-3v-4l-2-3z',
  mute:'M2 9h4l7-6v18l-7-6H2zm13 1 2-2 2 2 2-2 2 2-2 2 2 2-2 2-2-2-2 2-2-2 2-2z',
  arrow:'M7 4h4l8 8-8 8H7l8-8z'
}
const icon=name=>`<svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" fill-rule="evenodd" aria-hidden="true"><path d="${paths[name]}"/></svg>`
const button=(label,action,value='',extra='')=>`<button data-action="${action}" data-value="${value}" ${extra}>${label}</button>`
const tabs={home:'大厅',hangar:'机库',shop:'商店',bank:'银行'}
function lobby(){
  screenRoot.innerHTML=`<header><strong class="brand">${icon('logo')}SKYRUSH</strong><nav>${Object.entries(tabs).map(([key,label])=>button(icon(key)+`<span>${label}</span>`,key,'',`aria-label="${label}" class="${key===active||!active&&key==='home'?'active':''}"`)).join('')}</nav>
  <div class="resources"><b>${icon('coin')}${save.money}</b><b>${icon('fuel')}${save.fuel[save.model]}/${planes[save.model].tank}</b>${button(icon(save.sound?'sound':'mute'),'audio','','aria-label="音效"')}</div></header>
  <section class="hero"><h1>SKY<em>RUSH</em></h1><p>云 端 疾 驰</p><div class="modes">${Object.entries(modes).map(([key,name])=>button(`${icon(key)}<span>${name}</span><i>❯</i>`,key==='custom'?'edit':'start',key)).join('')}</div></section>
  <footer><small>${matchMedia('(pointer: coarse)').matches?'滑动飞行 · 轻触技能键发动技能':'WASD / 方向键 移动　 ·　 空格 技能　 ·　 ESC 暂停'}</small>${button(`<small>SR–0${save.model+1}</small><b>${planes[save.model].name}</b>${icon('arrow')}`,'hangar','','class="craft"')}</footer>`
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
    html+='<h3>选择飞机 · 基础属性</h3>'+planes.map((item,index)=>row(item.name,`速度 ${item.speed} / 装甲 ${item.armor} / 油箱 ${item.tank}`+(index===3?' / 额外金币':''),button(current===index?'使用中':save.fuel[index]===null?`${item.cost} 金币`:'驾驶','plane',index,current===index?'disabled':''))).join('')
    html+='<h3>全机型升级</h3>'+['引擎 · 速度 +2','机身 · 装甲 +1','芯片 · 冷却 −1 秒'].map((label,index)=>row(label,`等级 ${save.up[index]}/4`,button(save.up[index]===4?'已满级':`${(save.up[index]+1)*50} 金币`,'up',index,save.up[index]===4?'disabled':''))).join('')
  }else if(name==='shop'){
    info+=' · 技能和零件各装配一件'
    for(const [key,list,title] of [['skill',skills,'主动技能'],['part',parts,'被动零件']]){
      html+=`<h3>${title}</h3>`+list.map(([label,description,price],index)=>row(label,description,button(save[key]===index?'已装配':save[key+'s'].includes(index)?'装配':`${price} 金币`,key,index,save[key]===index?'disabled':''))).join('')
    }
  }else{
    info+=` · 存款 ${save.bank} 金币`
    html=`<h3>每 10 分钟 +${Math.floor(save.bank*.02)} 金币</h3><p>每期 2%，向下取整。离线按单利最多计 36 期，存取后重新计时。</p><input aria-label="交易金额" id="amount" type="number" min="1" step="1" placeholder="输入金币数量">`+button('存入','deposit')+button('取出','withdraw')
  }
  modal(tabs[name],message||info,html)
}
function trade(action,index){
  let cost=0
  if(action==='deposit'||action==='withdraw'){
    const amount=Number(document.querySelector('#amount').value)
    if(!Number.isSafeInteger(amount)||amount<=0)return openPanel('bank','请输入正整数')
    cost=action==='deposit'?amount:-amount
    if(save.bank+cost<0)return openPanel('bank','存款不足')
  }else if(action==='plane')cost=save.fuel[index]===null?planes[index].cost:0
  else if(action==='fuel')cost=planes[save.model].tank-save.fuel[save.model]
  else if(action==='up')cost=(save.up[index]+1)*50
  else if(!save[action+'s'].includes(index))cost=(action==='skill'?skills:parts)[index][2]
  if(save.money<cost)return openPanel(active,'金币不足，参加远征或竞速赚取金币')
  save.money-=cost
  if(action==='plane'){save.model=index;save.fuel[index]??=planes[index].tank}
  else if(action==='fuel')save.fuel[save.model]=planes[save.model].tank
  else if(action==='up')save.up[index]++
  else if(action==='deposit'||action==='withdraw'){save.bank+=cost;save.since=Date.now()}
  else{save[action]=index;if(cost)save[action+'s'].push(index)}
  persist();const scroll=panel.scrollTop;openPanel(active);panel.scrollTop=scroll
}
function hud(){
  panel.close();drag=null;held.clear()
  screenRoot.innerHTML=`<div class="hud"><b>${modes[run.mode]} ${run.mode==='tour'?`${run.stage+1}/5`:''}</b><progress max="${run.length}" value="0"></progress>${button('Ⅱ','pause','','aria-label="暂停"')}</div>
    <div class="stats"></div><div class="guidance"></div><div class="center"></div>${button('','skillUse','','class="skill"')}`
}
function flightHint(){
  if(run.count>0)return run.event||'方向键或滑动换位 · 点击技能或按空格'
  const next=run.route.find(item=>item.distance>run.distance)
  if(!next)return run.distance+150<run.length?'自由飞行':'终点在前方'
  const across=Math.sign(next.lane-run.aimLane)
  const vertical=Math.sign(next.level-run.aimLevel)
  const arrow=['↖','↑','↗','←','✓','→','↙','↓','↘'][4+across-vertical*3]
  let label=types[next.type]
  if(next.upcoming)label=next.upcoming==='towers'?'前方塔阵':'前方岩带'
  if(next.gate)label=next.gate==='towers'?'飞越塔阵':'下穿岩带'
  return `${arrow}　${label} · ${['低空','中空','高空'][next.level+1]} · 第 ${next.lane+3} 列 · ${Math.ceil(next.distance-run.distance)} m`
}
function updateHud(){
  screenRoot.querySelector('progress').value=run.distance
  const score=run.paid?'● '+run.earned:`拾取 ${run.picked} · 碰撞 ${run.crashes}`
  const armor=run.mode==='practice'?'∞':run.armor
  screenRoot.querySelector('.stats').textContent=`♥ ${armor}　${Math.round(run.velocity)} m/s　${score} ${run.mode==='race'?`第 ${rank()}/4 名`:''} ${run.slow?'减速':run.boost?'加速':run.magnet?'磁吸':run.inv?'护盾':''}`
  screenRoot.querySelector('.center').textContent=run.count>0?Math.ceil(run.count):''
  screenRoot.querySelector('.guidance').textContent=flightHint()
  screenRoot.querySelector('.skill').textContent=run.cool>0?`${Math.ceil(run.cool)} s`:skills[save.skill][0]
}
function pause(){
  if(!run||run.paused)return
  run.paused=true
  modal('暂停飞行','方向键 / WASD / 拖动移动，空格使用技能。青环加速，红环减速，绿十字维修。高塔可从上方飞越。',`<p>${run.perks.map(index=>perks[index]).join(' · ')}</p>`+button('继续飞行','resume')+button('结束并返回大厅','home'),false)
}
function resume(){panel.close();run.paused=false;last=performance.now()}
document.addEventListener('click',event=>{
  const target=event.target.closest('[data-action]')
  if(!target)return
  const {action,value}=target.dataset
  refresh();tone()
  if(action==='home')home()
  else if(action in tabs)openPanel(action)
  else if(action==='start'){panel.close();start(value)}
  else if(action==='audio'){save.sound=!save.sound;persist();lobby()}
  else if(action==='upgrade')upgrade(+value)
  else if(action==='edit'){run=null;resize();lobby();edit()}
  else if(action==='pause')pause()
  else if(action==='resume')resume()
  else if(action==='skillUse')skill()
  else trade(action,+value)
})
panel.oncancel=event=>{event.preventDefault();if(!run)home();else if(panel.querySelector('[data-action="resume"]'))resume()}
window.onkeydown=event=>{
  if(!run||run.paused)return
  if(event.key==='Escape'){event.preventDefault();pause()}
  else if(event.code==='Space'){event.preventDefault();if(!event.repeat)skill()}
  else{
    const key=event.key.toLowerCase()
    if(!Object.hasOwn(directions,key)||event.repeat||drag)return
    event.preventDefault()
    steer(key)
    held.set(key,run.time+.4)
  }
}
window.onkeyup=event=>held.delete(event.key.toLowerCase())
window.onblur=pause
document.onvisibilitychange=()=>{if(document.hidden)pause()}
window.onpointerdown=event=>{
  if(!run||run.paused||drag||event.target.closest('button'))return
  held.clear()
  drag={id:event.pointerId,left:event.clientX,top:event.clientY,startLane:run.aimLane,startLevel:run.aimLevel}
}
window.onpointermove=event=>{
  if(drag?.id!==event.pointerId)return
  const across=(event.clientX-drag.left)/Math.min(innerWidth/6,100)
  const vertical=(drag.top-event.clientY)/Math.min(innerHeight/8,90)
  run.aimLane=clamp(drag.startLane+Math.round(across),-2,2)
  run.aimLevel=clamp(drag.startLevel+Math.round(vertical),-1,1)
}
window.onpointercancel=window.onpointerup=event=>{if(drag?.id===event.pointerId)drag=null}
window.onresize=resize
setInterval(()=>{refresh();if(!run&&!panel.open)lobby()},30000)
home();requestAnimationFrame(frame)
