const voyage=(()=>{
  const charge=amount=>run.charge=Math.min(100,run.charge+amount)
  const repair=amount=>run.armor=Math.min(run.max,run.armor+amount*armorUnit)
  const coinValue=()=>Math.round(run.value*3)
  const choose=list=>list[Math.floor(Math.random()*list.length)]
  const upgrades=[
    {
      name:'应急整备',effect:`立即恢复 ${2*armorUnit} 血量，拾取修复 +12 星能`,symbol:'repair',
      equip(){repair(2)},
      hit(type){if(type===6)charge(12)}
    },
    {
      name:'超巡涡轮',effect:'巡航 +12%，每枚金币额外 +1',symbol:'wind',
      equip(){run.speed*=1.12},
      coin:()=>1
    },
    {
      name:'广域磁翼',effect:'金币拾取范围扩大 60%',symbol:'magnet',
      equip(){run.range*=1.6}
    },
    {
      name:'精炼货舱',effect:'金币基础价值提升 50%',symbol:'gold',
      equip(){run.value*=1.5}
    },
    {
      name:'速冷芯片',effect:'技能冷却时间缩短 20%',symbol:'cool',
      equip(){
        run.delay*=.8
        run.cool*=.8
      }
    },
    {
      name:'缓冲装甲',effect:'撞后无敌 +1 秒，减速时间减半',symbol:'shield',
      equip(){run.guard+=1},
      hit(type){if(type>=2&&type<=5)run.slow*=.5}
    },
    {
      name:'引力尾流',effect:'穿环加速 +1 秒，同步磁吸',symbol:'wake',
      hit(type){
        if(type!==1)return
        run.boost+=1
        run.magnet=Math.max(run.magnet,run.boost)
      }
    },
    {
      name:'回收工坊',effect:`每拾取 8 枚金币恢复 ${armorUnit} 血量`,symbol:'recycle',
      hit(type){
        if(type===0&&++run.voyage.salvage%8===0)repair(1)
      }
    },
    {
      name:'联动点火',effect:'技能附带 3 秒加速和磁吸',symbol:'ignite',
      skill(){
        run.slow=0
        run.boost=Math.max(run.boost,3)
        run.magnet=Math.max(run.magnet,3)
      }
    },
    {
      name:'精准充能',effect:'每 4 连击额外获得 12 星能',symbol:'aim',
      hit(type){
        if([0,1,6,7].includes(type)&&run.streak>0&&run.streak%4===0)charge(12)
      }
    },
    {
      name:'星焰镀层',effect:'星能爆发时每枚金币额外 +3',symbol:'star',
      coin:()=>run.burst>0?3:0
    },
    {
      name:'环流发电',effect:'穿环 +12 星能，技能冷却 −2 秒',symbol:'energy',
      hit(type){
        if(type!==1)return
        charge(12)
        run.cool=Math.max(0,run.cool-2)
      }
    }
  ]

  function exchangeCoins(type,indices){
    const coins=run.items.filter(item=>item.type===0&&item.fork===undefined)
    for(const index of indices)if(coins[index])coins[index].type=type
  }

  const steady=[
    {
      name:'维修站',symbol:'repair',condition:'3 枚金币换成修复',benefit:'拾取修复 +4 金币',links:[0,9],
      enter(){exchangeCoins(6,[3,11,19])},
      reward:leg=>leg.repairs*4
    },
    {
      name:'能量场',symbol:'energy',condition:'起飞时技能就绪',benefit:'技能冷却减半',links:[4,8],
      enter(){run.cool=0}
    },
    {
      name:'晴空湾',symbol:'star',condition:'移除全部减速环',benefit:'穿环 +18 星能',links:[9,10,11],
      enter(){run.items=run.items.filter(item=>item.type!==2)},
      hit(type){if(type===1)charge(18)}
    }
  ]
  const daring=[
    {
      name:'顺风带',symbol:'wind',condition:'提速 15%，多 3 环',benefit:'穿环 +10 金币',links:[6,11],
      enter(){exchangeCoins(1,[5,12,19])},
      reward:leg=>leg.rings*10
    },
    {
      name:'淘金潮',symbol:'gold',condition:'修复全部换成金币',benefit:'拾取金币收益翻倍',links:[1,2,3,7,10],
      enter(){for(const item of run.items)if(item.type===6)item.type=0}
    },
    {
      name:'雷暴峡',symbol:'storm',condition:'减速环变成移动岩',benefit:'无伤抵达 +80 金币',links:[5,8,9],
      enter(){for(const item of run.items)if(item.type===2)item.type=5},
      reward:leg=>leg.damaged?0:80
    }
  ]

  function applyRoute(){
    const state=run.voyage??={salvage:0,base:coinValue()}
    state.leg={coins:0,rings:0,repairs:0,damaged:false,extra:0}
    const route=state.route
    run.event=route?`${route.name} · ${route.benefit}`:''
    route?.enter()
  }

  function onHit(type){
    const {route,leg,base}=run.voyage
    if(type===0){
      leg.coins++
      const multiplier=run.event.startsWith('淘金潮')?2:1
      let bonus=0
      for(const index of run.perks)bonus+=upgrades[index].coin?.()??0
      if(bonus)collect(bonus*multiplier)
      leg.extra+=(coinValue()+bonus)*multiplier-base
    }else if(type===1)leg.rings++
    else if(type===6)leg.repairs++
    else if(type>=3&&type<=5)leg.damaged=true
    route?.hit?.(type)
    for(const index of run.perks)upgrades[index].hit?.(type)
  }

  function onSkill(){
    for(const index of run.perks)upgrades[index].skill?.()
  }

  function settle(){
    const {leg,route}=run.voyage
    if(leg.summary)return leg.summary
    const reward=route?.reward?.(leg)??0
    if(reward)collect(reward)
    const extra=leg.extra+reward
    const result=route?.name==='雷暴峡'&&leg.damaged?'无伤挑战失败':`拾币 ${leg.coins} · 穿环 ${leg.rings}`
    leg.summary=result+(extra?` · 额外 +${extra} 金币`:'')
    return leg.summary
  }

  function describe(){
    return run.perks.map(index=>upgrades[index].name).join(' · ')||'尚未装配强化'
  }

  function draw(routes){
    const pool=upgrades.map((upgrade,index)=>index).filter(index=>!run.perks.includes(index)&&(index!==0||run.armor<run.max))
    const take=preferred=>{
      const matches=pool.filter(index=>preferred.includes(index))
      const choice=choose(matches.length?matches:pool)
      pool.splice(pool.indexOf(choice),1)
      return choice
    }
    const choices=routes.map(route=>take(route.links))
    choices.splice(Math.floor(Math.random()*3),0,take([1,6,7,8,9]))
    return choices
  }

  const symbols={
    repair:'M5 5h14l3 5v9H2v-9z M9 5V3h6v2 M12 9v7 M8.5 12.5h7',
    wind:'M2 7h10l3 5-3 5H2 M9 3h7l6 9-6 9H9 M4 12h6',
    magnet:'M4 4h5v10a3 3 0 0 0 6 0V4h5v10a8 8 0 0 1-16 0z M4 9h5 M15 9h5',
    gold:'M12 2a10 10 0 1 0 0 20 10 10 0 1 0 0-20z M12 6l1.8 4.2L18 12l-4.2 1.8L12 18l-1.8-4.2L6 12l4.2-1.8z',
    cool:'M20 8a9 9 0 1 0 1 7 M20 3v5h-5 M12 7v6l4 2',
    shield:'M12 2l9 3v6q0 7-9 11-9-4-9-11V5z M8 12l3 3 5-6',
    wake:'M2 8h8 M4 12h9 M2 16h8 M11 5c7-10 8 24 0 14 M15 3c10-4 10 22 0 18',
    recycle:'M3 11a9 9 0 0 1 16-5l1 2 M20 3v5h-5 M21 13a9 9 0 0 1-16 5l-1-2 M4 21v-5h5 M12 9v6 M9 12h6',
    ignite:'M14 2q-2 6 3 9l2-4c7 13-4 15-7 15s-11-2-8-13l3 3q0-7 7-10z M9 20l3-6 3 6',
    aim:'M12 4a8 8 0 1 0 0 16 8 8 0 1 0 0-16z M12 2v5 M12 17v5 M2 12h5 M17 12h5 M11 12h2',
    star:'M12 2l3 7 7 3-7 3-3 7-3-7-7-3 7-3z M19 2v4 M17 4h4',
    energy:'M14 2L4 14h7l-1 8 10-13h-7z',
    storm:'M6 16a5 5 0 0 1 0-10 6 6 0 0 1 11 1 5 5 0 0 1 1 10 M13 9l-4 6h6l-5 7'
  }
  const badge=symbol=>`<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="${symbols[symbol]}"/></svg>`

  function routeCard(route,index){
    return `<button class="voyage-route" data-voyage="route" data-index="${index}" aria-pressed="false">
      ${badge(route.symbol)}<strong>${route.name}</strong><small>${index?'冒险':'稳健'}</small>
      <span>${route.condition}</span><b>${route.benefit}</b>
    </button>`
  }

  function upgradeCard(index){
    const upgrade=upgrades[index]
    return `<button class="voyage-upgrade" data-voyage="upgrade" data-index="${index}" aria-pressed="false">
      ${badge(upgrade.symbol)}<strong>${upgrade.name}</strong><small hidden>联动</small>
      <span>${upgrade.effect}</span>
    </button>`
  }

  function offer(){
    const state=run.voyage
    const routes=[steady,daring].map(group=>choose(group.filter(route=>!state.previous?.includes(route))))
    const choices=draw(routes)
    const title=`${icon('tour')}航段 0${run.stage+1} 完成<span>${icon('coin')}+30 金币</span>`
    const subtitle=`${settle()}<span>${badge('shield')}血量 ${run.armor}/${run.max}</span>`
    modal(title,subtitle,`<div class="voyage">
      <h3 tabindex="-1" autofocus>下一航线<small>二选一</small><span>0${run.stage+2} / 05　${sectors[run.stage+1]}</span></h3>
      <div role="group" aria-label="选择航线">${routes.map(routeCard).join('')}</div>
      <h3>本局强化<small>三选一</small><span>${run.perks.length?describe():''}</span></h3>
      <div class="voyage-upgrades" role="group" aria-label="选择强化">${choices.map(upgradeCard).join('')}</div>
      <div class="voyage-actions">${button('返回大厅','home')}
        <button data-voyage="launch" disabled><span aria-live="polite">请选择航线和强化</span>${icon('arrow')}</button>
      </div>
    </div>`,false)

    const menu=panel.querySelector('.voyage')
    const launch=menu.querySelector('[data-voyage="launch"]')
    let route,upgrade
    menu.addEventListener('keyup',event=>{
      if(event.code==='Space')event.stopPropagation()
    })
    menu.addEventListener('click',event=>{
      const target=event.target.closest('[data-voyage]')
      if(!target||!run?.paused||run.voyage!==state)return
      const {voyage:action,index}=target.dataset
      if(action==='launch'){
        if(!route||upgrade===undefined)return
        launch.disabled=true
        state.route=route
        state.previous=routes
        upgrades[upgrade].equip?.()
        run.perks.push(upgrade)
        run.stage++
        nextStage()
        return
      }
      if(action==='route'){
        route=routes[index]
        for(const card of menu.querySelectorAll('.voyage-upgrade')){
          card.querySelector('small').hidden=!route.links.includes(+card.dataset.index)
        }
      }else upgrade=+index
      for(const card of target.parentElement.children)card.setAttribute('aria-pressed',String(card===target))
      launch.disabled=!route||upgrade===undefined
      launch.querySelector('span').textContent=!route?'请选择航线':upgrade===undefined?'请选择强化':'确认起飞'
      tone(action==='route'?540:720)
    })
  }

  return {offer,applyRoute,describe,onHit,onSkill,settle}
})()
