const challenges=[
  ['星火初燃','首次发动星能爆发',()=>run.bursts>0],
  ['精准导航','达成 20 连击',()=>run.bestStreak>=20],
  ['逐影者','完成一次每日逐影',success=>success&&run.daily],
  ['逆风冠军','在人机竞速中夺冠',success=>success&&run.mode==='race'&&rank()===1],
  ['穿越五境','完成五段冒险远征',success=>success&&run.mode==='tour'],
  ['无瑕飞行','零碰撞完成远征',success=>success&&run.mode==='tour'&&!run.crashes],
  ['星鲸领航员','单局收齐 15 星标并通关',success=>success&&run.stars===15]
]

function recordFlight(success){
  const log=save.log
  log.streak=Math.max(log.streak,run.bestStreak)
  log.stars=Math.max(log.stars,run.stars)
  if(success&&run.mode==='race')log.race=Math.min(log.race||Infinity,run.time)
  const newBadges=[]
  for(const [name,,test] of challenges){
    if(log.badges.includes(name)||!test(success))continue
    log.badges.push(name)
    newBadges.push(name)
  }
  persist()
  return newBadges.length?'新徽章 · '+newBadges.join('、'):''
}
function musicButton(){
  return button(save.music?'飞行配乐 · 开':'飞行配乐 · 关','music')
}
function journal(){
  const log=save.log
  const status=`最高 ${log.streak} 连击 · 单局星标 ${log.stars}/15 · 竞速 ${log.race?log.race.toFixed(2)+' 秒':'暂无成绩'}`
  const cards=challenges.map(([name,task])=>{
    const done=log.badges.includes(name)
    return row(name,task,`<b style="color:${done?'#ffde6c':'#9ebad2'}">${done?'★ 已达成':'未达成'}</b>`)
  })
  modal('飞行日志',status,musicButton()+button('远征指南','brief')+
    (save.aurora?button('星鲸尾焰 · '+(save.trail?'开':'关'),'trail'):'')+
    `<h3>航行徽章　${log.badges.length} / ${challenges.length}</h3>`+cards.join(''))
}
function briefing(){
  modal('星鲸领航计划','五段航线 · 起飞消耗 10 燃油',
    row('追随青色航迹','方向键 / WASD 或滑动换位，空格或点击发动技能。青环加速，红环减速，绿十字修复。','')+
    row('★ 星标岔路','每段有 3 处岔路。与金币同高，换到金星标注的列，手动收集星标。带走至少 10 枚并通关，解锁星鲸尾焰。','')+
    row('星能爆发','连续拾取，精准对齐充能更快。充满后按 Shift 或点击星能键，获得 4 秒无敌、极速和磁吸。','')+
    button('出发 · 10 燃油','start','tour'))
}
