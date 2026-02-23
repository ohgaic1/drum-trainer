import { Pattern } from '../types/pattern'

const KEY = 'drum-trainer:patterns'

export function savePatterns(patterns: Pattern[]){
  localStorage.setItem(KEY, JSON.stringify(patterns))
}

export function loadPatterns(): Pattern[]{
  try{
    const raw = localStorage.getItem(KEY)
    if(!raw) return []
    return JSON.parse(raw)
  }catch(e){return []}
}
