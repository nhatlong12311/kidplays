// Walk the actual shelf and every illustrated page with touch input.
const {chromium,webkit}=require('playwright');
const fs=require('node:fs'),path=require('node:path');
const assert=require('node:assert/strict');
const engine=process.env.ENGINE||'chromium';
const url=process.env.TEST_URL||'http://127.0.0.1:3000/';
const portrait={width:768,height:1024}, landscape={width:1024,height:678};

async function test(browser) {
  const page=await browser.newPage({isMobile:true,hasTouch:true,viewport:portrait,serviceWorkers:'block'});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  page.on('response',r=>{if (r.status()>=400) errors.push(r.status()+' '+r.url());});
  page.setDefaultTimeout(16000);
  const $=s=>page.locator(s);
  const tap=s=>$(s).tap();
  const library=()=>$('.library').waitFor();
  const fit=async()=> {
    const unreachable=await page.evaluate(()=>{
      const buttons=[...document.querySelectorAll('#activity button')];
      return buttons.filter(button=>{
        const r=button.getBoundingClientRect();
        if (!r.width) return false;
        return Math.min(r.width,r.height)<43.5 || r.x<0 || r.y<0 || r.right>innerWidth+1 || r.bottom>innerHeight+1 ||
          !button.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2));
      }).map(b=>{
        const r=b.getBoundingClientRect();
        return [b.outerHTML.slice(0,140),r.x,r.y,r.width,r.height,document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.tagName];
      });
    });
    assert.deepEqual(unreachable,[]);
  };
  await page.goto(url);
  await page.evaluate(()=>document.fonts.ready);
  const {shelves,books}=await page.evaluate(()=>({shelves:storyShelves,books:pictureBooks}));
  assert.deepEqual(Object.values(shelves).flatMap(x=>x.books).sort(),Object.keys(books).sort());
  assert.equal(Object.keys(books).length,12);
  const files=new Set();
  const add=(stem,lang)=>{
    files.add('voice/park-'+stem+'.mp3');
    if (lang==='vi') files.add('voice/park-'+stem+'-north.mp3');
  };
  for (const [id,book] of Object.entries(books)) {
    files.add('art/book-'+id+'.webp');
    assert.equal(book.pages.length,4,id);
    for (const lang of ['vi','en']) {
      assert(book.question[lang].trim());
      add(id+'-question-'+lang,lang);
      for (const [i,p] of book.pages.entries()) {
        assert.equal(p[lang].filter(s=>s.trim()).length,3,id+'/'+i);
        add(id+'-'+i+'-'+lang,lang);
        add(id+'-'+i+'-ask-'+lang,lang);
        if (p.spots.length===1) add(lang==='vi'?p.word:'word-'+p.word+'-en',lang);
        files.add(p.sound==='pick'?'effects/game-pick.mp3':'sounds/'+p.sound+'.mp3');
      }
    }
  }
  for (const n of ['one','two','three']) {add(n,'vi');files.add('talk/'+n+'.mp3');}
  for (const asset of files) assert(fs.statSync(path.join(__dirname,'..',asset)).size>0,asset);
  console.log(engine,'story assets',files.size,'PASS');
  await tap('#park-books');
  const open=id=>tap('.book-cover[data-book='+id+']');
  let n=0,hits=0;
  const sizes=[portrait,landscape,{width:507,height:650},{width:744,height:641}];
  for (const [key,shelf] of Object.entries(shelves)) {
    await tap('[data-shelf='+key+']');
    assert.deepEqual(await $('.book-cover').evaluateAll(cards=>cards.map(x=>x.dataset.book)),shelf.books);
    for (const id of shelf.books) {
      const book=books[id];
      const lang=['en','vi','both'][n%3];
      await tap('[data-lang='+lang+']');
      await fit();
      await open(id);
      for (const [i,p] of book.pages.entries()) {
        await page.setViewportSize(sizes[(n+i)%sizes.length]);
        await $('.book-paint[data-page="'+i+'"]').waitFor();
        await fit();
        assert.equal(await $('#activity-title').innerText(),book.name);
        const languages=lang==='both'?['vi','en']:[lang];
        for (const l of languages) assert.deepEqual(await $('.reader .book-text [lang='+l+']').allTextContents(),p[l].slice(0,2));
        const spots=$('.story-spot');
        assert.equal(await spots.count(),p.spots.length);
        const next=$('.book-actions .primary');
        assert(await next.isDisabled());
        await tap('.book-tip');
        for (let j=p.spots.length-1;j>=0;j--) {
          const spot=spots.nth(j);
          await spot.tap();
          hits++;
          assert.equal(await $('.story-spot.found').count(),p.spots.length-j);
          if (j>0) {
            await spot.tap();
            assert.equal(await $('.story-spot.found').count(),p.spots.length-j,'No double counting');
            assert(await next.isDisabled());
          }
          if (id==='crow' && i===2 && j===2) {
            await page.reload();
            await tap('#park-books');
            await $('[data-shelf=fables][aria-pressed=true]').waitFor();
            await open(id);
            await $('.book-paint[data-page="2"]').waitFor();
            assert.equal(await spots.nth(2).textContent(),'1');
            assert.equal(await $('.story-count').textContent(),'1 / 3');
            await page.setViewportSize(portrait);
            await fit();
          }
        }
        assert(await next.isEnabled());
        await next.tap();
      }
      await $('.book-end').waitFor();
      await fit();
      const lines=lang==='both'?[book.question.vi,book.question.en]:[book.question[lang]];
      assert.deepEqual(await $('.talk-about button').allTextContents(),lines);
      if (id==='melon') {
        await tap('.book-end .primary');
        await $('.book-paint[data-page="0"]').waitFor();
        assert.equal(await $('.story-spot.found').count(),0);
        await tap('#activity-back');
      } else await tap('.book-end [aria-label="Chọn truyện"]');
      await library();
      assert.equal(await $('.book-cover[data-book='+id+'] .book-mark').textContent(),'Đã đọc ✓');
      n++;
    }
    console.log(engine,key,'PASS');
  }
  await tap('#activity-back');
  await $('#playground').waitFor();
  assert(await page.evaluate(()=>player.paused));
  assert.deepEqual(errors,[]);
  console.log(engine,'PASS',n,'books',n*4,'pages',hits,'targets, count resume, end prompts and read again');
}
(async()=>{
  const browser=await ({chromium,webkit})[engine].launch({executablePath:process.env[engine.toUpperCase()+'_PATH']});
  try {await test(browser);} finally {await browser.close();}
})().catch(e=>{console.error(e);process.exitCode=1;});
