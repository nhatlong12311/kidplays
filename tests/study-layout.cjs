// Check every caption, including the longest words and every bilingual page.
// tests/languages.cjs separately verifies actual audio and touch navigation.
const assert=require('node:assert/strict');
const pw=require('playwright');
const engine=process.env.ENGINE||'chromium';
const base=process.env.TEST_URL||'http://127.0.0.1:3000/';
const views=[[768,1024],[1024,680],[1180,820],[507,694],[390,844],[844,390]];

function cards() {
  const errors=[];
  const selector=document.getElementById('learn-language');
  let count=0;
  for (const code of Object.keys(studyLanguages)) {
    selector.value=code;
    for (const button of topicButtons) {
      const topic=button.dataset.topic, seen=new Set();
      lessonDecks.set('tinytalk.cards.'+topic,{count:lessonBank[topic].length,remaining:[],last:[],previous:[]});
      for (let i=0;i<Math.ceil(lessonBank[topic].length/8);i++) {
        chooseTopic(button,i?'next':'resume');
        for (const card of grid.children) {
          const rect=card.getBoundingClientRect(), label=card.querySelector('.label');
          const range=document.createRange();
          range.selectNodeContents(label);
          const text=range.getBoundingClientRect(), item=card.dataset.item;
          if (card.lang!==code || card.getAttribute('aria-label')!==label.textContent ||
              label.textContent!==study.label(topic,item) || !text.width ||
              text.left<rect.left-1 || text.right>rect.right+1 ||
              text.top<rect.top-1 || text.bottom>rect.bottom+1)
            errors.push([code,topic,item,label.textContent,Math.round(text.width),Math.round(rect.width)]);
          seen.add(item);
        }
      }
      if (seen.size!==lessonBank[topic].length) errors.push([code,topic,'incomplete deck']);
      count+=seen.size;
    }
  }
  return {count,errors};
}

function pages() {
  const errors=[];
  const language=document.getElementById('learn-language');
  const $=selector=>document.querySelector('#activity-body '+selector);
  let count=0;
  for (const code of Object.keys(studyLanguages)) {
    language.value=code;
    storyMemory.mode='both';
    for (const [shelf,{books}] of Object.entries(storyShelves)) {
      storyMemory.state.shelf=shelf;
      for (const id of books) {
        const {pages}=pictureBooks[id];
        const memory=storyMemory.state[id];
        memory.found=pages.map(()=>[]);
        memory.page=0;
        window.renderBook(id);
        const buttons=[...$('.story-language').children];
        if (buttons.map(el=>el.dataset.lang).join(',')!=='vi,both,'+storyMemory.second ||
            buttons.some(el=>el.getAttribute('aria-pressed')!==String(el.dataset.lang==='both')))
          errors.push([code,id,'wrong read-aloud options']);
        const picker=$('.story-language').getBoundingClientRect();
        if (picker.left<0||picker.right>innerWidth+1)
          errors.push([code,id,'language controls',picker.left,picker.right]);
        for (const [index,page] of pages.entries()) {
          const lines=[...$('.book-text').children];
          const art=$('.story-picture .book-paint').getBoundingClientRect();
          const boundary=$('.story-page').getBoundingClientRect();
          const first=lines[0].getBoundingClientRect();
          const bottom=$('.book-actions').getBoundingClientRect().bottom;
          const threshold=innerWidth>=700 && innerHeight>=600?170:58;
          if (lines.length!==4 || art.height<threshold ||
              first.y<boundary.y-1 || bottom>boundary.bottom+1 ||
              lines.some(line=>line.scrollWidth>line.clientWidth+3))
            errors.push([code,id,index,Math.round(art.height),Math.round(first.y-boundary.y),Math.round(boundary.bottom-bottom)]);
          for (const [i,line] of lines.entries()) {
            const lang=i%2?storyMemory.second:'vi';
            const cue=storyTrack(id,index,lang,i>1);
            if (line.textContent!==cue.text || lang!==line.lang || !cue.src || !line.matches('button'))
              errors.push([code,id,index,'caption',lang,i]);
          }
          const expected=[false,true].flatMap(task=>['vi',storyMemory.second].map(lang=>storyTrack(id,index,lang,task).src));
          if (JSON.stringify(window.spokenPaths)!==JSON.stringify(expected))
            errors.push([code,id,index,'wrong bilingual playback order']);
          const targets=$('.book-paint').querySelectorAll('.story-spot');
          if (targets.length!==page.spots.length) throw Error('Missing story spot '+id);
          for (const target of targets) target.click();
          if (!['vi','en'].includes(code)) {
            const term=$('.story-term');
            const key=page.spots.length>1?['','one','two','three'][page.spots.length]:
              (studyScript(code)['story-word-'+page.word]?'story-word-':'')+page.word;
            if (window.spokenPaths[1]!=='packs/'+code+'/'+key+'.mp3')
              errors.push([code,id,index,'wrong word',key,window.spokenPaths[1]]);
            if (term.hidden || term.lang!==code || !term.textContent || term.scrollWidth>term.clientWidth+1)
              errors.push([code,id,index,'word on tap',term.textContent]);
          }
          $('.book-actions .primary').click();
          count++;
        }
        const questions=[...$('.book-end .talk-about').querySelectorAll('button')];
        if (questions.length!==2) errors.push([code,id,'ending']);
        for (const [i,line] of questions.entries()) {
          const lang=i?storyMemory.second:'vi';
          const local=lang==='vi'||lang==='en';
          const src=local?'voice/park-'+id+'-question-'+lang+'.mp3':'packs/'+lang+'/story-'+id+'-question.mp3';
          const text=local?pictureBooks[id].question[lang]:study.text('story-'+id+'-question');
          line.click();
          if (line.lang!==lang || line.textContent!==text || window.spokenPaths.length!==1 || window.spokenPaths[0]!==src)
            errors.push([code,id,'end question',lang]);
        }
      }
    }
  }
  return {count,errors};
}

