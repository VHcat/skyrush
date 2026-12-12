const world=document.querySelector('#world')
const ctx=world.getContext('2d',{alpha:false})
const sky=document.createElement('canvas')
const bg=sky.getContext('2d')
const clamp=(value,low,high)=>Math.max(low,Math.min(high,value))
const reducedMotion=matchMedia('(prefers-reduced-motion: reduce)')
const sectors=['星环云海','暮光之城','极光冰川','风暴王座','日蚀边境']
const liveries=['#ff6c3c','#1dfac3','#bf7cff','#ffcc25']
let width,height,horizon,mobile,unit

function poly(color,points,target=ctx){
  target.fillStyle=color
  target.beginPath()
  for(let index=0;index<points.length;index+=2)target.lineTo(points[index],points[index+1])
  target.closePath()
  target.fill()
}
function rect(target,color,left,top,wide,tall){
  target.fillStyle=color
  target.fillRect(left,top,wide,tall)
}
function gradient(target,across,down,stops){
  const paint=target.createLinearGradient(0,0,across,down)
  for(const [position,color] of stops)paint.addColorStop(position,color)
  return paint
}
function glow(left,top,radius,color){
  const paint=ctx.createRadialGradient(left,top,0,left,top,radius)
  paint.addColorStop(0,color)
  paint.addColorStop(1,color.slice(0,7)+'00')
  rect(ctx,paint,left-radius,top-radius,radius*2,radius*2)
}
function loadArt(file,repaint=false){
  const asset=new Image()
  if(repaint)asset.onload=paintSky
  asset.src=file+'.webp'
  return asset
}
const azura=loadArt('azura',true)
const swallow=loadArt('swallow')
const hulls=[swallow]
function hull(model){
  if(!swallow.naturalWidth)return null
  if(!hulls[model]){
    const image=document.createElement('canvas')
    image.width=swallow.naturalWidth
    image.height=swallow.naturalHeight
    const surface=image.getContext('2d')
    surface.filter='hue-rotate('+[0,161,265,44][model]+'deg)'
    surface.drawImage(swallow,0,0)
    hulls[model]=image
  }
  return hulls[model]
}

function resize(){
  mobile=innerWidth<720||innerHeight>innerWidth*1.12
  const density=Math.min(devicePixelRatio,2,Math.sqrt(2100000/(innerWidth*innerHeight)))
  width=world.width=Math.round(innerWidth*density)
  height=world.height=Math.round(innerHeight*density)
  sky.width=Math.ceil(width*1.06)
  sky.height=Math.ceil(height*1.06)
  unit=Math.min(width/640,height/380)
  horizon=height*.45
  paintSky()
}

function paintSky(){
  if(!width)return
  const zone=run?.zone??run?.stage??0
  const frameWidth=azura.naturalWidth
  const frameHeight=azura.naturalHeight
  const wide=sky.width,tall=sky.height
  rect(bg,gradient(bg,0,tall,[[0,'#07184a'],[.6,'#269ade'],[1,'#18376a']]),0,0,wide,tall)
  if(frameWidth){
    const factor=Math.max(wide/frameWidth,tall/frameHeight)
    const focus=run?.5:.67
    const left=(frameWidth-wide/factor)*focus
    const top=(frameHeight-tall/factor)*(run?.63:.26)
    bg.save()
    bg.filter=['none','sepia(.84) hue-rotate(315deg) saturate(2.4) brightness(.83)','hue-rotate(-35deg) brightness(.58)','hue-rotate(55deg) brightness(.51)','saturate(.58) brightness(.32)'][zone]
    if(zone%2){bg.translate(wide,0);bg.scale(-1,1)}
    bg.drawImage(azura,left,top,wide/factor,tall/factor,0,0,wide,tall)
    bg.restore()
  }
  if(run){
    if(zone)weather(zone,wide,tall)
    rect(bg,gradient(bg,0,tall,[[0,'#00153aaa'],[.27,'#04285d05'],[.44,'#0718440a'],[.7,'#0a184558'],[1,'#000c30b0']]),0,0,wide,tall)
  }else{
    if(!mobile)rect(bg,gradient(bg,wide,0,[[0,'#011841ac'],[.29,'#07225959'],[.56,'#10284e00']]),0,0,wide,tall)
    rect(bg,gradient(bg,0,tall,[[0,'#07194173'],[.22,'#05132d00'],[mobile?.45:.73,'#061b4700'],[.95,'#001334af'],[1,'#021031de']]),0,0,wide,tall)
  }
}

