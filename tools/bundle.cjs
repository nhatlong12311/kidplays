// Save a copy of the app as one portable HTML file with no external dependencies.
const {readFileSync:read, writeFileSync:write, readdirSync:ls} = require('fs');
process.chdir(require('node:path').resolve(__dirname,'..'));
const mime = {png:'image/png',svg:'image/svg+xml',webp:'image/webp',woff2:'font/woff2',mp3:'audio/mpeg'};
const dataURL=path=>'data:'+mime[path.split('.').pop()]+';base64,'+read(path).toString('base64');
const source=path=>read(path,'utf-8');
const licensedFonts=['Nunito','Fredoka'].map(n=>source('fonts/'+n+'-LICENSE.txt')).join('\n');
const audio=['audio','effects','voice','talk','sounds'].flatMap(dir=>ls(dir).sort().filter(s=>s.endsWith('.mp3')).map(name=>{
  const path=dir+'/'+name;
  return [path,dataURL(path)]
}));
if(!audio.length)throw new Error('Missing audio');
require('node:child_process').execFileSync(process.execPath,['tools/study-audio.cjs','--check']);
const packs=Object.fromEntries(ls('packs').sort().filter(f=>f.endsWith('.bin'))
  .map(f=>[f.slice(0,-4),read('packs/'+f).toString('base64')]));
// Keep large recordings out of the executable script. In particular, WebKit
// can retain compiled copies of string literals across reloads on an iPad.
// Leave each base64 pack in its own data block until that language is selected.
const blocks=Object.entries(packs).map(([id,bytes])=>{
  if (!/^[a-z0-9-]+$/.test(id)) throw Error('Invalid study pack name');
  return '<script type="application/octet-stream" data-study-pack="'+id+'">'+bytes+'</script>';
}).join('\n')+'\n<script type="application/json" id="audio-list">'+
  JSON.stringify(audio).replaceAll('<','\\u003c')+'</script>\n';
const index=source('index.html');
const script=Array.from(index.matchAll(/<script src="([^"]+)"/g),m=>source(m[1])).join('\n;\n')
  .replace('const embeddedStudyPacks = {};',`const embeddedStudyPacks = Object.fromEntries(
  [...document.querySelectorAll('script[data-study-pack]')].map(block=>[block.dataset.studyPack,block])
);`)
  .replace('atob(embeddedStudyPacks[variant])','atob(embeddedStudyPacks[variant].textContent)')
  .replace('const clips = new Map();',`const clips = (() => {
  const block=document.getElementById('audio-list');
  const entries=JSON.parse(block.textContent);
  block.remove();
  return new Map(entries);
})();`);
const css=Array.from(index.matchAll(/<link rel="stylesheet" href="([^"]+)"/g),m=>source(m[1])).join('\n');
// Shared sprite sheets are large. Embed each once for both games and lessons.
const assets=/url\("([^"#]+)"\)/g;
const paths=Array.from(css.matchAll(assets),m=>m[1]);
const shared=[...new Set(paths.filter((p,i)=>paths.indexOf(p)!==i))];
const url=p=>'url("'+dataURL(p)+'")';
const style=':root{'+shared.map((p,i)=>'--packed-'+i+':'+url(p)).join(';')+'}\n'+
  css.replace(assets,(_,p)=>shared.includes(p)?'var(--packed-'+shared.indexOf(p)+')':url(p));
const html=index
  .replace('<div id="lesson-sources" tabindex="0"></div>',()=>'<div id="lesson-sources" tabindex="0">'+
    source('effects/credits.txt').replaceAll('&','&amp;').replaceAll('<','&lt;')+'</div>')
  .replace(/ *<link rel="manifest"[^>]*>\n/g,'')
  .replace(/ *<link rel="preload"[^>]*>\n/g,'')
  .replace(/(src|href)="(art\/[^"#]+)"/g,(_,a,p)=>a+'="'+dataURL(p)+'"')
  .replace('<link rel="stylesheet" href="style.css">',()=>'<style>\n'+style+'\n</style>')
  .replace(/ *<link rel="stylesheet" href="[\w-]+\.css">\n/g,'')
  .replace(/ *<script src="[\w-]+\.js" defer><\/script>\n/g,'')
  .replace('</body>',()=>blocks+'<script>\n'+script+'\n</script>\n</body>')
  .replace('</head>',()=> '<!--\nTinyTalk\n'+source('effects/credits.txt')+'\n'+source('sounds/credits.txt')+'\n'+licensedFonts+'\n-->\n</head>');
if(html.includes('<script src=') || !html.includes('data:audio/mpeg;base64,') ||
   !script.includes('atob(embeddedStudyPacks[variant].textContent)') ||
   !script.includes("document.querySelectorAll('script[data-study-pack]')") ||
   !script.includes("document.getElementById('audio-list')")) throw Error('Incomplete bundle');
write('TinyTalk.html',html);
console.log('TinyTalk.html · '+audio.length+' audio clips + '+Object.keys(packs).length+' study packs · '+Buffer.byteLength(html)+' bytes');
