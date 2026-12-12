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
  const response=delta*Math.max(1,run.velocity/84)
  const horizontal=clamp(run.aimLane-run.lane,-response*3.8,response*3.8)
  const vertical=clamp(run.aimLevel-run.level,-response*3.2,response*3.2)
  run.tilt+=(Math.sign(horizontal)-run.tilt)*delta*10
  run.lane+=horizontal
  run.level+=vertical
}
const types = ['金币','加速环','减速环','浮岩','高塔','移动岩','修复']
const colors = ['#ffd435','#31f9da','#ff467c','#dc5660','#fc7544','#bd64ff','#a1ff71']
const perks = ['修复 2 点装甲','巡航速度 +12% · 每枚多得 1 金币','拾取范围 +60%','金币收益 +50%','技能冷却 −20%','撞击保护 +1 秒']
const pick = list => list[Math.floor(Math.random()*list.length)]
function course(mode,stage) {
  if(mode==='custom')return save.track.map(([distance,lane,level,type])=>({distance,lane,level,type})).sort((first,second)=>first.distance-second.distance)
  const items=[]
  const gates=new Map()
  if(mode==='tour'&&stage>0){
    gates.set(pick([7,8,9]),'rocks')
    gates.set(pick([12,13,14,17,18,19]),'towers')
    gates.set(pick([22,23,24,27,28,29]),'rocks')
  }
  let lane=0,level=0
  for(let step=1;step<=30;step++) {
    const distance=step*42
    const gate=gates.get(step)
    lane=clamp(lane+pick([-1,0,1]),-2,2)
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
    const count=mode==='practice'?1:1+Math.floor(Math.random()*(2+stage*.5))
    for(let index=0;index<count&&others.length;index++) {
      const obstacle=others.splice(Math.floor(Math.random()*others.length),1)[0]
      items.push({distance,lane:obstacle,level:pick([-1,0,1]),type:pick([2,3,3,4,4,5]),swing:Math.abs(obstacle-lane)===1?.32:.65})
    }
  }
  return items
}
function start(mode) {
  const paid=['race','tour'].includes(mode)
  const plane=planes[save.model]
  if(paid && save.fuel[save.model]<10)return openPanel('hangar','燃油不足，请补充或等待恢复')
  if(paid)save.fuel[save.model]-=10
  persist()
  const armor=plane.armor+save.up[1]+Number(save.part===1)
  run={mode,paid,stage:0,armor,max:armor,earned:0,picked:0,rings:0,crashes:0,time:0,cool:0,inv:0,boost:0,slow:0,magnet:0,
    speed:plane.speed+save.up[0]*2+(save.part===2?4:0),range:.63+(save.part===0?.32:0),
    value:plane.value,delay:10-save.up[2],guard:1.3,bots:[],perks:[]}
  if(mode==='race'){
    const pace=run.speed-1-Math.max(0,run.speed-planes[0].speed)*.25
    run.bots=[-4,-2,0].map((offset,index)=>({pace:pace+offset+Math.random()*3,distance:0,lane:[-1.6,1.6,.8][index],level:index-1,model:index+1}))
  }
  nextStage()
}
function nextStage() {
  drag=null
  Object.assign(run,{distance:0,lane:0,level:0,aimLane:0,aimLevel:0,tilt:0,items:course(run.mode,run.stage),length:run.mode==='custom'?840:1320,paused:false,count:2,boost:0,slow:0,inv:0,flash:0,velocity:0,particles:[]})
  run.event=''
  if(run.mode==='tour'&&run.stage>0){
    run.event=pick(['淘金潮 · 金币翻倍','顺风带 · 巡航提速 15%','维修站 · 额外修复','能量场 · 技能冷却减半'].filter(label=>label!==run.previous))
    run.previous=run.event
    if(run.event.startsWith('维修站')){
      for(const item of run.items)if(item.type===0&&item.distance%252===0)item.type=6
    }
  }
  run.route=run.items.filter(item=>[0,1,6].includes(item.type))
  for(const bot of run.bots)Object.assign(bot,{target:0,boost:0,tilt:0})
  resize();hud()
}
function upgrade(index) {
  const effects=[()=>run.armor=Math.min(run.max,run.armor+2),()=>run.speed*=1.12,()=>run.range*=1.6,()=>run.value+=.5,()=>run.delay*=.8,()=>run.guard+=1]
  effects[index]();run.perks.push(index);run.stage++;nextStage()
}
function skill() {
  if(!run||run.paused||run.count>0||run.cool>0)return
  run.cool=run.delay*(run.event.startsWith('能量场')?.5:1)
  run[['inv','boost','magnet'][save.skill]]=4
  tone(780)
}
function collect(amount) {
  if(!run.paid)return
  run.earned+=amount;save.money+=amount;persist()
}
function hit(type) {
  if(type===0){
    run.picked++
    const bonus=run.perks.filter(index=>index===1).length
    collect((Math.round(run.value*3)+bonus)*(run.event.startsWith('淘金潮')?2:1));tone(1040)
    for(let i=0;i<12;i++)run.particles.push({lane:run.lane,level:run.level,angle:i*Math.PI/6,age:0})
  }
  else if(type===1){run.rings++;run.boost=2.6;run.slow=0;tone(660)}
  else if(type===2){run.slow=2;run.boost=0;tone(160)}
  else if(type===6){run.armor=Math.min(run.max,run.armor+1);tone(880)}
  else if(run.inv<=0){
    run.crashes++
    if(run.mode!=='practice')run.armor--
    run.inv=run.guard;run.slow=1;run.flash=.25;tone(90)
  }
}
const position = item => item.lane+(item.type===5?(item.swing??.65)*Math.sin(run.time*2.3+item.distance):0)
function flyOpponent(bot,delta) {
  if(bot.distance>run.length)return
  const goal=run.route[bot.target]
  const speed=(bot.pace+Math.sin(run.time*2+bot.model)*3)*(bot.boost>0?1.65:1)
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
  for(const key of ['cool','inv','boost','slow','magnet','flash'])run[key]=Math.max(0,(run[key]||0)-delta)
  run.velocity=(run.speed+run.stage*3)*(run.slow?.55:run.boost?1.65:1)*(run.event.startsWith('顺风带')?1.15:1)
  movePlane(delta)
  const travelTime=Math.min(delta,(run.length-run.distance)/run.velocity)
  run.distance=Math.min(run.length,run.distance+delta*run.velocity)
  for(const bot of run.bots)flyOpponent(bot,travelTime)
  while(run.items.length&&run.items[0].distance<=run.distance){
    const item=run.items.shift()
    const gap=Math.abs(position(item)-run.lane), altitude=Math.abs(item.level-run.level)
    if(item.type===0 ? run.magnet||Math.hypot(gap,altitude)<run.range : gap<.52&&(item.type===4?run.level<.6:altitude<.62))hit(item.type)
    if(run.armor<=0)return finish(false)
  }
  if(run.distance>=run.length){
    if(run.mode==='tour'&&run.stage<4){
      collect(30);run.paused=true
      const choices=[0,1,2,3,4,5].filter(index=>index||run.armor<run.max)
      const draw=()=>choices.splice(Math.floor(Math.random()*choices.length),1)[0]
      modal('航段完成 · +30 金币','选择一项本局强化',[draw(),draw(),draw()].map(index=>button(perks[index],'upgrade',index)).join(''),false)
    } else finish(true)
  }
}
function rank(){return 1+run.bots.filter(bot=>bot.distance>run.distance).length}
function finish(success) {
  run.paused=true;run.over=true
  if(success)collect(run.mode==='race'?[0,130,80,40,20][rank()]:120)
  if(success&&run.paid){save.wins++;persist()}
  const distance=Math.floor(run.stage*1320+run.distance)
  const title=success?(run.mode==='race'?`冲线 · 第 ${rank()} 名`:'航程完成'):'装甲耗尽'
  const reward=run.paid?` · +${run.earned} 金币`:' · 免费试飞'
  const summary=`${distance} 米 · ${run.time.toFixed(1)} 秒${reward}\n拾取 ${run.picked} 枚 · 加速环 ${run.rings} 次 · 碰撞 ${run.crashes} 次`
  modal(title,summary,button('再飞一次'+(run.paid?' · 10 燃油':''),'start',run.mode)+(run.mode==='custom'?button('返回编辑','edit'):'')+button('返回大厅','home'),false)
}
function project(lane,level,distance) {
  const scale=65/(65+distance)
  return [width*.5+lane*width*.174*scale,horizon+height*(.24-level*.115)*scale,scale]
}
function aircraft(left,top,size,model,tilt,shield) {
  ctx.save();ctx.translate(left,top);ctx.scale(size,size);ctx.rotate(tilt*.34)
  const [red,light,dark]=liveries[model]
  if(shield){ctx.strokeStyle='#61ffeb';ctx.lineWidth=1.5;ctx.beginPath();ctx.arc(0,0,31,0,7);ctx.stroke()}
  for(const side of [-1,1]){
    ctx.save();ctx.scale(side,1)
    poly('#181737',[0,-14,6,-3,12,-14,14,-14,13,-2,30,5,30,8,10,6,6,10,0,9]);poly('#e8faff',[0,-11,5,-2,29,6,8,4,0,2]);poly(red,[7,5,12,-12,11,4,8,8]);poly(red,[17,2,28,5,28,7,17,5]);poly(dark,[0,1,7,4,6,9,0,8]);poly(light,[1,7,6,7,3,14+Math.random()*7]);poly('#fffac4',[2,7,5,7,3,13]);ctx.restore()
  }
  poly('#35c6f7',[-3,-2,0,-9,3,-2,0,2]);ctx.restore()
}
function flightMarkers() {
  const remaining=run.length-run.distance
  if(remaining<=350){
    const [x,y,s]=project(-2.5,1.65,remaining)
    const cell=(width-2*x)/20
    const h=Math.min(cell,12*s)
    for(const post of [x,width-x])rect(ctx,'#fff3bf',post-2*s,y,4*s,project(0,-2,remaining)[1]-y)
    for(let i=0;i<20;i++)for(let j=0;j<2;j++)
      rect(ctx,(i+j)%2?'#241c45':'#fffbe4',x+i*cell,y+(j-2)*h,cell,h)
  }
  let from={lane:run.lane,level:run.level,distance:run.distance}
  for(const target of run.route){
    if(target.distance<=run.distance)continue
    if(target.distance-run.distance>150)break
    const span=target.distance-from.distance
    for(let d=6;d<span-4;d+=6){
      const t=d/span
      const [x,y,s]=project(from.lane+(target.lane-from.lane)*t,from.level+(target.level-from.level)*t,from.distance+d-run.distance)
      rect(ctx,'#8affefce',x-2*s,y,4*s,2*s)
    }
    from=target
  }
  if(run.boost>0&&!run.slow)for(let i=0;i<28;i++){
    const t=(run.time*1.8+i*.618)%1
    const dx=(i%2?1:-1)*width*.62,dy=((i*37%29)/29-.5)*height*1.45
    const x=width/2+dx*(.42+.58*t),y=horizon+dy*(.42+.58*t)
    poly(i%3?'#b3fffca0':'#fff9',[x,y,x+dx*.14,y+dy*.14,x,y+1+t])
  }
}
function renderFlight() {
  ctx.drawImage(sky,0,0)
  for(let lane=-2.5;lane<=2.5;lane++){
    const edge=Math.abs(lane)===2.5
    const [left,top]=project(lane,-2,0)
    poly(edge?'#70f9ff':'#f4bcff66',[width/2,horizon,left-1,top,left+1,top])
  }
  for(let distance=18-run.distance%18;distance<360;distance+=18){
    const [left,top]=project(-2.5,-2,distance)
    rect(ctx,'#ffbeef66',left,top,width-2*left,1)
  }
  flightMarkers()
  const planeSize=Math.min(width/390,height/310)
  const visible=run.items.filter(item=>item.distance-run.distance<=310)
  for(const bot of run.bots){
    const gap=bot.distance-run.distance
    if(bot.distance<run.length&&gap>=-12&&gap<=310)visible.push(bot)
  }
  for(const item of visible.sort((a,b)=>b.distance-a.distance)){
    const gap=item.distance-run.distance
    if(item.model!==undefined){
      const [x,y,s]=project(item.lane,item.level,gap)
      ctx.save();ctx.globalAlpha=clamp((gap+12)/24,.1,.88)
      aircraft(x,y,planeSize*s*.75,item.model,item.tilt,false)
      ctx.restore();continue
    }
    const [left,top,scale]=project(position(item),item.level,gap)
    const size=Math.max(1,scale*Math.min(width*.068,height*.082)),color=colors[item.type]
    if(item.type!==4){
      const floor=project(0,-2,gap)[1]
      rect(ctx,color+'73',left,top,1,floor-top)
      rect(ctx,'#171536aa',left-size*.65,floor,size*1.3,3*scale)
      rect(ctx,color,left-size*.35,floor,size*.7,scale)
    }
    ctx.save();ctx.translate(left,top);ctx.scale(size/16,size/16)
    if(item.type===0){
      ctx.scale(.72+.24*Math.cos(run.time*6),1);rect(ctx,'#b15b19',-10,-10,20,22);rect(ctx,color,-9,-12,18,22);rect(ctx,'#fffba4',-7,-9,3,15);rect(ctx,'#e38b12',0,-6,3,12)
    }else if(item.type===1||item.type===2){
      ctx.strokeStyle=color;ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,17,0,7);ctx.stroke();if(item.type===2)ctx.rotate(Math.PI)
      poly(color,[-9,5,0,-6,9,5,0,0])
    }else if(item.type===6){rect(ctx,color,-4,-13,8,26);rect(ctx,color,-13,-4,26,8)}
    else if(item.type===4){
      const ceiling=(project(0,.25,gap)[1]-top)*16/size
      const tall=(project(0,-2,gap)[1]-top)*16/size-ceiling
      rect(ctx,'#201e45',-15,ceiling,30,tall);rect(ctx,color,-15,ceiling,30,4);rect(ctx,'#75508c',6,ceiling+4,9,tall-4)
      for(let row=8;row<tall-3;row+=12)rect(ctx,color,-11,ceiling+row,12,3)
    }else{
      poly('#251e40',[-17,-5,-8,-17,11,-13,17,6,6,16,-12,12]);poly(color,[-17,-5,-8,-17,11,-13,5,-7,-8,-6,-12,12]);poly('#76436a',[-8,-5,5,-7,13,3,0,8]);rect(ctx,color,-2,-4,4,8);rect(ctx,color,-2,6,4,3)
    }
    ctx.restore()
  }
  const [left,top]=project(run.lane,run.level,0),size=planeSize
  rect(ctx,'#181033aa',left-20*size,project(0,-2,0)[1],40*size,3)
  rect(ctx,'#fff7',left,top+10,1,Math.max(0,project(0,-2,0)[1]-top-10))
  for(const level of [-1,0,1]){
    const y=project(0,level,0)[1]
    rect(ctx,Math.abs(level-run.level)<.25?'#6bffef':'#fff9',left-4,y,9,2)
  }
  aircraft(left,top,size,save.model,run.tilt,run.inv)
  for(const p of run.particles){
    const [x,y]=project(p.lane,p.level,0),t=p.age/.45,r=(1-(1-t)**3)*42*size
    rect(ctx,p.angle%1<.5?'#fffcb0':'#ffbf23',x+Math.cos(p.angle)*r,y+Math.sin(p.angle)*r-18*t,4*(1-t),4*(1-t))
  }
  if(run.flash)rect(ctx,'#f2335544',0,0,width,height)
  updateHud()
}
function frame(now) {
  const delta=Math.min(.05,(now-last)/1000);last=now
  if(!run)showcase(now/1000,save.model)
  else if(!run.paused){tick(delta);renderFlight()}
  requestAnimationFrame(frame)
}
