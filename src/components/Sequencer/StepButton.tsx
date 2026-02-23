import React from 'react'

type Props = {
  state: 0|0.7|1
  onClick?: ()=>void
}

export default function StepButton({state,onClick}:Props){
  const label = state===0?'-': state===1? '●':'○'
  return <button onClick={onClick} style={{height:36}}>{label}</button>
}
