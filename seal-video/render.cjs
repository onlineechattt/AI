const { chromium } = require('playwright');
const path = require('path'); const fs = require('fs');
(async () => {
  const out = process.argv[2]; fs.mkdirSync(out, {recursive:true});
  const times = process.argv.slice(3).map(Number);
  const fps = 30, dur = Number(process.env.DUR||16); const T = times.length ? times : Array.from({length: fps*dur}, (_, i) => i/fps);
  const b = await chromium.launch(); const pg = await b.newPage({viewport:{width:1280,height:720}});
  await pg.goto('file://' + path.resolve('scene.html'));
  await pg.evaluate(() => Promise.all(['400 20px Kanit','500 20px Kanit','700 20px Kanit'].map(f => document.fonts.load(f,'ก'))));
  await pg.waitForTimeout(500);
  for (let i=0;i<T.length;i++){ await pg.evaluate(t=>render(t), T[i]); await pg.screenshot({path: path.join(out, `f_${String(i).padStart(4,'0')}.png`)}); }
  await b.close(); console.log(T.length,'frames ->',out);
})();
