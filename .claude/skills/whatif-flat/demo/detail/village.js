// One Blender plate, one projected foot mark, one Canvas puppet. No live 3D engine.
import { W, H, C, ss, loadFonts, font } from './engine.js'
import { act, person } from './rig_cast3.js'

const ctx = document.querySelector('#c').getContext('2d')
const assets = new URL('./blender/', import.meta.url)
const plate = new Image()
plate.src = new URL('village_wide.png',assets).href
const [marks] = await Promise.all([
  fetch(new URL('village_marks.json',assets)).then(r=>r.json()),
  plate.decode(), loadFonts()
])
const {x,y,h} = marks.wide.A
const keys = [[0,'idle'],[.6,'think'],[2.3,'gasp'],[3.7,'point'],[5,'idle']]

window.DUR = 6
window.EV = []
window.render = t => {
  const zoom = 1 + .05 * ss(1 - Math.abs(t-3)/3)
  ctx.save()
  ctx.translate(650,1100)
  ctx.scale(zoom,zoom)
  ctx.translate(-650,-1100)
  const sky = ctx.createLinearGradient(0,0,0,920)
  sky.addColorStop(0,'#5697bb')
  sky.addColorStop(.64,'#ffecc0')
  sky.addColorStop(1,'#ffd083')
  ctx.fillStyle = sky
  ctx.fillRect(0,0,W,H)
  ctx.fillStyle = '#ffeda5'
  ctx.beginPath()
  ctx.arc(339,479,128,0,2*Math.PI)
  ctx.fill()
  ctx.drawImage(plate,0,0,W,H)
  person(ctx,x,y,h/340,{
    P:act(t,keys,{seed:11}),t,seed:11,dir:-1,shirt:C.cream,pants:C.navy,
    hairStyle:'spike',emo:t<2.4?'worry':t<3.8?'shock':'happy'
  })
  ctx.restore()
  ctx.fillStyle = '#182c40'
  ctx.textAlign = 'center'
  ctx.font = font(700,76)
  ctx.fillText('ถ้าควายพูดได้ล่ะ?',W/2,162)
  ctx.font = font(600,43)
  ctx.fillText('What if a buffalo could talk?',W/2,228)
}
window.render(0)
window.READY = true