function weather(zone,wide,tall){
  bg.save()
  const hue=['','#ff7648','#04decd','#a34bff','#e8923e'][zone]
  rect(bg,gradient(bg,0,tall,[[0,'#030b2cb3'],[.42,hue+'73'],[.85,'#030e3800']]),0,0,wide,tall)
  for(let index=0;index<155;index++){
    rect(bg,'#ffffffa0',wide*((index*.613)%1),tall*((index*index*.13673)%.48),unit,unit)
  }
  if(zone===2){
    bg.globalCompositeOperation='lighter'
    const aurora=gradient(bg,0,tall*.29,[[0,'#338aff00'],[.55,'#00dc9c16'],[1,'#57fac15e']])
    for(let col=0;col<wide;col+=2){
      const phase=col/wide
      const wave=Math.sin(phase*8)*.07+Math.sin(phase*17)*.024
      rect(bg,aurora,col,0,2,tall*(.27+wave+Math.sin(col*123)*.009))
    }
  }else if(zone===3){
    bg.strokeStyle='#ffedff';bg.shadowColor='#ff80ff';bg.shadowBlur=14*unit
    for(const side of [-1,1]){
      bg.beginPath()
      for(let step=0;step<44;step++)bg.lineTo(wide*(.5+side*(.31+step*.002+Math.sin(step*2)*.012)),tall*(.03+step*.01))
      bg.lineWidth=unit;bg.stroke();bg.stroke()
    }
  }else{
    const radius=Math.min(wide*.14,tall*.115),left=wide*(zone===1?.73:.285),top=tall*.28
    const corona=bg.createRadialGradient(left,top,radius*.96,left,top,radius*2.35)
    corona.addColorStop(0,'#fffce8')
    corona.addColorStop(.06,'#ffce78')
    corona.addColorStop(.23,'#ff994761')
    corona.addColorStop(1,'#ff862100')
    rect(bg,corona,0,0,wide,tall)
    bg.beginPath();bg.arc(left,top,radius*.97,0,Math.PI*2)
    bg.fillStyle=zone===1?'#fff5cc':'#090e20'
    bg.fill()
  }
  bg.restore()
}

const gaze={across:0,down:0,targetAcross:0,targetDown:0}
window.addEventListener('pointermove',event=>{
  if(event.pointerType!=='mouse'||run)return
  gaze.targetAcross=event.clientX/innerWidth-.5
  gaze.targetDown=event.clientY/innerHeight-.5
})
function drawSky(across,down){
  ctx.drawImage(sky,Math.round((width-sky.width)*(.5+across)),Math.round((height-sky.height)*(.5+down)))
}
function sparkle(left,top,size){
  glow(left,top,size,'#95faff88')
  ctx.save()
  ctx.translate(left,top)
  ctx.scale(size,size)
  poly('#ffffff',[0,-.7,.08,-.08,1,0,.08,.08,0,.7,-.08,.08,-1,0,-.08,-.08])
  ctx.restore()
}
function contrail(left,top,angle,thickness,phase){
  ctx.save()
  ctx.translate(left,top)
  ctx.rotate(angle)
  ctx.scale(1,thickness*(1+.04*Math.sin(phase*24)))
  ctx.globalCompositeOperation='lighter'
  for(const size of [3,1,.38]){
    const beam=gradient(ctx,540,0,[[0,'#fff7c9'],[.28,'#35dfff'],[1,'#499aff00']])
    ctx.globalAlpha=size>1?.2:.78
    poly(beam,[0,-size,650,-size*.1,650,size*1.5,0,size])
  }
  ctx.restore()
}

function showcase(time,model){
  if(reducedMotion.matches)time=0
  const ease=reducedMotion.matches?0:.055
  gaze.across+=(gaze.targetAcross-gaze.across)*ease
  gaze.down+=(gaze.targetDown-gaze.down)*ease
  drawSky(gaze.across*.38,gaze.down*.42+Math.sin(time*.33)*.06)
  for(let index=0;index<35;index++){
    const phase=(index*.618+time*(.06+index%5*.013))%1
    const left=width*phase,top=height*((index*.761+.32)%1)-left*.22
    const length=(5+index%6*7)*unit
    poly(index%3?'#e2faff69':'#fff9cdaf',[left,top,left+length,top-length*.22,left,top+unit*.84])
  }
  const plane=hull(model)
  if(!plane)return
  const wide=Math.min(width*(mobile?.884:.56),height*(mobile?.535:1.02))
  const tall=wide*.5
  ctx.save()
  ctx.translate(width*((mobile?.5:.69)+gaze.across*.035),height*(mobile?.374:.554)+tall*(Math.sin(time*1.55)*.021+gaze.down*.085))
  ctx.rotate(-.055+.024*Math.sin(time*.88)+gaze.down*.065)
  ctx.scale(wide/1000,tall/500)
  ctx.translate(-500,-250)
  contrail(616,115,-.38,14,time)
  contrail(773,174,-.36,18,time)
  ctx.drawImage(plane,0,0,1000,500)
  sparkle(423,168,22+14*Math.sin(time*2.6))
  ctx.restore()
}
