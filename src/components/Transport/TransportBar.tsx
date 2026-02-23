import React from 'react'

type Props = {
  bpm: number
  onBpmChange: (bpm: number) => void
}

export default function TransportBar({ bpm, onBpmChange }: Props) {
  return (
    <div style={{display:'flex',alignItems:'center',gap:12,marginBottom:12}}>
      <label style={{minWidth:60}}>BPM</label>
      <input
        type="range"
        min={40}
        max={240}
        value={bpm}
        onChange={(e) => onBpmChange(Number(e.target.value))}
      />
      <span style={{minWidth:40,textAlign:'center'}}>{bpm}</span>
      <button onClick={() => { /* play/pause handled in Sequencer */ }}>Play</button>
    </div>
  )
}
