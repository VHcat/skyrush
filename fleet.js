const maxLevel=50,sonicSpeed=60,armorUnit=30
const planes=[
  {name:'猎风',role:'均衡',value:1,tank:60,cost:0,freeze:1,strike:1,trait:'每 5 连击，技能冷却减少 1 秒',
    stats:level=>({hp:100+level*8,attack:10+level*2,speed:20+level})},
  {name:'影隼',role:'高速',value:1,tank:70,cost:240,freeze:1,strike:1,trait:'穿越加速环后获得 1 秒护盾',
    stats:level=>({hp:70+level*5,attack:8+level*2,speed:32+level*2})},
  {name:'重锤',role:'轰炸',value:1,tank:100,cost:350,freeze:0,strike:2,trait:'每次撞击吸收 25 星能',
    stats:level=>({hp:160+level*10,attack:16+level*3,speed:12+Math.floor(level/2)})},
  {name:'守护者',role:'辅助',value:1.7,tank:80,cost:520,freeze:2,strike:0,trait:'基础拾币收益提高 70%',
    stats:level=>({hp:120+level*7,attack:7+level,speed:16+level})}
]
function planeStats(model,level){
  const stats=planes[model].stats(level)
  const cruise=43+22*Math.tanh((stats.speed-21)/30)
  return {...stats,cruise,sonic:stats.speed>=sonicSpeed}
}
const levelCost=level=>level*60
function fleetCard(model){
  const plane=planes[model],level=save.levels[model]
  const {hp,attack,speed,sonic}=planeStats(model,level)
  const owned=save.fuel[model]!==null,current=save.model===model
  const status=sonic?'音爆就绪':plane.stats(maxLevel).speed<sonicSpeed?'无音爆':`音爆 ${speed}/${sonicSpeed}`
  const select=button(current?'驾驶中':owned?'驾驶':`购买 · ${plane.cost}`,'plane',model,current?'disabled':'')
  const upgrade=owned?button(level===maxLevel?'已满级':`升级 · ${levelCost(level)}`,'level',model,level===maxLevel?'disabled':'class="active"'):''
  return `<article class="airframe ${current?'selected':''}">
    <div>${preview(model)}<b>${plane.name} · ${plane.role}</b><strong>Lv.${level}</strong></div>
    <div class="attributes"><span>血量 <b>${hp}</b></span><span>攻击 <b>${attack}</b></span><span>速度 <b>${speed}</b></span></div>
    ${save.compact?'':`<small>${plane.trait}<br>油箱 ${plane.tank}　冻结 ×${plane.freeze}　打击 ×${plane.strike}</small>`}
    <div><small class="${sonic?'sonic':''}">${status}</small>${select}${upgrade}</div>
  </article>`
}
function fleetPanel(){
  const toggle=button(save.compact?'显示详情':'精简视图','layout')
  return `<div class="fleet-heading"><h3>机型升级 · 最高 Lv.${maxLevel}</h3>${toggle}</div>
    ${[0,2,1,3].map(fleetCard).join('')}
    <details><summary>属性与竞速技能说明</summary>
    <p>每次升级花费当前等级 × 60 金币。速度属性影响巡航速度，达到 ${sonicSpeed} 解锁音爆尾焰。每次碰撞损失 ${armorUnit} 血量，维修恢复 ${armorUnit}。<br>人机竞速中，冻结让领先对手停飞 2 秒，打击按攻击力扣除对手血量并使其降速。技能次数每场重置。</p></details>`
}
