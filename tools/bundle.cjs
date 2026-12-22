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
const index=source('index.html');
const script=Array.from(index.matchAll(/<script src="([^"]+)"/g),m=>source(m[1])).join('\n;\n')
  .replace('const clips = new Map();',()=> 'const clips = new Map('+JSON.stringify(audio)+');');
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
  .replace('</body>',()=>'<script>\n'+script+'\n</script>\n</body>')
  .replace('</head>',()=> '<!--\nTinyTalk. Speech generated with Kokoro-82M v1.0, af_heart and af_bella.\n'+source('effects/credits.txt')+'\n'+source('sounds/credits.txt')+'\n'+licensedFonts+'\n-->\n</head>');
if(html.includes('<script src=') || !html.includes('data:audio/mpeg;base64,')) throw Error('Incomplete bundle');
write('TinyTalk.html',html);
console.log('TinyTalk.html · '+audio.length+' audio clips · '+Buffer.byteLength(html)+' bytes');
