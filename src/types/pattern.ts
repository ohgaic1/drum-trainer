export type Instrument = 'HH' | 'SD-R' | 'SD-L' | 'BD'

export type StepVelocity = 0 | 0.7 | 1

export type Step = {
  instrument: Instrument
  velocity: StepVelocity
}

export type Pattern = {
  id: string
  name: string
  steps: Step[] // length 64
}
