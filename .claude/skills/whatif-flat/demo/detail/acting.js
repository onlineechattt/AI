// Six-second loop. Change the pose keys, clothing and face to make your own performance.
import { W, H, C, font, loadFonts } from './engine.js'
import { act, person } from './rig_cast3.js'

const ctx = document.querySelector('#c').getContext('2d')
const keys = [[0,'idle'],[0.45,'think'],[2.15,'gasp'],[3.65,'point'],[5,'idle']]
const beats = [
  ['What if…', 'neutral'], ['Something is missing.', 'worry'],
  ['There it is!', 'shock'], ['Over there.', 'happy'], ['What if…', 'neutral']
]

window.DUR = 6
window.EV = []
window.render = function render(t) {
  const i = keys.findLastIndex(([at]) => at <= t)
  const [caption, emo] = beats[Math.max(0, i)]
  ctx.fillStyle = C.cream
  ctx.fillRect(0,0,W,H)
  ctx.fillStyle = C.yellow
  ctx.beginPath()
  ctx.arc(520,850,455,0,Math.PI*2)
  ctx.fill()
  ctx.fillStyle = C.creamD
  ctx.fillRect(0,1380,W,H)
  person(ctx,460,1450,3.0,{
    P:act(t,keys,{seed:2}), t, emo, seed:2, shirt:C.red, pants:C.navy,
    hair:'#2b2a33', hairStyle:'spike', skin:'#eab280'
  })
  ctx.fillStyle = C.ink
  ctx.textAlign = 'center'
  ctx.font = font(700,75)
  ctx.fillText(caption,W/2,285)
  ctx.font = font(600,53)
  ctx.fillText(keys[Math.max(0,i)][1].toUpperCase(),W/2,1660)
}
await loadFonts()
window.render(0)
window.READY = true
