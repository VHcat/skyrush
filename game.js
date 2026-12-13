let run = null, drag = null, last = performance.now()
const held = new Map()
const directions = {
  arrowleft:[-1,0], arrowright:[1,0], arrowup:[0,1], arrowdown:[0,-1],
  a:[-1,0], d:[1,0], w:[0,1], s:[0,-1]
}
function steer(key) {
  const [across,vertical]=directions[key]
  run.aimLane=clamp(run.aimLane+across,-2,2)
  run.aimLevel=clamp(run.aimLevel+vertical,-1,1)
}
function movePlane(delta) {
  for(const [key,repeatAt] of held){
    if(run.time>=repeatAt){
      steer(key)
      held.set(key,run.time+.25)
    }
  }
  const response=Math.max(1,run.velocity/84)
  const across=delta*(run.touch?12:3.8*response)
  const climb=delta*(run.touch?12:3.2*response)
  const horizontal=clamp(run.aimLane-run.lane,-across,across)
  const vertical=clamp(run.aimLevel-run.level,-climb,climb)
  run.tilt+=(Math.sign(horizontal)-run.tilt)*Math.min(1,delta*(run.touch?22:10))
  run.lane+=horizontal
  run.level+=vertical
}
const types = ['金币','加速环','减速环','浮岩','高塔','移动岩','修复']
const colors = ['#ffd435','#31f9da','#ff467c','#dc5660','#fc7544','#bd64ff','#a1ff71']
function course(mode,stage,random=Math.random) {
  const pick=list=>list[Math.floor(random()*list.length)]
  if(mode==='custom')return save.track.map(([distance,lane,level,type])=>({distance,lane,level,type})).sort((first,second)=>first.distance-second.distance)
  const items=[]
  const gates=new Map()
  if(mode==='tour'&&stage>0){
    gates.set(pick([7,8,9]),'rocks')
    gates.set(pick([12,13,14,17,18,19]),'towers')
    gates.set(pick([22,23,24,27,28,29]),'rocks')
  }
  const forks=mode==='tour'?[0,10,20].map(offset=>{
    const steps=[2,3,4,6,7,8,9].map(step=>offset+step)
    return pick(steps.filter(step=>!gates.has(step)&&!gates.has(step+1)))
  }):[]
  let lane=0,level=0
  for(let step=1;step<=30;step++) {
    const distance=step*42
    const gate=gates.get(step)
    if(!forks.includes(step))lane=clamp(lane+pick([-1,0,1]),-2,2)
    level=clamp(level+pick([-1,0,1]),-1,1)
    if(gates.has(step+1))level=0
    if(gate)level=gate==='towers'?1:-1
    const type=step%10===0?6:step%5===0?1:0
    items.push({distance,lane,level,type,gate,upcoming:gates.get(step+1)})
    if(gate){
      for(let column=-2;column<=2;column++){
        items.push({distance,lane:column,level:gate==='towers'?0:1,type:gate==='towers'?4:3})
      }
      continue
    }
    const others=[-2,-1,0,1,2].filter(value=>value!==lane)
    const count=mode==='practice'?1:1+Math.floor(random()*(2+stage*.5))
    for(let index=0;index<count&&others.length;index++) {
      const obstacle=others.splice(Math.floor(random()*others.length),1)[0]
      items.push({distance,lane:obstacle,level:pick([-1,0,1]),type:pick([2,3,3,4,4,5]),swing:Math.abs(obstacle-lane)===1?.32:.65})
    }
  }
  if(mode==='tour'){
    const route=items.filter(item=>[0,1,6].includes(item.type))
    for(const step of forks){
      const point=route[step-1]
      const next=route[step].lane
      point.fork=next===point.lane?pick([point.lane-1,point.lane+1].filter(lane=>Math.abs(lane)<=2)):next
      for(let index=items.length-1;index>=0;index--){
        const other=items[index]
        if(other.distance!==point.distance)continue
        if(other.lane===point.fork)items.splice(index,1)
        else if(other.type===5&&Math.abs(other.lane-point.fork)===1)other.swing=.32
      }
    }
  }
  return items
}
function start(mode) {
  const paid=['race','tour'].includes(mode)
  const standard=mode==='daily'
  const model=standard?0:save.model
  const upgrades=standard?[0,0,0]:save.up
  const part=standard?-1:save.part
  const plane=planes[model]
  if(paid && save.fuel[save.model]<10)return openPanel('hangar','燃油不足，请补充或等待恢复')
  if(paid)save.fuel[save.model]-=10
  persist()
  const stats=planeStats(model,standard?1:save.levels[model])
  const armor=stats.hp+armorUnit*(upgrades[1]+Number(part===1))
  run={mode,paid,stage:0,armor,max:armor,earned:0,picked:0,rings:0,crashes:0,time:0,cool:0,inv:0,boost:0,slow:0,magnet:0,
    model,skill:standard?0:save.skill,streak:0,bestStreak:0,charge:0,burst:0,bursts:0,stars:0,
    speed:stats.cruise+upgrades[0]*2+(part===2?4:0),range:.63+(part===0?.32:0),sonic:stats.sonic,
    value:plane.value,delay:10-upgrades[2],guard:1.3,bots:[],perks:[]}
  if(standard){
    daily.init()
    run.zone=run.daily.day%sectors.length
  }
  if(mode==='race'){
    const pace=run.speed-1-Math.max(0,run.speed-planeStats(0,1).cruise)*.25
    run.charges={freeze:plane.freeze,strike:plane.strike}
    run.attack=stats.attack
    const rivals=planes.map((plane,index)=>index).filter(index=>index!==model)
    run.bots=rivals.map((rival,index)=>{
      const hp=planes[rival].stats(1).hp
      return {hp,maxHp:hp,freeze:0,pace:pace-4+index*2+Math.random()*3,distance:0,lane:[-1.6,1.6,.8][index],level:index-1,model:rival}
    })
  }
  nextStage()
}
function nextStage() {
  drag=null
  Object.assign(run,{distance:0,lane:0,level:0,aimLane:0,aimLevel:0,tilt:0,items:course(run.mode,run.stage,run.random),length:run.mode==='custom'?840:1320,paused:false,count:2,boost:0,slow:0,inv:0,flash:0,velocity:0,particles:[]})
  run.event=''
  run.burst=0;run.magnet=0;run.feedback=0
  if(run.mode==='tour')voyage.applyRoute()
  run.route=run.items.filter(item=>[0,1,6].includes(item.type))
  for(const bot of run.bots)Object.assign(bot,{target:0,boost:0,tilt:0})
  resize();hud()
}
function burst(){
  if(!run||run.paused||run.count>0||run.charge<100||run.burst)return
  run.charge=0;run.bursts++;run.slow=0;run.burst=4
  tone(1290)
}
function skill() {
  if(!run||run.paused||run.count>0||run.cool>0)return
  run.cool=run.delay*(run.event.startsWith('能量场')?.5:1)
  const key=['inv','boost','magnet'][run.skill]
  run[key]=Math.max(run[key],4)
  if(key==='boost')run.slow=0
  if(run.mode==='tour')voyage.onSkill()
  tone(780)
}
function collect(amount) {
  if(!run.paid)return
  run.earned+=amount;save.money+=amount;persist()
}
function pulse(label){
  run.feedback=.72
  run.message=label
  for(let index=0;index<12;index++)run.particles.push({lane:run.lane,level:run.level,angle:index*Math.PI/6,age:0})
}
function hit(item){
  const type=item.type
  const across=Math.abs(position(item)-run.lane)
  const vertical=Math.abs(item.level-run.level)
  const gap=Math.hypot(across,vertical)
  if([0,1,6].includes(type)){
    const star=item.fork!==undefined&&Math.hypot(item.fork-run.lane,vertical)<.52
    const picked=type===0?run.magnet||run.burst||gap<run.range:across<.52&&vertical<.62
    if(!star&&!picked){run.streak=0;return}
    run.streak++
    run.bestStreak=Math.max(run.bestStreak,run.streak)
    if(run.model===0&&run.streak%5===0)run.cool=Math.max(0,run.cool-1)
    const precise=gap<.32
    const energy=star?25:precise?12:5
    if(!run.burst)run.charge=Math.min(100,run.charge+energy+(run.streak%5===0?8:0))
    if(star){
      run.stars++;pulse('★ 星标  '+run.stars+' / 15');tone(1450)
      voyage.onHit(7)
      return
    }
    if(type===0){
      run.picked++
      collect(Math.round(run.value*3)*(run.event.startsWith('淘金潮')?2:1))
      pulse(run.streak%5===0?run.streak+' 连击':'')
      tone(850+Math.min(run.streak,12)*36)
    }else if(type===1){
      if(run.model===1)run.inv=Math.max(run.inv,1)
      run.rings++;run.boost=Math.max(2.6,run.boost);run.slow=0;tone(660)
    }else{
      run.armor=Math.min(run.max,run.armor+armorUnit);tone(880)
    }
  }else{
    if(run.burst||across>=.52||(type===4?run.level>=.6:vertical>=.62))return
    if(type===2){
      run.slow=2;run.boost=0;tone(160)
    }else{
      if(run.inv>0)return
      run.crashes++
      if(run.model===2)run.charge=Math.min(100,run.charge+25)
      if(run.mode!=='practice')run.armor=Math.max(0,run.armor-armorUnit)
      run.inv=run.guard;run.slow=1;run.flash=.25;tone(90)
    }
    run.streak=0
  }
  if(run.mode==='tour')voyage.onHit(type)
}
const position = item => item.lane+(item.type===5?(item.swing??.65)*Math.sin(run.time*2.3+item.distance):0)
function raceSkill(action){
  if(run?.mode!=='race'||run.paused||run.count>0||!run.charges[action])return
  let leader=null
  for(const bot of run.bots){
    if(bot.hp>0&&bot.distance<run.length&&(!leader||bot.distance>leader.distance))leader=bot
  }
  if(!leader)return
  run.charges[action]--
  const name=planes[leader.model].name
  if(action==='freeze'){
    leader.freeze+=2
    pulse(`${name} 冻结 2 秒`)
    tone(1150)
  }else{
    leader.hp=Math.max(0,leader.hp-run.attack)
    pulse(leader.hp?`${name} −${run.attack} ♥ 剩余 ${leader.hp}`:`${name} 退赛`)
    tone(230)
  }
}
function flyOpponent(bot,delta) {
  if(bot.distance>=run.length||bot.hp<=0)return
  if(bot.freeze>0){
    const frozen=Math.min(delta,bot.freeze)
    bot.freeze-=frozen
    delta-=frozen
    if(!delta)return
  }
  const goal=run.route[bot.target]
  const speed=(bot.pace+Math.sin(run.time*2+bot.model)*3)*(bot.boost>0?1.65:1)*(.65+.35*bot.hp/bot.maxHp)
  bot.boost=Math.max(0,bot.boost-delta)
  if(goal){
    const turn=clamp((goal.lane+(bot.model-2)*.28-bot.lane)*5,-3.8,3.8)
    bot.tilt=turn/3.8
    bot.lane=clamp(bot.lane+turn*delta,-2,2)
    bot.level+=clamp((goal.level-bot.level)*5,-3.2,3.2)*delta
    if(bot.distance+speed*delta>=goal.distance){
      if(goal.type===1&&Math.abs(bot.lane-goal.lane)<.52&&Math.abs(bot.level-goal.level)<.62)bot.boost=1+bot.model*.25
      bot.target++
    }
  }else bot.tilt=0
  bot.distance+=speed*delta
}
function tick(delta) {
  if(run.paused||run.over)return
  if(run.count>0){run.count-=delta;return}
  run.particles=run.particles.filter(p=>(p.age+=delta)<.45)
  run.time+=delta
  for(const key of ['cool','inv','boost','slow','magnet','flash','burst','feedback'])run[key]=Math.max(0,(run[key]||0)-delta)
  run.velocity=(run.speed+run.stage*3)*(run.burst?1.85:run.slow?.55:run.boost?1.65:1)*(run.event.startsWith('顺风带')?1.15:1)
  movePlane(delta)
  const travelTime=Math.min(delta,(run.length-run.distance)/run.velocity)
  run.time-=delta-travelTime
  run.distance=Math.min(run.length,run.distance+delta*run.velocity)
  if(run.daily)daily.tick()
  for(const bot of run.bots)flyOpponent(bot,travelTime)
  while(run.items.length&&run.items[0].distance<=run.distance){
    hit(run.items.shift())
    if(run.armor<=0)return finish(false)
  }
  if(run.distance>=run.length){
    if(run.mode==='tour')run.legSummary=voyage.settle()
    if(run.mode==='tour'&&run.stage<4){
      collect(30);run.paused=true;voyage.offer()
    }else finish(true)
  }
}
function rank(){return 1+run.bots.filter(bot=>bot.hp>0&&bot.distance>run.distance).length}
function finish(success) {
  run.paused=true;run.over=true
  if(success)collect(run.mode==='race'?[0,130,80,40,20][rank()]:120)
  const details=[]
  if(run.daily)details.push(daily.finish(success))
  if(run.mode==='tour'){
    details.push('★ 星标 '+run.stars+' / 15'+(success?' · '+run.legSummary:''))
    if(success&&run.stars>=10){
      collect(100)
      details.push(save.aurora?'星鲸共鸣 · +100 金币':'星鲸苏醒 · 解锁星鲸尾焰 · +100 金币')
      save.aurora=true
    }
  }
  if(success&&run.paid)save.wins++
  if(run.paid||run.daily)details.push(recordFlight(success))
  const distance=Math.floor(run.stage*1320+run.distance)
  const title=success?(run.mode==='race'?`冲线 · 第 ${rank()} 名`:'航程完成'):'血量耗尽'
  const reward=run.paid?` · +${run.earned} 金币`:' · 免费试飞'
  const summary=[`${distance} 米 · ${run.time.toFixed(1)} 秒${reward}`,
    `拾取 ${run.picked} 枚 · 穿环 ${run.rings} 次 · 碰撞 ${run.crashes} 次`,
    `最高 ${run.bestStreak} 连击 · 星能爆发 ${run.bursts} 次`,...details].filter(Boolean).join('\n')
  modal(title,summary,button('再飞一次'+(run.paid?' · 10 燃油':''),'start',run.mode)+(run.mode==='custom'?button('返回编辑','edit'):'')+button('返回大厅','home'),false)
}
function project(lane,level,distance) {
  const scale=65/(65+distance)
  return [width*.5+lane*width*.174*scale,horizon+height*(.24-level*.115)*scale,scale]
}
function frame(now) {
  const delta=Math.min(.05,(now-last)/1000);last=now
  if(!run)showcase(now/1000,save.model)
  else if(!run.paused){tick(delta);renderFlight()}
  soundtrack.update()
  requestAnimationFrame(frame)
}
