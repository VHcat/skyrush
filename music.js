window.soundtrack=(()=>{
  const chords=[
    [50,57,61,66],[45,57,61,64],[47,54,57,62],[43,55,59,62],
    [47,57,62,66],[42,57,61,64],[43,55,59,62],[45,52,57,61]
  ]
  const melodies=[
    [66,0,69,71,0,69,0,64,  69,0,0,73,0,71,69,0,
     66,0,71,74,0,78,0,76,  74,0,71,0,0,69,0,0],
    [69,0,0,66,64,0,66,0,  61,0,64,0,0,69,71,0,
     74,0,0,71,69,0,66,0,  64,0,0,62,0,64,69,0],
    [78,0,0,76,0,74,69,0,  71,0,73,0,76,0,0,0,
     74,0,0,78,0,81,78,0,  76,0,74,0,0,71,0,0],
    [62,0,69,0,66,69,0,71,  69,0,64,66,0,64,61,0,
     59,0,66,0,62,66,0,69,  71,0,74,71,0,69,64,0],
    [74,0,69,74,78,0,76,0,  73,0,69,73,76,0,0,69,
     71,74,0,78,81,0,78,0,  76,0,74,71,0,69,0,0]
  ]
  const voices=new Set()
  const stride=.12
  let context,output,stage,step,nextTime

  function unlock(){
    const Engine=window.AudioContext||window.webkitAudioContext
    if(!Engine)return
    try{
      context??=new Engine()
      if(context.state!=='running')context.resume().catch(()=>{})
    }catch{}
  }

  function stop(){
    if(!output)return
    const now=context.currentTime
    output.gain.setValueAtTime(1,now)
    output.gain.linearRampToValueAtTime(0,now+.03)
    for(const voice of voices)voice.stop(now+.035)
    voices.clear()
    output=null
  }

  function note(pitch,time,duration,level,shape='sine',attack=.012){
    const voice=context.createOscillator(),envelope=context.createGain()
    voice.type=shape
    voice.frequency.value=440*2**((pitch-69)/12)
    envelope.gain.setValueAtTime(0,time)
    envelope.gain.linearRampToValueAtTime(level,time+attack)
    envelope.gain.exponentialRampToValueAtTime(level*.12,time+duration*.8)
    envelope.gain.linearRampToValueAtTime(0,time+duration)
    voice.connect(envelope).connect(output)
    voices.add(voice)
    voice.onended=()=>voices.delete(voice)
    voice.start(time)
    voice.stop(time+duration+.005)
  }

  function playStep(time){
    const pulse=step%16
    const [bass,...harmony]=chords[Math.floor(step/16)]
    if(pulse===0){
      for(const pitch of harmony)note(pitch,time,2.2,.005,'sine',.23)
    }
    if(pulse%8===0)note(bass,time,.86,.021,'triangle')
    if(pulse===6||pulse===14)note(bass+12,time,.23,.009)
    if(run.boost>0||run.burst>0){
      const pitch=harmony[[0,1,2,1][pulse%4]]
      note(pitch+12,time,.18,.006,'triangle')
      if(run.burst>0&&pulse%2===0)note(pitch+24,time,.28,.004)
    }
    if(pulse%2)return
    const melody=melodies[stage]||melodies[0]
    const lead=melody[step/2%melody.length]
    if(lead){
      note(lead,time,.56,.017,'triangle')
      note(lead,time+stride*3,.45,.004)
    }
  }

  function update(){
    if(!context||context.state!=='running'||document.hidden||!save.sound||!save.music||
       !run||run.paused||run.over||run.count>0)return stop()
    const now=context.currentTime
    if(!output||stage!==run.stage){
      stop()
      output=context.createGain()
      output.connect(context.destination)
      stage=run.stage
      step=0
      nextTime=now+.015
    }
    if(nextTime>now+.09)return
    nextTime=Math.max(now+.005,nextTime)
    playStep(nextTime)
    nextTime+=stride
    step=(step+1)%(chords.length*16)
  }

  return {unlock,update,stop}
})()
