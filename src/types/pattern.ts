export type Instrument = 'HH' | 'SD-R' | 'SD-L' | 'BD'

export type StepVelocity = 0 | 0.7 | 1

export type Step = {
  HH: StepVelocity
  'SD-R': StepVelocity
  'SD-L': StepVelocity
  BD: StepVelocity
}

export type Pattern = {
  id: string
  name: string
  steps: Step[] // length 64
}
