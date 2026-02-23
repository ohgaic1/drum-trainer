import React, { useEffect, useState } from 'react'
import { Pattern, Step } from '../../types/pattern'
import * as Tone from 'tone'

type Props = { bpm: number }

const instruments = ['HH','SD-R','SD-L','BD'] as const

function makeEmptyPattern(): Pattern {
  // create a simple demo pattern so the initial Play produces audible sound
  const steps: Step[] = Array.from({length:64}).map((_, i) => {
    const hh = (i % 2 === 0) ? 0.7 : 0 // hi-hat on every 8th/16th (even steps)
    const bd = (i === 0 || i === 8) ? 1 : 0 // kick on bar start and middle
    const sdR = (i === 4 || i === 12) ? 0.7 : 0 // snare on typical backbeat positions
    const sdL = 0
    return { HH: hh as any, 'SD-R': sdR as any, 'SD-L': sdL as any, BD: bd as any }
  })
  return { id: crypto.randomUUID(), name: 'Demo Pattern', steps }
}

export default function Sequencer({ bpm }: Props){
  const [pattern] = useState<Pattern>(()=>makeEmptyPattern())
  const [isPlaying, setPlaying] = useState(false)

  // players will be created after the first user gesture (Tone.start)
  const [playersReady, setPlayersReady] = useState(false)

  useEffect(()=>{
    Tone.Transport.bpm.value = bpm
  },[bpm])

  // sequence ref - we'll create/start it in the Play handler to ensure Tone.start() precedes any audio creation
  const seqRef = React.useRef<Tone.Sequence | null>(null)

  // cleanup on unmount
  useEffect(()=>{
    return () => {
      try{
        if(seqRef.current){
          seqRef.current.stop()
          seqRef.current.dispose()
          seqRef.current = null
        }
      }catch(e){console.debug('sequence dispose failed', e)}
    }
  },[])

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

      // If sequence not yet created, create a simple 16-step sequence (for quick verification)
      if(!seqRef.current){
        const steps = Array.from({length:16}, (_,i)=>i)
        const seq = new Tone.Sequence((time: number, stepIndex: number) => {
          if(stepIndex % 4 === 0) console.debug('[Sequencer] sequence step', stepIndex)
          // Map into pattern (pattern has 64 steps); use stepIndex as index for now
          const p = pattern.steps[stepIndex]
          const players = (window as any).__dt_players
          if(p && players){
            if(p.HH>0) players.hh.triggerAttackRelease('C6','8n',time, p.HH)
            if(p.BD>0) players.bd.triggerAttackRelease('C1','8n',time, p.BD)
            if(p['SD-R']>0 || p['SD-L']>0) players.sd.triggerAttackRelease('8n',time)
          }
        }, steps, '16n')
        seq.start(0)
        seqRef.current = seq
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
