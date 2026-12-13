function rail(edge,span,color,near=-12,far=580){
  const [nearLeft,nearTop,nearScale]=project(edge,-2,near)
  const [farLeft,farTop,farScale]=project(edge,-2,far)
  const wide=span*width*.174
  poly(color,[nearLeft,nearTop,nearLeft+wide*nearScale,nearTop,farLeft+wide*farScale,farTop,farLeft,farTop])
}

function runway(){
  const lights=run.boost&&!run.slow?'#ffda63':'#64f6ff'
  const surface=gradient(ctx,0,height,[[.45,'#0d346800'],[.55,'#0a235894'],[.88,'#071e47d6'],[1,'#17376c9c']])
  rail(-2.5,5,surface)
  for(let lane=-1.5;lane<2;lane++)rail(lane,.009,'#a4e8ff4f')
  for(let distance=21-run.distance%32;distance<360;distance+=32){
    rail(-2.5,5,'#7bccfa54',distance,distance+.75)
    for(const lane of [-2,-1,0,1,2])rail(lane-.018,.036,'#acdeff88',distance,distance+2.4)
  }
  for(const side of [-1,1]){
    const edge=side*2.5
    rail(edge,side*.19,'#091b3bdd')
    rail(edge,side*.02,'#eefeff')
    rail(edge+side*.02,side*.042,lights)
    rail(edge+side*.15,side*.04,'#689ac8')
    rail(edge,-side*.065,'#35deff45')
    for(let distance=31-run.distance%42;distance<330;distance+=42){
      rail(edge+side*.08,side*.08,'#eefeff',distance,distance+19)
      const [left,top,scale]=project(side*2.66,-2,distance)
      ctx.save()
      ctx.translate(left,top)
      ctx.scale(side*scale*unit,scale*unit)
      poly('#142040',[-3,1,-3,-44,2,-52,9,-52,11,0])
      poly('#8baacc',[-3,-44,2,-52,3,-4,-3,1])
      poly('#f9faff',[0,-44,3,-50,9,-50,9,-35,0,-30])
      rect(ctx,lights,1,-47,8,8)
      rect(ctx,'#ffa633',1,-26,6,4)
      rect(ctx,'#ffa633',1,-19,6,4)
      glow(5,-44,19,lights+'aa')
      ctx.restore()
    }
  }
}

function flightMarkers(){
  const remaining=run.length-run.distance
  if(remaining<=350){
    const [left,top,scale]=project(-2.5,1.65,remaining)
    const cell=(width-2*left)/24
    const tall=Math.min(cell,13*unit*scale)
    for(const post of [left,width-left])rect(ctx,'#fff3bf',post-2*scale*unit,top,4*scale*unit,project(0,-2,remaining)[1]-top)
    for(let col=0;col<24;col++)for(let row=0;row<2;row++)
      rect(ctx,(col+row)%2?'#091633':'#fffbe4',left+col*cell,top+(row-2)*tall,cell+.5,tall+.5)
  }
  let from=run
  for(const target of run.route){
    if(target.distance<=run.distance)continue
    if(target.distance-run.distance>150)break
    const span=target.distance-from.distance
    for(let distance=6;distance<span-3;distance+=6){
      const ratio=distance/span
      const [left,top,scale]=project(from.lane+(target.lane-from.lane)*ratio,from.level+(target.level-from.level)*ratio,from.distance+distance-run.distance)
      const radius=2.6*unit*scale
      glow(left,top,radius*3,'#00dcffbb')
      poly('#c5fffc',[left-radius,top,left,top-radius,left+radius,top,left,top+radius])
    }
    from=target
  }
}

function speedLines(){
  if(reducedMotion.matches||!run.velocity)return
  const boost=run.burst>0||run.boost>0&&!run.slow
  const count=boost?76:20
  for(let index=0;index<count;index++){
    const phase=(run.distance/(70+index%7*11)+index*.618)%1
    const angle=index*2.4
    const across=Math.cos(angle)*width*.77
    const down=Math.sin(angle)*height*.78
    const offset=.37+.56*phase*phase
    const length=(boost?.16:.05)*phase
    const left=width*.5+across*offset,top=horizon+down*offset
    const thick=unit*phase*(boost?2.3:1)
    poly(boost?'#c1faff9c':'#f8ffff65',[left,top,left+across*length,top+down*length,left+down*thick/height,top-across*thick/width])
  }
}

