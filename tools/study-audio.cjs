// Node only. Read the same vocabulary, stories and prompt rules as the app.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const {createHash} = require('node:crypto');
const assert = require('node:assert/strict');

const root = path.resolve(__dirname,'..');
const [mode,directory] = process.argv.slice(2);
const folder = path.join(root,'packs');
// Check the same global scope and script order as the portable HTML.
const scripts = Array.from(fs.readFileSync(path.join(root,'index.html'),'utf8')
  .matchAll(/<script src="([^"]+)" defer>/g),m=>fs.readFileSync(path.join(root,m[1]),'utf8'));
assert(scripts.length,'Missing application scripts');
new vm.Script(scripts.join('\n;\n'),{filename:'TinyTalk.html'});
const files = ['lessons','books','study-books','study-data','world'];
const {studyScript,studyLanguages,lessonBank,wordSlug,pictureBooks,recordedStudyScript,littlePlaces} = vm.runInNewContext(
  files.map(file=>fs.readFileSync(path.join(root,file+'.js'),'utf8')).join('\n')+
  '\n;({studyScript,studyLanguages,lessonBank,wordSlug,pictureBooks,recordedStudyScript,littlePlaces})',
  {fruitSounds:{},vehicleSounds:{},thingSounds:{},colorSounds:{},shapeSounds:{},bodySounds:{}}
);
const codes = Object.keys(studyLanguages).filter(code=>code!=='en');
const digest = script => createHash('sha256').update(JSON.stringify(script)).digest('hex');

function verifyScript(script,code) {
  for (const [topic,words] of Object.entries(lessonBank)) {
    const labels = new Set();
    for (const word of words) {
      const id = (topic==='colors'?'color-':'') + wordSlug(word);
      assert(script[id] && script['find-'+id],code+' lacks '+id);
      assert(!labels.has(script[id]),code+' ambiguous choices in '+topic+': '+script[id]);
      labels.add(script[id]);
    }
  }
  for (const [scene,{things}] of Object.entries(littlePlaces)) {
    assert(script[scene],code+' lacks '+scene);
    for (const [id] of things) assert(script[id==='kitten'?'cat':id],code+' lacks '+scene+'/'+id);
  }
  if (code!=='vi') {
    assert(script['story-end']);
    for (const [book,{pages}] of Object.entries(pictureBooks)) {
      assert(script['story-'+book+'-question'],book);
      for (const [i,{word,spots}] of pages.entries()) {
        const key='story-'+book+'-'+i;
        assert(script[key] && script[key+'-ask'],key);
        if (spots.length===1) assert(script['story-word-'+word] || script[word],word);
      }
    }
  }
  for (const [id,phrase] of Object.entries(script)) {
    assert(/^[a-z0-9-]+$/.test(id) && phrase && phrase===phrase.trim() &&
      !/undefined|[<>|"]/.test(phrase),code+'/'+id+' '+phrase);
  }
}

// Four little-endian bytes for the UTF-8 header length, the index and then
// consecutive MP3s. Offsets are relative to the first byte after the index.
function pack(variant, script) {
  const index = {}, chunks = [];
  let offset = 0;
  for (const id of Object.keys(script)) {
    const data = fs.readFileSync(path.join(directory,variant,id+'.mp3'));
    index[id] = [offset,data.length];
    chunks.push(data);
    offset += data.length;
  }
  const header = Buffer.from(JSON.stringify({variant,script:digest(script),index}));
  const size = Buffer.alloc(4);
  size.writeUInt32LE(header.length);
  fs.writeFileSync(path.join(folder,variant+'.bin'),Buffer.concat([size,header,...chunks]));
}

function verifyPack(variant, script) {
  const data = fs.readFileSync(path.join(folder,variant+'.bin'));
  const start = data.readUInt32LE(0) + 4;
  const meta = JSON.parse(data.subarray(4,start));
  assert.equal(meta.variant,variant);
  assert.equal(meta.script,digest(script),'Rebuild stale voice pack '+variant);
  assert.deepEqual(Object.keys(meta.index),Object.keys(script));
  let offset = 0;
  for (const [id,[at,size]] of Object.entries(meta.index)) {
    const bytes = data.subarray(start+at,start+at+size);
    assert(at===offset && size===bytes.length && size>1400 &&
      (bytes.subarray(0,3).toString()==='ID3' || (bytes.readUInt16BE(0)&0xffe0)===0xffe0),
      'Invalid MP3 '+variant+'/'+id);
    if (mode==='--unpack') {
      fs.writeFileSync(path.join(directory,variant,id+'.mp3'),bytes,{flag:'wx'});
    }
    offset += size;
  }
  assert.equal(start+offset,data.length);
  console.log(variant,Object.keys(script).length+' clips,',data.length+' bytes');
}

if (['--export','--unpack'].includes(mode) && directory) fs.mkdirSync(directory,{recursive:true});
else if (mode==='--pack' && directory) fs.mkdirSync(folder,{recursive:true});
else if (mode!=='--check') throw Error('Use --export DIR, --unpack DIR, --pack DIR or --check');
for (const code of codes) {
  const script = studyScript(code);
  verifyScript(script,code);
  const variants = code==='vi'?['vi','vi-north']:[code];
  if (mode==='--export') {
    fs.writeFileSync(path.join(directory,code+'.json'),JSON.stringify(script,null,2)+'\n');
    console.log(code,Object.keys(script).length+' clips');
    continue;
  }
  const recorded=recordedStudyScript(code,script);
  for (const variant of variants) {
    if (mode==='--unpack') fs.mkdirSync(path.join(directory,variant),{recursive:true});
    if (mode==='--pack') pack(variant,recorded);
    verifyPack(variant,recorded);
  }
}
