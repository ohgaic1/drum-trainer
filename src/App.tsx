import React, { useState } from 'react'
import Sequencer from './components/Sequencer/Sequencer'
import TransportBar from './components/Transport/TransportBar'

export default function App() {
  const [bpm, setBpm] = useState(100)

  return (
    <div className="app">
      <header className="app-header">
        <h1>drum-trainer</h1>
      </header>
      <main>
        <TransportBar bpm={bpm} onBpmChange={setBpm} />
        <Sequencer bpm={bpm} />
      </main>
    </div>
  )
}