const sonicFront=new Path2D('M0 -19 Q18 -17 48 17 Q20 -10 0 -16Z')
const sonicVapor=new Path2D('M0 -17 Q19 -13 48 17 Q42 12 39 25 Q24 -3 0 -13Z')
function sonicWake(boosted){
  const phase=reducedMotion.matches?.3:run.time*1.8%1
  const pulse=reducedMotion.matches?0:Math.sin(run.time*21)
  const plumeLength=(boosted?96:76)+pulse*4
  const plume=gradient(ctx,0,plumeLength,[[0,'#93ffff'],[.28,'#17edffbd'],[.63,'#497bff80'],[1,'#805aff00']])
  for(const side of [-1,1]){
    ctx.save()
    ctx.scale(side,1)
    ctx.fillStyle='#79ebff50';ctx.fill(sonicVapor)
    ctx.fillStyle='#e2ffffed';ctx.fill(sonicFront)
    ctx.save()
    ctx.globalAlpha*=(1-phase)*.75
    ctx.translate(0,phase*18)
    ctx.scale(1.06+phase*.38,1)
    ctx.fillStyle='#79faff';ctx.fill(sonicFront)
    ctx.restore()
    poly(plume,[3,6,9,6,13,19,9,plumeLength,1,plumeLength,1,19])
    for(let index=0;index<3;index++){
      const start=10+index*plumeLength*.2
      const middle=start+plumeLength*.09
      const spread=4.8-index+pulse*.5
      poly('#afffff8c',[6,start,6+spread,middle,6,start+plumeLength*.2,6-spread,middle])
      poly('#f4ffffbd',[6,start,7.4,middle,6,start+plumeLength*.16,4.6,middle])
    }
    ctx.restore()
  }
}

function aircraft(left,top,size,model,tilt,shield,player=false){
  const boosted=player&&(run.burst||run.boost&&!run.slow)
  const aurora=player&&save.aurora&&save.trail
  const beam=player&&run.burst?'#d578ff':boosted?'#ffad2c':'#00dfff'
  ctx.save()
  ctx.translate(left,top)
  ctx.scale(size,size)
  ctx.rotate(tilt*.39)
  if(player&&run.sonic)sonicWake(boosted)
  if(shield){
    const bubble=ctx.createRadialGradient(0,0,12,0,0,37)
    bubble.addColorStop(0,'#00fafc00')
    bubble.addColorStop(.88,'#00eaff55')
    bubble.addColorStop(1,'#dcffffef')
    ctx.fillStyle=bubble
    ctx.beginPath();ctx.arc(0,0,37,0,Math.PI*2);ctx.fill()
  }
  const length=(boosted?50:23)+3*Math.sin(run.time*29)
  const exhaust=gradient(ctx,0,length,[[0,'#ffffff'],[.42,beam],[1,beam+'00']])
  if(aurora||player&&run.burst){
    const trail=gradient(ctx,0,110,[[0,'#e5ffffeb'],[.3,'#19fdfad1'],[.65,'#ad56ff8c'],[1,'#fc70f300']])
    for(const side of [-1,1]){
      poly(trail,[side*21,3,side*30,3,side*50,112,side*29,112])
      for(let index=0;index<5;index++){
        const phase=(run.distance*.02+index*.2)%1
        sparkle(side*(25+phase*15),6+phase*90,3*(1-phase))
      }
    }
  }
  for(const side of [-1,1]){
    const nozzle=side*6
    poly(exhaust,[nozzle-3,4,nozzle+3,4,nozzle+side*2,length+8])
    poly('#fffde9',[nozzle-1.5,4,nozzle+1.5,4,nozzle,length*.61])
    glow(nozzle,8,11,beam+'d0')
    if(player)poly('#dbfaff88',[side*30,5,side*31,5,side*38,length*2])
  }
  const paint=liveries[model],ink='#07142e',steel='#81a1c2',ivory='#fff8e6'
  const sweep=[3,7,-1,5][model],fin=[12,16,9,14][model]
  poly(ink,[0,-16,-5,-4,-4,8,0,10,4,8,5,-4])
  for(const side of [-1,1]){
    ctx.save()
    ctx.scale(side,1)
    poly(ink,[2,-5,10,-4,29,sweep-2,33,sweep-5,31,sweep+3,11,8,6,9])
    poly(steel,[7,3,31,sweep,30,sweep+2,9,7])
    poly(ivory,[5,-4,11,-3,30,sweep-1,29,sweep+1,9,4])
    poly(paint,[9,-3,14,-2,23,sweep+1,13,3,7,1])
    poly(paint,[23,sweep-2,30,sweep-1,32,sweep-4,30,sweep+1,27,sweep+1])
    poly(ink,[14,3,20,3,22,5,16,5])
    poly('#5ef1ff',[16,3.7,19,3.7,20,4.4,17,4.4])
    poly(ink,[4,-3,fin-1,-14,fin+2,-14,11,8,6,9])
    poly(paint,[6,-2,fin-.6,-13,fin+1,-13,10,5])
    poly(ivory,[fin-3,-9,fin+.5,-11,fin,-9,fin-4,-7])
    poly(ink,[2,5,2,-2,5,-6,9,-3,11,6,9,9,3,9])
    poly(steel,[2,3,3,-2,5,-5,9,-2,10,4])
    poly(paint,[3,2,4,-3,6,-5,8,-2,8,2])
    poly(ink,[0,-12,2,-8,4,7,0,9])
    poly('#e0372d',[0,-13,2,-4,2,5,0,8])
    poly(paint,[0,-12,1,-7,2,4,0,6])
    poly('#8effff',[0,-9,1,-7,1,-4,0,-2])
    for(const [radius,color] of [[4,ink],[3.45,'#e4b878'],[3,ink],[2.38,beam],[1.55,'#f8ffff']]){
      ctx.fillStyle=color
      ctx.beginPath();ctx.arc(6,5.5,radius,0,Math.PI*2);ctx.fill()
    }
    glow(6,6,6,beam+'85')
    ctx.restore()
  }
  ctx.restore()
}

