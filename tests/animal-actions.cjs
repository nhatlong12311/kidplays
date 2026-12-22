// Sample four taps per animal across shuffled boards, without waiting for audio.
// For real touch events and playback, run tests/tap-motion.cjs as well.
const assert = require('node:assert/strict');
const {chromium, webkit, devices} = require('playwright');
const engine = process.env.ENGINE || 'chromium';
const base = process.env.TEST_URL || 'http://127.0.0.1:3000/';

async function sampleAll() {
  await document.fonts.ready;
  const sounds = [...new Set(Object.values(animalSounds).flat().filter(Boolean))];
  await Promise.all(sounds.map(warmUp));
  for (const path of sounds) {
    if (clips.get(path) === path) throw Error('Missing sound: '+path);
  }

  // Step through the same instants on each tap. Use the real click handlers
  // and animation code, with a silent player and a manual animation clock.
  let frame, time = 0;
  player.play = async () => {};
  performance.now = () => time;
  window.requestAnimationFrame = callback => { frame = callback; return 1; };
  window.cancelAnimationFrame = () => { frame = null; };
  const probe = document.createElement('canvas');
  probe.width = 70;
  probe.height = 60;
  const ctx = probe.getContext('2d',{willReadFrequently:true});
  const frames = new Map(lessonBank.animals.map(name=>[name,[]]));
  for (let tap=0; tap<4; tap++) {
    for (let i=0; i<lessonBank.animals.length; i+=8) {
      const words = lessonBank.animals.slice(i,i+8);
      lessonDecks.set('animals',{remaining:[...words],last:[],count:lessonBank.animals.length});
      chooseTopic(document.querySelector('.topic[data-topic=animals]'));
      for (const name of words) {
        const card = grid.querySelector('[aria-label="'+name+'"]');
        // The bird's notes normally pick up a different color at each grid position.
        card.style.setProperty('--accent','#eb914b');
        card.click();
        const canvas = card.querySelector('canvas');
        if (!canvas || grid.querySelectorAll('canvas').length !== 1) throw Error('Overlapping actions: '+name);
        const start = time;
        const samples = [450,870,1120,1400].map(ms=>{
          time = start + ms;
          frame(time);
          ctx.clearRect(0,0,70,60);
          ctx.drawImage(canvas,0,0,70,60);
          return probe.toDataURL() + card.querySelector('.toy').style.transform;
        });
        frames.get(name).push(samples.join('|'));
      }
    }
    chooseTopic(document.querySelector('.topic[data-topic=colors]'));
    if (grid.querySelector('canvas') || frame) throw Error('Animation left running on topic change');
  }
  const failures = [];
  for (const [word, taps] of frames) {
    if (new Set(taps.slice(0,3)).size !== 3 || taps[3] !== taps[0]) failures.push(word);
  }
  return {count:frames.size, failures};
}

(async()=>{
  const browser = await ({chromium,webkit})[engine].launch({executablePath:process.env[engine.toUpperCase()+'_PATH']});
  try {
    const page = await browser.newPage({...devices['iPad (gen 7) landscape'],deviceScaleFactor:1,serviceWorkers:'block'});
    const errors = [];
    page.on('pageerror',error=>errors.push(error.message));
    await page.goto(base);
    const {count,failures} = await page.evaluate(sampleAll);
    assert.equal(count,34);
    assert.deepEqual(errors,[]);
    assert.deepEqual(failures,[],'Expected three different scenes and a return to the first scene');
    console.log(engine,'PASS:',count,'animals, three scenes each, independent cycles across boards');
  } finally { await browser.close(); }
})().catch(error=>{console.error(error);process.exitCode=1;});
