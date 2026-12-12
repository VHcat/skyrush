let run = null, drag = null, last = performance.now()
const held = new Set()
const types = ['金币','加速环','减速环','浮岩','高塔','移动岩','修复']
const colors = ['#ffd435','#31f9da','#ff467c','#dc5660','#fc7544','#bd64ff','#a1ff71']
const perks = ['修复 2 点装甲','巡航速度 +12%','拾取范围 +60%','金币收益 +50%','技能冷却 −20%','撞击保护 +1 秒']
const pick = list => list[Math.floor(Math.random()*list.length)]
function course(mode,stage) {
  if(mode==='custom')return save.track.map(([distance,lane,level,type])=>({distance,lane,level,type})).sort((first,second)=>first.distance-second.distance)
  const items=[]
  let lane=0,level=0
  for(let step=1;step<=30;step++) {
    const distance=step*42
    lane=clamp(lane+pick([-1,0,1]),-2,2)
    level=clamp(level+pick([-1,0,1]),-1,1)
    const type=step%10===0?6:step%5===0?1:0
    items.push({distance,lane,level,type})
    const others=[-2,-1,0,1,2].filter(value=>value!==lane)
    const count=mode==='practice'?1:1+Math.floor(Math.random()*(2+stage*.5))
    for(let index=0;index<count;index++) {
      const obstacle=others.splice(Math.floor(Math.random()*others.length),1)[0]
      items.push({distance,lane:obstacle,level:pick([-1,0,1]),type:pick([2,3,3,4,4,5])})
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
  run={mode,paid,stage:0,armor,max:armor,earned:0,time:0,cool:0,inv:0,boost:0,slow:0,magnet:0,
    speed:plane.speed+save.up[0]*2+(save.part===2?4:0),range:.63+(save.part===0?.32:0),
    value:plane.value,delay:10-save.up[2],guard:1.3,bots:[],perks:[]}
  if(mode==='race')run.bots=[42,46,50].map((pace,index)=>({pace:pace+Math.random()*3,distance:0,lane:[-1.6,1.6,.8][index],level:index-1,model:index+1}))
  nextStage()
}
function nextStage() {
  Object.assign(run,{distance:0,lane:0,level:0,tilt:0,items:course(run.mode,run.stage),length:run.mode==='custom'?840:1320,paused:false,count:2,boost:0,slow:0,inv:0})
  resize();hud()
}
function upgrade(index) {
  const effects=[()=>run.armor=Math.min(run.max,run.armor+2),()=>run.speed*=1.12,()=>run.range*=1.6,()=>run.value+=.5,()=>run.delay*=.8,()=>run.guard+=1]
  effects[index]();run.perks.push(index);run.stage++;nextStage()
}
function skill() {
  if(!run||run.paused||run.count>0||run.cool>0)return
  run.cool=run.delay
  run[['inv','boost','magnet'][save.skill]]=4
  tone(780)
}
function collect(amount) {
  if(!run.paid)return
  run.earned+=amount;save.money+=amount;persist()
}
function hit(type) {
  if(type===0){collect(Math.round(run.value*3));tone(1040)}
  else if(type===1){run.boost=2.6;run.slow=0;tone(660)}
  else if(type===2){run.slow=2;run.boost=0;tone(160)}
  else if(type===6){run.armor=Math.min(run.max,run.armor+1);tone(880)}
  else if(run.inv<=0){
    if(run.mode!=='practice')run.armor--
    run.inv=run.guard;run.slow=1;run.flash=.25;tone(90)
  }
}
const position = item => item.lane+(item.type===5?.65*Math.sin(run.time*2.3+item.distance):0)
function tick(delta) {
  if(run.count>0){run.count-=delta;return}
  run.time+=delta
  for(const key of ['cool','inv','boost','slow','magnet','flash'])run[key]=Math.max(0,(run[key]||0)-delta)
  const keyDown=(letter,arrow)=>Number(held.has(letter)||held.has(arrow))
  const horizontal=drag?clamp((drag.lane-run.lane)*4,-1,1):keyDown('d','arrowright')-keyDown('a','arrowleft')
  const vertical=drag?clamp((drag.level-run.level)*5,-1,1):keyDown('w','arrowup')-keyDown('s','arrowdown')
  run.tilt+=(horizontal-run.tilt)*delta*10
  run.lane=clamp(run.lane+horizontal*delta*3.8,-2,2)
  run.level=clamp(run.level+vertical*delta*3.2,-1,1)
  run.velocity=(run.speed+run.stage*3)*(run.slow?.55:run.boost?1.65:1)
  run.distance+=delta*run.velocity
  for(const bot of run.bots)bot.distance+=delta*(bot.pace+Math.sin(run.time*2+bot.model)*5)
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
  modal(success?(run.mode==='race'?`冲线 · 第 ${rank()} 名`:'航程完成'):'装甲耗尽',`${Math.floor(run.distance)} 米 · ${run.time.toFixed(1)} 秒 · +${run.earned} 金币`,button('再飞一次'+(run.paid?' · 10 燃油':''),'start',run.mode)+(run.mode==='custom'?button('返回编辑','edit'):'')+button('返回大厅','home'),false)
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
  for(let index=run.items.length-1;index>=0;index--){
    const item=run.items[index], gap=item.distance-run.distance
    if(gap>310)continue
    const [left,top,scale]=project(position(item),item.level,gap)
    const size=Math.max(1,scale*Math.min(width*.068,height*.082)),color=colors[item.type]
    ctx.save();ctx.translate(left,top);ctx.scale(size/16,size/16)
    if(item.type===0){
      ctx.scale(.72+.24*Math.cos(run.time*6),1);rect(ctx,'#b15b19',-10,-10,20,22);rect(ctx,color,-9,-12,18,22);rect(ctx,'#fffba4',-7,-9,3,15);rect(ctx,'#e38b12',0,-6,3,12)
    }else if(item.type===1||item.type===2){
      ctx.strokeStyle=color;ctx.lineWidth=3;ctx.beginPath();ctx.arc(0,0,17,0,7);ctx.stroke();if(item.type===2)ctx.rotate(Math.PI)
      poly(color,[-9,5,0,-6,9,5,0,0])
    }else if(item.type===6){rect(ctx,color,-4,-13,8,26);rect(ctx,color,-13,-4,26,8)}
    else if(item.type===4){
      const ceiling=(project(0,.25,gap)[1]-top)*16/size
      rect(ctx,'#201e45',-15,ceiling,30,height*16/size);rect(ctx,color,-15,ceiling,30,4);rect(ctx,'#75508c',6,ceiling+4,9,height*16/size)
      for(let row=8;row<100;row+=12)rect(ctx,color,-11,ceiling+row,12,3)
    }else{
      poly('#251e40',[-17,-5,-8,-17,11,-13,17,6,6,16,-12,12]);poly(color,[-17,-5,-8,-17,11,-13,5,-7,-8,-6,-12,12]);poly('#76436a',[-8,-5,5,-7,13,3,0,8]);rect(ctx,color,-2,-4,4,8);rect(ctx,color,-2,6,4,3)
    }
    ctx.restore()
  }
  const size=Math.min(width/390,height/310)
  for(const bot of run.bots){
    const gap=bot.distance-run.distance
    if(gap< -12||gap>320)continue
    const [left,top,scale]=project(bot.lane,bot.level,gap)
    aircraft(left,top,size*scale*.75,bot.model,0,false)
  }
  const [left,top]=project(run.lane,run.level,0)
  rect(ctx,'#fff7',left,top+10,1,Math.max(0,project(0,-2,0)[1]-top-10))
  aircraft(left,top,size,save.model,run.tilt,run.inv)
  if(run.flash)rect(ctx,'#f2335544',0,0,width,height)
  updateHud()
}
function frame(now) {
  const delta=Math.min(.05,(now-last)/1000);last=now
  if(!run)showcase(now/1000,save.model)
  else if(!run.paused){tick(delta);renderFlight()}
  requestAnimationFrame(frame)
}