const iceShell=new Path2D('M-36 -4 L-19 -12 -9 -19 10 -19 19 -12 36 -4 32 9 13 14 -14 14 -32 9Z')
function rivalStatus(bot,left,top,size){
  ctx.save()
  ctx.translate(left,top)
  if(bot.freeze>0){
    ctx.save()
    ctx.scale(size,size)
    ctx.rotate(bot.tilt*.39)
    ctx.fillStyle='#51dfff48';ctx.fill(iceShell)
    ctx.strokeStyle='#cdfdff';ctx.lineWidth=1.2;ctx.stroke(iceShell)
    for(const side of [-1,1]){
      poly('#83efffbd',[side*36,-4,side*24,2,side*32,9])
      poly('#edffffde',[side*32,9,side*24,2,side*13,14])
      poly('#a7f7ffcb',[side*19,-12,side*9,-19,side*14,-5])
      poly('#efffff',[side*19,-12,side*24,-17,side*22,-5])
    }
    ctx.restore()
  }
  if(bot.maxHp>0){
    const health=clamp(bot.hp/bot.maxHp,0,1)
    const barScale=Math.max(size,unit*.8)
    ctx.translate(0,-26*size-4*barScale)
    ctx.scale(barScale,barScale)
    rect(ctx,'#081532',-17,-3,34,6)
    rect(ctx,'#46557a',-16,-2,32,4)
    rect(ctx,health>.5?'#56ffc5':health>.25?'#ffda63':'#ff596c',-16,-2,32*health,4)
  }
  ctx.restore()
}

function starToken(item,gap){
  const [left,top,scale]=project(item.fork,item.level,gap)
  const size=scale*Math.min(width*.074,height*.078)
  ctx.save()
  ctx.translate(left,top)
  ctx.scale(size,size)
  glow(0,0,1.8,'#fca7ff')
  ctx.beginPath();ctx.arc(0,0,.94,0,Math.PI*2)
  ctx.fillStyle='#552595';ctx.fill()
  ctx.lineWidth=.09;ctx.strokeStyle='#ffe977';ctx.stroke()
  const points=[]
  for(let index=0;index<10;index++){
    const angle=index*Math.PI/5-Math.PI/2
    const radius=index%2?.36:.84
    points.push(Math.cos(angle)*radius,Math.sin(angle)*radius)
  }
  poly('#ffdd52',points)
  sparkle(.57*Math.cos(run.time*3),.57*Math.sin(run.time*3),.38)
  ctx.restore()
}