(async()=>{
  const browser=await pw[engine].launch({executablePath:process.env[engine.toUpperCase()+'_PATH']});
  const failures=[];
  try {
    const page=await browser.newPage({isMobile:true,hasTouch:true,serviceWorkers:'block'});
    page.on('pageerror',error=>failures.push(error.message));
    await page.goto(base);
    await page.evaluate(async()=>{
      await document.fonts.ready;
      await Promise.all(preparing.values());
      // Layout alone should not trigger thousands of recordings.
      window.warmUp=()=>{};
      motion.checked=coach.checked=false;
      applyPreferences();
    });
    const measure=async fn=>{
      for (const [width,height] of views) {
        await page.setViewportSize({width,height});
        const {errors,count}=await page.evaluate(fn);
        console.log(engine,width+'x'+height,fn.name,count,'checked,',errors.length,'layout issues',JSON.stringify(errors.slice(0,4)));
        if (errors.length) failures.push([width,fn.name,errors.length]);
      }
    };
    await page.tap('#park-learn');
    await measure(cards);
    await page.tap('#lesson-home');
    await page.evaluate(()=>{
      document.getElementById('learn-language').value='en';
      // Drive the real book renderer with sound disabled, preserving its normal
      // DOM handlers. Each line and picture needs a recording.
      const original=window.readBook;
      window.readBook=(ui,id)=>{
        const silent={...ui,listen:fn=>fn(),later:()=>{},tell:(...queue)=>{
          if (queue.some(cue=>!cue.src)) throw Error('Missing recording in story playback queue');
          window.spokenPaths=queue.map(cue=>cue.src);
          return Promise.resolve(true);
        }};
        window.renderBook=book=>original(silent,book);
        window.renderBook(id);
      };
    });
    await page.tap('#park-books');
    await page.tap('[data-lang=both]');
    await page.tap('.book-cover[data-book=rabbit]');
    await measure(pages);
    assert.deepEqual(failures,[]);
  } finally { await browser.close(); }
})().catch(e=>{console.error(e);process.exitCode=1;});
