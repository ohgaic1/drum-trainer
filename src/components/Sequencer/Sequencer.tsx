import React, { useEffect, useState } from 'react'
import { Pattern, Step } from '../../types/pattern'
import * as Tone from 'tone'

type Props = { bpm: number }

const instruments = ['HH','SD-R','SD-L','BD'] as const

function makeEmptyPattern(): Pattern {
  const steps: Step[] = Array.from({length:64}).map((_,i)=>({instrument:instruments[i%4] as any, velocity:0}))
  return {id: crypto.randomUUID(), name:'New Pattern', steps}
}

export default function Sequencer({ bpm }: Props){
  const [pattern] = useState<Pattern>(()=>makeEmptyPattern())

  useEffect(()=>{
    Tone.Transport.bpm.value = bpm
  },[bpm])

  useEffect(()=>{
    const repeat = (time: number) => {
      // schedule step reads
    }
    Tone.Transport.scheduleRepeat(repeat, '16n')
    return ()=>Tone.Transport.cancel()
  },[])

  return (
    <div style={{background:'var(--panel)',padding:12,borderRadius:8}}>
      <div style={{display:'grid',gridTemplateColumns:'repeat(16,1fr)',gap:6}}>
        {pattern.steps.map((s,idx)=> (
          <button key={idx} style={{height:36}}>{s.velocity===0?'-': s.velocity===1?"●":"○"}</button>
        ))}
      </div>
    </div>
  )
}
