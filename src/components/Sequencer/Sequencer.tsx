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

  // players will be created after the first user gesture (Tone.start)
  const [playersReady, setPlayersReady] = useState(false)

  useEffect(()=>{
    Tone.Transport.bpm.value = bpm
  },[bpm])

  useEffect(()=>{
    // schedule playback callback on 16th notes
    const stepRef = { current: 0 }
    const repeat = (time: number) => {
      // debug: log each callback (throttled)
      if(stepRef.current % 16 === 0){
        console.debug('[Sequencer] transport callback step', stepRef.current)
      }
      const step = stepRef.current % 64
      const p = pattern.steps[step]
      const players = (window as any).__dt_players
      if(p && players){
        if(p.HH>0) players.hh.triggerAttackRelease('C6','8n',time, p.HH)
        if(p.BD>0) players.bd.triggerAttackRelease('C1','8n',time, p.BD)
        if(p['SD-R']>0 || p['SD-L']>0) players.sd.triggerAttackRelease('8n',time)
      }
      stepRef.current = (stepRef.current + 1) % 64
    }
    const id = Tone.Transport.scheduleRepeat(repeat, '16n')
    return () => {
      try{
        Tone.Transport.clear(id)
      }catch(e){
        Tone.Transport.cancel()
      }
    }
  },[pattern])

  async function handlePlayClick(){
    try{
      console.debug('[Sequencer] Play click - starting Tone')
      const ctx = await Tone.start()
      console.debug('[Sequencer] Tone.start resolved; context state=', Tone.context.state, ctx)
      // create players if not ready (must happen after user gesture / Tone.start)
      if(!playersReady){
        const hh = new Tone.MembraneSynth().toDestination()
        const sd = new Tone.NoiseSynth().toDestination()
        const bd = new Tone.MembraneSynth().toDestination()
        ;(window as any).__dt_players = {hh, sd, bd}
        console.debug('[Sequencer] players created', (window as any).__dt_players)
        setPlayersReady(true)
      }

      Tone.Transport.bpm.value = bpm
      if(!isPlaying){
        Tone.Transport.start()
        setPlaying(true)
      }else{
        Tone.Transport.stop()
        setPlaying(false)
      }
    }catch(e){
      console.error('Tone start failed',e)
      // surface helpful debug info
      console.debug('Tone.context.state=', Tone.context.state)
    }
  }

  return (
    <div style={{background:'var(--panel)',padding:12,borderRadius:8}}>
      <div style={{display:'grid',gridTemplateColumns:'repeat(16,1fr)',gap:6}}>
        {pattern.steps.map((s,idx)=> (
          <button key={idx} style={{height:36}}>-</button>
        ))}
      </div>
      <div style={{marginTop:12}}>
        <button onClick={handlePlayClick} aria-pressed={isPlaying}>
          {isPlaying? 'Stop':'Play'}
        </button>
      </div>
    </div>
  )
}
