const daily=(()=>{
  const reward=80
  const frameLimit=768
  const dayLength=86400000
  const beijingDay=()=>Math.floor((Date.now()+8*3600000)/dayLength)
  const latestDay=()=>Number.isSafeInteger(save.daily?.day)?save.daily.day:-Infinity
  const seconds=milliseconds=>(milliseconds/1000).toFixed(3)+' 秒'

  function randomAt(day,index){
    let value=day+Math.imul(index+1,0x9e3779b9)
    value=Math.imul(value^(value>>>16),0x85ebca6b)
    value=Math.imul(value^(value>>>13),0xc2b2ae35)
    return ((value^(value>>>16))>>>0)/4294967296
  }

  function recordFor(day){
    if(latestDay()!==day)return null
    const {time,frames}=save.daily
    if(!Number.isSafeInteger(time)||time<=0)return null
    if(!Array.isArray(frames)||frames.length<2||frames.length>frameLimit)return null
    for(const [index,frame] of frames.entries()){
      if(!Array.isArray(frame)||frame.length!==5||!frame.every(Number.isSafeInteger))return null
      const [elapsed,distance,lane,level,tilt]=frame
      if(Math.abs(lane)>200||Math.abs(level)>100||Math.abs(tilt)>100)return null
      if(index===0){
        if(elapsed!==0||distance!==0)return null
      }else if(elapsed<=frames[index-1][0]||distance<frames[index-1][1])return null
    }
    return frames.at(-1)[0]===time?save.daily:null
  }

  function open(){
    const day=beijingDay(),record=recordFor(day)
    const date=new Date(day*dayLength).toISOString().slice(0,10)
    const prize=latestDay()>=day?'今日首奖已领取':`今日首次完成 +${reward} 金币`
    modal('每日逐影',[
      `${date} · 北京时间零点更换赛道`,
      '免费挑战 · 统一使用 1 级猎风和相位护盾',
      '重飞时，与自己最快一局的幽灵竞速。',
      `今日最佳 ${record?seconds(record.time):'暂无纪录'} · ${prize}`
    ].join('\n'),button('立即挑战','start','daily'))
  }

  function init(){
    if(run?.mode!=='daily')return
    const day=beijingDay(),record=recordFor(day)
    let draws=0
    run.random=()=>randomAt(day,draws++)
    run.paid=false
    run.daily={day,record,cursor:1,interval:80,frames:[[0,0,0,0,0]]}
    run.ghost=record?{lane:0,level:0,tilt:0,model:0,distance:0}:null
  }

  function sample(state,elapsed,final=false){
    const gap=elapsed-state.frames.at(-1)[0]
    if(gap<=0||(!final&&gap<state.interval))return
    if(state.frames.length===frameLimit){
      state.frames=state.frames.filter((frame,index)=>index%2===0)
      state.interval*=2
    }
    state.frames.push([elapsed,Math.round(run.distance*100),Math.round(run.lane*100),
      Math.round(run.level*100),Math.round(run.tilt*100)])
  }

  function tick(){
    const state=run?.daily
    if(!state||state.result||run.paused||run.count>0)return
    const elapsed=Math.round(run.time*1000)
    sample(state,elapsed)
    if(!state.record)return
    const frames=state.record.frames
    while(state.cursor<frames.length-1&&frames[state.cursor][0]<elapsed)state.cursor++
    const before=frames[state.cursor-1],after=frames[state.cursor]
    const ratio=Math.min(1,(elapsed-before[0])/(after[0]-before[0]))
    const interpolate=index=>(before[index]+(after[index]-before[index])*ratio)/100
    run.ghost.distance=interpolate(1)
    run.ghost.lane=interpolate(2)
    run.ghost.level=interpolate(3)
    run.ghost.tilt=interpolate(4)
  }

  function status(){
    if(!run?.daily)return ''
    const clock=run.time.toFixed(1)+' 秒'
    if(!run.ghost)return clock+' · 暂无纪录'
    const gap=Math.round(run.distance-run.ghost.distance)
    return clock+' · '+(gap===0?'与幽灵持平':`${gap>0?'领先':'落后'} ${Math.abs(gap)} 米`)
  }

  function finish(success){
    const state=run?.daily
    if(!state)return ''
    if(state.result)return state.result
    const time=Math.round(run.time*1000)
    if(!success||!Number.isSafeInteger(time)||time<=0){
      state.result=state.record?`今日最佳 ${seconds(state.record.time)}`:'未完成 · 暂无纪录'
      return state.result
    }
    if(latestDay()>state.day){
      state.result='赛道已更新'
      return state.result
    }
    const record=recordFor(state.day)
    const first=latestDay()<state.day
    if(record&&time>=record.time){
      state.result=time===record.time?`追平纪录 ${seconds(time)}`:`比今日最佳慢 ${seconds(time-record.time)}`
      return state.result
    }
    sample(state,time,true)
    save.daily={day:state.day,time,frames:state.frames}
    state.result=record?`新纪录 ${seconds(time)} · 快了 ${seconds(record.time-time)}`:`今日最佳 ${seconds(time)}`
    if(first){
      save.money+=reward
      run.earned+=reward
      state.result+=` · 首次完成 +${reward} 金币`
    }
    persist()
    return state.result
  }

  return {open,init,tick,status,finish}
})()