const whaleBody=new Path2D('M-118 -4 Q-112 -28 -59 -31 C-13 -35 27 -2 83 -13 Q99 -16 102 -29 Q106 -46 132 -50 Q127 -35 115 -26 Q136 -30 149 -15 Q124 -5 107 -16 C76 16 0 44 -80 28 Q-116 19 -118 -4Z')
const whaleFin=new Path2D('M-51 9 Q-25 50 33 52 Q4 36 -12 16Z')
function starWhale(){
  const phase=run.distance/run.length
  ctx.save()
  ctx.translate(width*(.93-phase*.83),height*(.34+.038*Math.cos(phase*9)))
  ctx.rotate(.12*Math.sin(phase*8))
  const size=Math.min(width/770,height/440)
  ctx.scale(size,size)
  ctx.globalAlpha=clamp(Math.min(phase,1-phase)*10,0,.95)
  const awake=run.stars>=10
  glow(0,0,150,awake?'#87fffd9c':'#8390ff56')
  const light=ctx.createLinearGradient(0,-28,0,35)
  light.addColorStop(0,awake?'#4efcff':'#8876ce')
  light.addColorStop(.25,'#263586');light.addColorStop(.72,'#061a4a');light.addColorStop(1,'#89bbfb')
  ctx.fillStyle=light
  ctx.strokeStyle=awake?'#a2fff5':'#c3bcff'
  ctx.lineWidth=1.5
  ctx.fill(whaleBody);ctx.stroke(whaleBody)
  ctx.save();ctx.clip(whaleBody)
  for(let index=0;index<57;index++)sparkle((index*37)%212-109,(index*53)%47-22,index%6?1.6:5)
  ctx.restore()
  ctx.fill(whaleFin);ctx.stroke(whaleFin)
  sparkle(-91,2,9)
  ctx.restore()
}

function renderFlight(){
  drawSky(reducedMotion.matches?0:run.lane*.19,reducedMotion.matches?0:-run.level*.3)
  if(run.stage===4)starWhale()
  if(run.burst){
    const rim=ctx.createRadialGradient(width/2,horizon,0,width/2,horizon,Math.hypot(width,height)*.56)
    rim.addColorStop(.45,'#5d25ed00')
    rim.addColorStop(1,'#cc44ffab')
    rect(ctx,rim,0,0,width,height)
  }
  runway()
  flightMarkers()
  speedLines()
  const planeSize=Math.min(width/370,height/290)
  const visible=run.items.filter(item=>item.distance-run.distance<=310)
  if(run.ghost&&Math.abs(run.ghost.distance-run.distance)<310&&run.ghost.distance>=run.distance-12)visible.push(run.ghost)
  for(const bot of run.bots){
    const gap=bot.distance-run.distance
    if(bot.distance<run.length&&gap>=-12&&gap<=310)visible.push(bot)
  }
  for(const item of visible.sort((first,second)=>second.distance-first.distance)){
    if(item.model!==undefined&&item!==run.ghost&&item.hp<=0)continue
    const gap=item.distance-run.distance
    const [left,top,scale]=project(position(item),item.level,gap)
    ctx.globalAlpha=clamp((310-gap)/140,0,1)
    if(item.model!==undefined){
      const size=planeSize*scale*.78
      ctx.globalAlpha*=item===run.ghost?.45:clamp((gap+12)/24,.1,.85)
      aircraft(left,top,size,item.model,item.tilt,false)
      if(item===run.ghost){
        const lift=planeSize*scale*22
        poly('#87fcff',[left-lift*.35,top-lift,left,top-lift*.65,left+lift*.35,top-lift])
      }else rivalStatus(item,left,top,size)
    }else{
      const size=scale*Math.min(width*.075,height*.081)
      const floor=project(0,-2,gap)[1]
      if(item.type!==4){
        rect(ctx,colors[item.type]+'8a',left,top,unit*scale,floor-top)
        ctx.fillStyle='#051432aa'
        ctx.beginPath();ctx.ellipse(left,floor,size*.68,size*.116,0,0,Math.PI*2);ctx.fill()
        rect(ctx,colors[item.type],left-size*.35,floor,size*.7,1.3*unit*scale)
      }
      drawPickup(item,left,top,size,gap)
      if(item.fork!==undefined)starToken(item,gap)
    }
  }
  ctx.globalAlpha=1
  const [left,top]=project(run.lane,run.level,0)
  const floor=project(0,-2,0)[1]
  rect(ctx,'#101936aa',left-20*planeSize,floor,40*planeSize,3*unit)
  rect(ctx,'#eeffff88',left,top+10*unit,unit,floor-top-10*unit)
  for(const level of [-1,0,1]){
    const marker=project(0,level,0)[1]
    rect(ctx,Math.abs(level-run.level)<.25?'#6bffef':'#fff9',left-4*unit,marker,9*unit,1.4*unit)
  }
  aircraft(left,top,planeSize,run.model,run.tilt,run.inv||run.burst,true)
  for(const particle of run.particles){
    const [origin,base]=project(particle.lane,particle.level,0)
    const phase=particle.age/.45,radius=(1-(1-phase)**3)*42*planeSize
    const across=origin+Math.cos(particle.angle)*radius,up=base+Math.sin(particle.angle)*radius-18*phase*unit
    glow(across,up,10*unit*(1-phase),'#ffac15')
    sparkle(across,up,5*unit*(1-phase))
  }
  if(run.flash)rect(ctx,'#f2335544',0,0,width,height)
  updateHud()
}
