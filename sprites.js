function drawPickup(item,left,top,size,gap) {
  const {type}=item, unit=size/64, span=size*3
  const upper=type===4?project(0,.25,gap)[1]:top-span/2
  const height=type===4?project(0,-2,gap)[1]-upper:span
  const tall=type===4?Math.round(height/unit):192
  const level=size<18?0:size<48?1:2
  const cache=(drawPickup.cache??=[[],[],[]])[level]
  if(cache[type]?.tall!==tall){
    const density=[.25,.75,2][level], layers=[], ink='#101831', ivory='#fffce1'
    function layer() {
      const sheet=document.createElement('canvas')
      sheet.width=192*density
      sheet.height=Math.ceil(tall*density)
      layers.push(sheet)
      const surface=sheet.getContext('2d')
      surface.setTransform(density,0,0,sheet.height/tall,sheet.width/2,type===4?0:sheet.height/2)
      surface.lineJoin='round'
      return surface
    }
    let brush=layer()
    function shade(start,end,...stops) {
      const gradient=brush.createLinearGradient(0,start,0,end)
      stops.forEach((color,index)=>gradient.addColorStop(index/(stops.length-1),color))
      return gradient
    }
    function plate(color,data,weight=0,edge=ink) {
      const path=new Path2D(data)
      if(weight){brush.strokeStyle=edge;brush.lineWidth=weight;brush.stroke(path)}
      brush.fillStyle=color;brush.fill(path)
    }
    function circle(radius,color,weight=0) {
      brush.beginPath();brush.arc(0,0,radius,0,Math.PI*2)
      if(weight){brush.strokeStyle=color;brush.lineWidth=weight;brush.stroke()}
      else{brush.fillStyle=color;brush.fill()}
    }
    function glow(color,blur=24){brush.shadowColor=color;brush.shadowBlur=blur*density/2}
    if(type===0){
      glow('#ffb21b')
      circle(51,'#713014')
      brush.shadowBlur=0
      circle(47,shade(-47,47,'#e57512','#fff58a','#f99510','#973412','#ffb72a','#a5390e'))
      for(let row=-39;row<=39;row+=6){
        const reach=Math.sqrt(47*47-row*row)
        rect(brush,'#7e290a88',-reach,row,reach*2,1)
      }
      brush=layer()
      circle(49,'#81300d')
      circle(46,shade(-46,46,ivory,'#ffdf47','#e97908','#ffda29','#fff7a1'))
      circle(38,shade(-38,38,'#a9470c','#f29705','#ffea50'))
      circle(34,shade(-34,34,'#ffcb23','#fff88a','#ffb309','#f47c0a'))
      plate('#fff084','M0 -29L9 -9 28 0 9 9 0 30 -9 9 -28 0 -9 -9Z',7,'#c15a0b')
      plate('#ff9d08','M0 0L9 -9 28 0ZM0 0L0 30 -9 9Z')
      plate('#fff','M-28 0L-9 -9 0 -29 0 0 9 9 0 30 0 0Z')
      glow('#fff9ae',14)
      plate('#fff','M-29 -61L-25 -37 -6 -32 -25 -28 -29 -8 -33 -28 -53 -32 -33 -36Z')
    }else if(type===1||type===2){
      const fast=type===1, light=fast?'#12ffeb':'#ff394d', hot=fast?'#bcffff':'#ffe594'
      glow(light,28)
      circle(59,ink,27)
      circle(60,light,18)
      brush.shadowBlur=0
      circle(50,hot,4)
      for(let blade=0;blade<12;blade++){
        plate('#203660','M-18 -67L5 -70 16 -54 -4 -52Z',3)
        plate(level?'#749ab9':light,'M-18 -67L5 -70 11 -62 -8 -60Z')
        if(level){
          plate(ivory,'M-18 -67L5 -70 7 -67 -13 -64Z')
          plate(light,'M-5 -59L10 -61 13 -57 -2 -55Z')
        }
        brush.rotate(Math.PI/6)
      }
      brush=layer()
      brush.scale(1,fast?1:-1)
      glow(light,13)
      for(let arrow=0;arrow<2;arrow++){
        plate(shade(-34,-2,'#fff',hot,light),'M-28 -15L0 -34 28 -15 28 1 0 -16 -28 1Z',10)
        plate('#fff','M-28 -15L0 -34 28 -15 0 -26Z')
        brush.translate(0,31)
      }
    }else if(type===3||type===5){
      const moving=type===5, lava=moving?'#bb39ff':'#ff321d', core=moving?'#ffe2ff':'#fff286'
      if(moving)brush.rotate(-.61)
      plate(shade(-63,55,'#636586','#302c49','#17172e'),'M-63 -13L-44 -46 -13 -62 20 -57 46 -38 49 -22 63 -5 55 26 33 54 6 61 -10 53 -32 54 -55 27Z',6)
      plate('#9b8490','M-63 -13L-44 -46 -13 -62 20 -57 5 -41 -33 -30Z')
      plate('#ffda9c','M-63 -13L-44 -46 -13 -62 -39 -42Z')
      plate('#595374','M-13 -62L-6 -36 -33 -30ZM20 -57L46 -38 30 -28 5 -41Z')
      plate('#1b1a34','M-63 -13L-33 -30 -38 8 -55 27ZM-6 -36L30 -28 14 -9ZM46 -38L49 -22 63 -5 26 17 31 -23Z')
      plate('#514965','M-33 -30L-6 -36 14 -9 -15 4ZM-55 27L-38 8 -21 23 -32 54Z')
      plate('#0c1025','M-32 54L-21 23 26 17 55 26 33 54 6 61 -10 53Z')
      plate('#423b5f','M26 17L63 -5 55 26 33 54ZM-21 23L2 38 6 61 -10 53 -32 54Z')
      const fissure='M41 -41L16 -23 21 -10 2 5 5 20 -24 38 -32 54 -28 33 -4 17 -10 3 12 -13 9 -27ZM-6 7L-29 -8 -42 -4 -62 -13 -41 -9 -28 -14 -5 0ZM0 17L22 9 38 21 55 26 35 25 21 15 2 21Z'
      glow(lava,22)
      plate(lava,fissure,level?4:7,lava)
      plate(core,fissure)
      plate(lava,'M-38 -30L-26 -28 -15 -35 -24 -24 -28 -12 -29 -25ZM20 -13L37 -6 54 -8 37 -2ZM5 43L17 32 12 44ZM-31 16L-43 24 -39 7 -39 19Z')
    }else if(type===4){
      plate('#18213d',`M-55 26H55L46 66V${tall-30}L58 ${tall}H-58L-46 ${tall-30}V66Z`,4)
      rect(brush,shade(42,tall,'#34436a','#12203c','#42547a'),-38,40,58,tall-40)
      rect(brush,'#61799a',-45,46,9,tall-46)
      rect(brush,'#ffe4a7',-45,46,3,tall-46)
      rect(brush,'#627394',18,44,7,tall-44)
      for(let row=61;row<tall-42;row+=27){
        rect(brush,'#101632',-36,row-4,54,15)
        rect(brush,'#74ebff',-31,row,42,5)
        rect(brush,'#4081ac',30,row-4,10,5)
      }
      plate('#acdfff30','M-36 50H18L-36 116ZM18 60V72L-36 136V124Z')
      plate(shade(tall-36,tall,'#8095ad','#354665','#232e50'),`M-57 ${tall}l13 -31 65 -5 23 5 13 31Z`)
      plate('#141c36',`M20 ${tall-36}l24 5 13 31H20Z`)
      plate('#273553','M-58 15L-42 3H40L58 15V40L24 52H-39L-58 40Z',5)
      plate(shade(4,51,ivory,'#92afc6','#526485'),'M-58 15L-42 3H40L23 15V52H-39L-58 40Z')
      plate(ink,'M-58 17H23L58 13V35L23 42H-58ZM-49 17V7L-44 1H-28V17ZM26 16V1H42L47 7V14Z')
      glow('#ff3d45',17)
      plate('#ff5145','M-56 20H23L56 16V30L23 36H-56ZM-46 14V6H-31V14ZM29 13V6H44V11Z')
      plate('#fff6bb','M-52 22H18V28H-52ZM28 21L52 18V23L28 27ZM-43 7H-34V10H-43ZM32 7H41V10H32Z')
    }else if(type===6){
      const cross='M-13 -51H13L19 -45V-19H45L51 -13V13L45 19H19V45L13 51H-13L-19 45V19H-45L-51 13V-13L-45 -19H-19V-45Z'
      glow('#37ff80')
      plate(shade(-51,51,ivory,'#75ff98','#14d768','#037557'),cross,10,'#103432')
      brush.scale(.8,.8)
      plate(shade(-51,51,'#53f980','#00bc61','#039058'),cross,4,'#dbffb9')
      plate('#f7ffdf','M-8 -35H8V-8H35V8H8V35H-8V8H-35V-8H-8Z')
    }
    cache[type]={tall,layers}
  }
  const [body,detail]=cache[type].layers
  if(type===0){
    const turn=Math.sin(run.time*3), wide=span*(.87-.44*turn*turn), offset=size*.095*turn
    const face=wide-Math.abs(offset)*4
    ctx.drawImage(body,left-wide/2,upper,wide,span)
    ctx.drawImage(detail,left-face/2+offset,upper,face,span)
  }else if(type===1||type===2){
    const phase=run.time*(type===1?1:-1)
    ctx.save();ctx.translate(left,top);ctx.rotate(phase*.55)
    ctx.drawImage(body,-span/2,-span/2,span,span)
    ctx.restore()
    ctx.drawImage(detail,left-span/2,upper-unit*3*Math.sin(phase*5),span,span)
  }else ctx.drawImage(body,left-span/2,upper,span,height)
}
