import React, { useEffect, useState } from 'react'
import { Pattern, Step } from '../../types/pattern'
import * as Tone from 'tone'

type Props = { bpm: number }

const instruments = ['HH','SD-R','SD-L','BD'] as const

function makeEmptyPattern(): Pattern {
  const steps: Step[] = Array.from({length:64}).map(()=>({HH:0,'SD-R':0,'SD-L':0,BD:0}))
  return {id: crypto.randomUUID(), name:'New Pattern', steps}
}

export default function Sequencer({ bpm }: Props){
  const [pattern] = useState<Pattern>(()=>makeEmptyPattern())
  const [isPlaying, setPlaying] = useState(false)

  // simple Tone players using oscillator-based sounds for demo
  const [playersReady, setPlayersReady] = useState(false)
  useEffect(()=>{
    // create simple synths for each instrument
    const hh = new Tone.MembraneSynth().toDestination()
    const sd = new Tone.NoiseSynth().toDestination()
    const bd = new Tone.MembraneSynth().toDestination()
    ;(window as any).__dt_players = {hh, sd, bd}
    setPlayersReady(true)
    return () => { hh.dispose(); sd.dispose(); bd.dispose(); }
  },[])

  useEffect(()=>{
    Tone.Transport.bpm.value = bpm
  },[bpm])

  useEffect(()=>{
    const repeat = (time: number) => {
      // sample: trigger HH on every 16th, BD on step 0
      const step = Math.floor((Tone.Transport.ticks / (Tone.Transport.PPQ/4)) % 64)
      const p = pattern.steps[step]
      const players = (window as any).__dt_players
      if(p && players){
        if(p.HH>0) players.hh.triggerAttackRelease('C6','8n',time, p.HH)
        if(p.BD>0) players.bd.triggerAttackRelease('C1','8n',time, p.BD)
        if(p['SD-R']>0 || p['SD-L']>0) players.sd.triggerAttackRelease('8n',time)
      }
    }
    const id = Tone.Transport.scheduleRepeat(repeat, '16n')
    return () => {
      try{
        Tone.Transport.clear(id)
      }catch(e){
        // fallback: cancel all scheduled if clear fails
        Tone.Transport.cancel()
      }
    }
  },[])

  async function handlePlayClick(){
    try{
      await Tone.start()
      Tone.Transport.bpm.value = bpm
      if(!isPlaying){
        Tone.Transport.start()
        setPlaying(true)
      }else{
        Tone.Transport.stop()
        setPlaying(false)
      }
    }catch(e){console.error('Tone start failed',e)}
  }

  return (
    <div style={{background:'var(--panel)',padding:12,borderRadius:8}}>
      <div style={{display:'grid',gridTemplateColumns:'repeat(16,1fr)',gap:6}}>
        {pattern.steps.map((s,idx)=> (
          <button key={idx} style={{height:36}}>-</button>
        ))}
      </div>
      <div style={{marginTop:12}}>
        <button onClick={handlePlayClick}>{isPlaying? 'Stop':'Play'}</button>
      </div>
    </div>
  )
}
