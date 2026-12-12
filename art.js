const world = document.querySelector('#world')
const ctx = world.getContext('2d')
const sky = document.createElement('canvas')
const bg = sky.getContext('2d')
let width, height, mobile, horizon, unit
const clamp = (value, low, high) => Math.max(low, Math.min(high, value))
function poly(color, points, target = ctx) {
  target.fillStyle = color
  target.beginPath()
  for (let index = 0; index < points.length; index += 2) target.lineTo(points[index], points[index+1])
  target.closePath()
  target.fill()
}
function rect(target, color, left, top, wide, tall) {
  target.fillStyle = color
  target.fillRect(Math.round(left), Math.round(top), Math.ceil(wide), Math.ceil(tall))
}
function resize() {
  mobile = innerWidth < 720 || innerHeight > innerWidth * 1.12
  width = world.width = sky.width = Math.round(innerWidth / Math.max(1.3, innerHeight / 400))
  height = world.height = sky.height = Math.round(innerHeight / Math.max(1.3, innerHeight / 400))
  unit = Math.min(width / 640, height / 380)
  horizon = Math.round(height * (run ? .49 : mobile ? .52 : .68))
  paintSky()
}
function paintSky() {
  let seed = 164
  const random = () => (seed = seed * 16807 % 2147483647) / 2147483647
  const palette = [
    ['#141543','#503a97','#c455a3','#ff817c','#ffcf82'],
    ['#061933','#155788','#23a8b6','#72ded9','#ffe5af'],
    ['#070822','#1f1e62','#503d98','#a967d9','#f897bf']
  ][run ? run.stage % 3 : 0]
  const gradient = bg.createLinearGradient(0,0,0,horizon)
  palette.forEach((color,index) => gradient.addColorStop(index/4,color))
  rect(bg,gradient,0,0,width,height)
  for(let index=0;index<width*.37;index++) {
    const left=random()*width, top=random()*horizon*.67
    rect(bg,'#ffe4df99',left,top,1,1)
    if(index%17===0){rect(bg,'#fff8',left-1,top,3,1);rect(bg,'#fff8',left,top-2,1,5)}
  }
  const sunX = Math.round(width*(run?.5:mobile?.67:.755))
  const radius = Math.round(Math.min(height*.165,width*.18))
  const sunY = Math.round(horizon*(run?.82:mobile?.61:.57))
  const glow=bg.createRadialGradient(sunX,sunY,radius*.6,sunX,sunY,radius*2.25)
  glow.addColorStop(0,'#ffbf65aa');glow.addColorStop(1,'#ff756000')
  rect(bg,glow,0,0,width,height)
  const disc=bg.createLinearGradient(0,sunY-radius,0,sunY+radius)
  disc.addColorStop(0,'#fffac3');disc.addColorStop(.55,'#ffda7a');disc.addColorStop(1,'#ff8682')
  for(let row=-radius;row<=radius;row++) {
    const span=Math.sqrt(radius*radius-row*row)
    if(row<0 || row%9>row/radius*4) rect(bg,disc,sunX-span,sunY+row,span*2,1)
  }
  for(let index=0;index<48;index++) {
    const left=random()*width, top=horizon*(.23+random()*.74)
    if(Math.abs(left-sunX)<radius*1.18) continue
    const size=6+random()*19
    for(let step=-12;step<=12;step++) {
      const tall=Math.floor(Math.max(0,1-Math.abs(step)/12)*size*(.45+random()*.55)/2)*2
      const start=left+step*size*.32
      rect(bg,top<horizon*.6?'#8450ac':'#e26a98',start,top-tall,size*.33,tall)
      rect(bg,top<horizon*.6?'#ed79aa':'#ffab89',start,top,size*.33,2)
    }
    rect(bg,'#ffb393',left-size*4,top+5,size*3,1)
  }
  for(let layer=0;layer<3;layer++) {
    let left=0
    while(left<width){
      const wide=4+Math.floor(random()*(10+layer*7))
      const tall=Math.round((10+random()*55)*(1+layer*.28)*(1-Math.exp(-Math.abs(left-sunX)/width*5)*.85))
      const color=['#aa4e91','#613883','#282359'][layer]
      const top=horizon-tall
      rect(bg,color,left,top,wide,tall)
      rect(bg,color,left+wide*.2,top-4,wide*.57,5)
      if(random()<.32){rect(bg,color,left+3,top-15,1,16);rect(bg,'#ff957b',left+3,top-15,1,1)}
      rect(bg,'#ff918599',left<sunX?left+wide-1:left,top,1,tall)
      for(let row=top+3;row<horizon;row+=4)for(let col=left+2;col<left+wide-2;col+=4)
        if(random()<.31)rect(bg,random()<.6?'#ffac81':'#be78da',col,row,2,1)
      left+=wide
    }
  }
  const sea=bg.createLinearGradient(0,horizon,0,height)
  sea.addColorStop(0,'#bb539b');sea.addColorStop(.38,'#523584');sea.addColorStop(1,'#161639')
  rect(bg,sea,0,horizon,width,height-horizon)
  for(let index=0;index<width*2;index++){
    const left=random()*width, depth=random()**2*(height-horizon)
    rect(bg,Math.abs(left-sunX)<random()*(radius+depth*.5)?'#ffb581aa':random()<.5?'#ff8aba55':'#27206155',left,horizon+depth,random()*(9+depth*.28),1)
  }
}
const liveries = [['#ff522c','#ff9b3c','#a42b43'],['#16dcae','#aeffdb','#087687'],['#9850ed','#ec99ff','#542c99'],['#ffb621','#fff17b','#bc581b']]
function showcase(time, model) {
  ctx.drawImage(sky,0,0)
  const shade=ctx.createLinearGradient(0,0,width,0)
  shade.addColorStop(0,'#0e1035db'); shade.addColorStop(.6,'#14103700')
  if(!mobile)rect(ctx,shade,0,0,width,height)
  const fade=ctx.createLinearGradient(0,height*.63,0,height)
  fade.addColorStop(0,'#12132d00');fade.addColorStop(1,'#080c24eb');rect(ctx,fade,0,0,width,height)
  ctx.save()
  ctx.translate(width*(mobile?.53:.70),height*(mobile?.374:.515)+Math.sin(time*2)*3)
  const scale=Math.min(width*(mobile?.00345:.00204),height*.0038)
  ctx.scale(scale,scale)
  const [red,light,dark]=liveries[model], ink='#141634', shadow='#3d4877', steel='#8194bc', white='#fff8dc'
  for(const offset of [-20,18]) {
    ctx.save();ctx.translate(60,offset-9)
    const trail=ctx.createLinearGradient(0,0,190,0)
    trail.addColorStop(0,'#fffbc3');trail.addColorStop(.18,'#ff8a34');trail.addColorStop(1,'#ff376700')
    poly(trail,[0,-6,230,-69,211,-55,0,7]);poly('#fff9af',[0,-4,57+Math.sin(time*19)*7,-16,0,4]);ctx.restore()
  }
  poly(ink,[-43,4,-87,-51,-80,-56,18,-27,56,-29,56,-8])
  poly(steel,[-39,0,-80,-52,27,-22,32,-10]);poly(white,[-80,-52,18,-25,-15,-23]);poly(red,[-79,-51,-54,-44,-39,-24,-58,-33])
  poly(ink,[9,-14,29,-58,44,-61,47,-33,92,-44,98,-39,67,-21,61,-11])
  poly(red,[16,-20,31,-56,41,-58,44,-27]);poly(white,[27,-44,42,-50,42,-45,25,-39]);poly(steel,[43,-30,93,-42,67,-26])
  poly(ink,[-109,34,-80,13,-17,-14,44,-35,60,-34,72,-23,66,-11,17,11,-70,39,-104,40])
  poly(shadow,[-103,36,43,-27,66,-28,65,-13,-70,36]);poly(white,[-105,35,-78,15,-12,-11,47,-32,59,-31,13,-8,-72,26]);poly(steel,[-98,35,-13,-2,27,-9,-35,19])
  poly(red,[-105,36,-77,16,-64,12,-72,28]);poly(dark,[-104,37,-71,29,-74,35]);poly(light,[-101,34,-78,17,-74,18])
  poly(ink,[-67,12,-50,-6,-28,-15,-11,-15,0,-8,-30,6,-59,15]);poly('#16527c',[-61,10,-48,-4,-27,-13,-13,-12,-6,-8,-34,4]);poly('#43dbe9',[-60,9,-47,-4,-26,-12,-20,-12,-38,-1]);poly('#dffffb',[-53,2,-45,-5,-31,-10,-44,-3]);poly(ink,[-36,-10,-31,-11,-26,3,-29,4])
  poly(red,[-63,19,19,-13,26,-9,-50,18]);poly(ink,[-28,12,41,-16,60,-14,55,0,5,20])
  poly(ink,[21,0,66,-11,105,0,103,6,58,9,24,7]);poly(steel,[40,0,67,-8,100,2,58,5]);poly(red,[69,-7,99,1,81,3])
  poly(ink,[-19,7,49,-17,69,-16,78,-6,71,4,8,23,-15,19]);poly(shadow,[-14,9,64,-13,70,2,7,20,-12,17]);poly(white,[-13,8,48,-15,65,-13,10,10]);poly(red,[28,-7,51,-15,64,-13,44,-5]);poly(ink,[59,-13,68,-14,75,-6,70,2,59,4,54,-5]);poly('#ff672f',[62,-10,68,-11,73,-5,69,0,62,1,58,-5]);poly('#fff79c',[64,-8,68,-8,70,-4,65,-1,62,-4])
  poly(ink,[20,-5,54,-48,70,-50,58,-12]);poly(red,[25,-9,55,-46,67,-47,56,-14]);poly(white,[44,-30,63,-35,61,-29,38,-24]);poly(dark,[34,-11,58,-22,55,-14])
  ctx.scale(1+model*.06,1)
  poly(ink,[-41,14,17,0,97,56,80,62,-21,30]);poly(steel,[-35,15,16,3,91,56,79,58,-18,28]);poly(white,[-35,15,16,3,81,50,-14,23]);poly(red,[6,27,37,20,68,42,48,45]);poly(dark,[6,27,48,45,53,50,15,38]);poly(light,[6,27,37,20,41,23,12,30]);poly(red,[61,48,79,49,91,56,80,58]);poly(ink,[-20,27,34,5,40,7,-13,31]);poly(shadow,[-15,27,28,9,4,22]);ctx.restore()
}
