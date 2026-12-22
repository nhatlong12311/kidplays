// Reusable paintings and layered toys. Sprite coordinates are shared between
// the world, the matching board and the care game.
const playSheets = {
  playthings:'rice water blanket soap coat teddy-bear ball pizza pumpkin',
  creatures:'cow rooster eggs sheep pig tractor chick horse goat',
  wilds:'fish turtle dolphin octopus crab starfish dinosaur long-neck triceratops',
  treasures:'baby-dinosaur stegosaurus pterodactyl bread milk leaves jellyfish seashell treasure',
  foods:'carrot banana bamboo apple fish bone bush stump picnic',
  fruits:'apple banana orange strawberry grapes watermelon pineapple pear',
  traffic:'car bus train airplane boat bicycle truck helicopter',
  pets:'cat dog rabbit duck elephant lion monkey panda',
  pets2:'kitten puppy bunny duckling'
};
const playTiles={};
for(const [sheet,names] of Object.entries(playSheets)) {
  const columns=['traffic','fruits','pets','pets2'].includes(sheet)?4:3;
  names.split(' ').forEach((name,i)=>{
    if(playTiles[name]) return;
    const x=(i%columns)*100/(columns-1), y=Math.floor(i/columns)*(columns===4?100:50);
    playTiles[name]='<span class="art-piece '+sheet+' tile-'+name+'" aria-hidden="true" style="--ax:'+x+'%;--ay:'+y+'%"></span>';
  });
}
function toyArt(name) {
  if (playTiles[name]) return playTiles[name];
  const wrap=body=>'<span class="art-piece tile-'+name+'" aria-hidden="true"><svg viewBox="0 0 120 120" stroke-linejoin="round" stroke-linecap="round">'+body+'</svg></span>';
  const many=(n,draw)=>Array.from({length:n},(_,k)=>draw(k)).join('');
  switch(name) {
    case 'box':return wrap('<rect x="11" y="10" width="98" height="100" rx="9" fill="#e44e5f"/><rect x="12" y="10" width="96" height="90" rx="8" fill="#ff7e78"/><path d="M49 10h22v100H49zM11 44h98v19H11z" fill="#ffe369"/><path d="M60 45C-12 2 68 3 60 45Q95-8 96 26Q97 43 60 45" fill="#ffbb36" stroke="#ffe872" stroke-width="6"/><circle cx="60" cy="46" r="10" fill="#ffa52e"/>');
    case 'book':return wrap('<rect x="3" y="23" width="114" height="78" rx="7" fill="#315ca2"/><rect x="10" y="27" width="105" height="69" rx="4" fill="#fff5c8"/><rect x="3" y="18" width="114" height="71" rx="6" fill="#2c97ed"/><rect x="6" y="19" width="13" height="69" rx="3" fill="#337aca"/><path fill="#e5faff" d="M27 72 45 41 69 72 82 54 103 72Z"/><circle fill="#ffee62" cx="84" cy="38" r="10"/><path stroke="#cb5938" stroke-width="6" d="M84 91v14"/>');
    case 'mirror':return wrap('<ellipse cx="60" cy="60" rx="41" ry="56" fill="#ed9658"/><ellipse cx="60" cy="58" rx="39" ry="53" fill="#ffdb69"/><ellipse cx="60" cy="58" rx="32" ry="45" fill="#89d9ef" stroke="#f8a249" stroke-width="3"/><path stroke="#e5fcff" stroke-width="7" d="M41 53 69 27M43 71 78 39"/>');
    case 'star':return wrap('<path d="M60 5 76 39 114 44 87 70 93 108 60 90 27 108 33 70 6 44 44 39Z" fill="#ffce23" stroke="#ef9c1f" stroke-width="5"/><path d="m48 45 13-25" stroke="#fff4be" stroke-width="7"/>');
    case 'sun':return wrap('<g class="solar-rays" stroke="#ffbb24" stroke-width="7">'+many(12,k=>'<path d="M60 4v12" transform="rotate('+k*30+' 60 60)"/>')+'</g><circle cx="60" cy="60" r="34" fill="#ffe153" stroke="#ffb92a" stroke-width="4"/><path d="M38 50Q40 40 51 38" stroke="#fff5c5" stroke-width="5" fill="none"/>');
    case 'moon':return wrap('<path d="M88 11A54 54 0 1 0 111 80A50 50 0 0 1 88 11Z" fill="#fff1a5" stroke="#f8c64c" stroke-width="4"/><path fill="#fff6cd" d="M80 27 86 44 100 49 86 54 80 70 74 54 57 49 74 44Z"/>');
    case 'windmill':return wrap('<path d="M47 39 31 115H89L73 39" fill="#ffedbc" stroke="#bb7236" stroke-width="3"/><path fill="#c54136" d="M29 44Q60 -12 91 44Z"/><path fill="#713722" d="M51 115V98Q60 82 69 98V115"/><circle cx="60" cy="69" r="7" fill="#599abb"/><g class="mill-arms">'+many(4,i=>'<g transform="rotate('+(i*90+22)+' 60 51)"><path d="M60 51V2L44 4V36H59" fill="#fffde9" stroke="#925335" stroke-width="2.5"/><path d="M44 13H59M44 24H59" stroke="#e2a770" stroke-width="2.5"/></g>')+'<circle cx="60" cy="51" r="8" fill="#f6ae3f" stroke="#8f5131" stroke-width="3"/></g>');
    case 'hay':return wrap('<path d="M14 100Q13 37 60 26Q107 33 108 100Z" fill="#e68c28" stroke="#b46a22" stroke-width="3"/>'+many(10,i=>'<path d="M'+(36+5*i)+' 36Q'+(20+9*i)+' 53 '+(10+i*11)+' '+(89+8*(i%2))+'" stroke="'+['#ffc43c','#ffe473','#ffda54'][i%3]+'" stroke-width="10"/>')+'<path d="M18 67Q59 78 102 65" stroke="#ab5924" stroke-width="7" fill="none"/>');
    case 'butterfly':return wrap(
      '<g fill="#392e28" stroke="#352e30" stroke-width="2">'+
      many(2,i=>'<g transform="translate('+(120*i)+' 0) scale('+(1-2*i)+' 1)"><g class="wing">'+
        '<path d="M58 57C50 34 19 5 8 15Q0 23 17 54L29 63C3 83 32 118 49 92Q58 78 58 57"/>'+
        '<path d="M53 56Q32 22 14 20Q10 43 30 56L54 62Q20 59 25 81Q39 104 53 73" fill="#ff8f26"/>'+
        '<path d="M17 31Q25 47 50 55L33 39Z M27 78L49 66L37 87Z" fill="#ffce55" stroke="none"/>'+
        '<path d="M53 58L19 29M31 39L16 41M43 50L28 52M54 63L26 79M54 62L38 90" fill="none" stroke-width="1.6"/>'+
        many(5,j=>'<circle cx="'+(19+5*j)+'" cy="'+(78+14*Math.sin(j*.54))+'" r="1.6" stroke="none" fill="#fff6d9"/>')+
        '<circle cx="10" cy="26" r="2" fill="white" stroke="none"/><circle cx="15" cy="16" r="2.1" fill="white" stroke="none"/></g></g>')+
      '<path d="M60 49Q58 29 45 25M60 49Q62 29 75 25" fill="none"/><ellipse cx="60" cy="63" rx="3.4" ry="22"/><circle cx="60" cy="44" r="4"/></g>');
    case 'bird':return wrap(`
      <g stroke="#633f2b" stroke-width="2">
        <path d="M56 58L5 78Q4 84 12 84L8 93L65 75" fill="#71554b"/>
        <path d="M13 80L48 66M13 88L41 76" stroke="#bc865c"/>
        <path d="M40 59Q53 53 62 38C75 15 108 20 105 48L98 58Q87 96 43 80L24 72Z" fill="#916342"/>
        <path d="M93 39Q100 46 101 51Q92 92 51 82Q32 77 30 72C65 72 67 40 93 39" fill="#ffedca" stroke="none"/>
        <path d="M74 51Q94 45 100 50Q93 79 67 77Q48 76 45 71" fill="#e88f3f" stroke="none"/>
        <g fill="#744433" stroke="none"><path d="M80 55L85 55L83 60M87 61L91 61L89 65M71 61H77L74 66M79 67H83L81 71"/></g>
        <path d="M69 39Q82 25 98 35" fill="none" stroke="#f7ca83" stroke-width="3"/>
        <circle cx="87" cy="40" r="8.2" fill="#fff4df" stroke="none"/><circle cx="88" cy="40" r="5.8" fill="#211d21"/>
        <circle cx="90" cy="38" r="2" fill="#fff" stroke="none"/>
        <path d="M101 42L119 47L100 49" fill="#ffc728"/>
        <path class="beak" d="M100 49L118 47L102 55Z" fill="#ef9128"/>
        <g class="bird-wing">
          <path d="M70 58Q45 37 8 38Q12 45 20 50L14 50L28 61Q13 61 40 71Q62 78 70 58" fill="#a4683e"/>
          <path d="M66 57Q47 50 31 53Q57 73 66 57" fill="#d49a56" stroke="none"/>
          <path d="M15 42L46 53M27 56L48 63M39 66L53 69" stroke="#edc291" fill="none"/>
        </g>
      </g>`);
    case 'egg':return wrap('<path d="M60 5C33 5 18 57 18 76C18 127 102 127 102 76C102 57 87 5 60 5" fill="#fff7d1" stroke="#cd9660" stroke-width="4"/><g fill="#7dbfa7"><ellipse cx="48" cy="28" rx="8" ry="12"/><circle cx="77" cy="46" r="10"/><circle cx="37" cy="63" r="12"/><ellipse cx="82" cy="91" rx="12" ry="9"/><circle cx="53" cy="94" r="6"/></g><path class="shell-crack" d="M23 56 37 47 43 65 57 56 67 68 79 51 99 62" stroke="#814634" fill="none" stroke-width="4"/>');
    case 'fossil':return wrap('<path d="M9 72Q-2 54 17 38L43 21Q76 6 99 32L111 62Q119 94 72 99L33 95Q17 94 9 72" fill="#bb936d" stroke="#956c4d" stroke-width="4"/><g class="fossil-bone" transform="rotate(-19 60 60)"><path d="M35 51H83C82 28 113 43 97 57C113 75 82 88 83 65H35C35 89 6 73 21 57C6 41 35 30 35 51" fill="#fff4cc" stroke="#88644e" stroke-width="3"/></g>');
    case 'basket':return wrap('<path d="M27 69Q60-33 93 69" fill="none" stroke="#d05347" stroke-width="10"/><path d="M7 47H113L99 105Q60 115 21 105Z" fill="#ec8443" stroke="#a44333" stroke-width="3"/><path stroke="#ffc95b" stroke-width="7" d="M20 62H100M24 78H96M28 95H92M31 56 39 102M60 56V106M89 56 82 102"/><rect x="2" y="38" width="116" height="16" rx="7" fill="#ff674e"/>');
    case 'traffic-light':return wrap('<path d="M60 70V115M40 115H80" stroke="#354963" stroke-width="8"/><rect x="37" y="3" width="46" height="95" rx="11" fill="#27374b" stroke="#fca826" stroke-width="5"/>'+many(3,i=>'<circle class="signal s'+i+'" cx="60" cy="'+(22+28*i)+'" r="11" fill="'+['#ff4a45','#ffdf40','#49ef8a'][i]+'"/>'));
    case 'balloon':return wrap('<path d="M43 63Q44 91 60 110Q75 91 77 63" stroke="#8a5036" stroke-width="2" fill="none"/><path d="M51 85Q-11 4 60 4Q131 4 69 85Z" fill="#f8524c"/><path d="M55 84C-1 1 120 -40 65 84" fill="#fff3bc"/><path d="M58 83Q32 5 60 4Q88 5 62 83" fill="#2ac4c5"/><rect x="48" y="95" width="24" height="20" rx="5" fill="#be6638"/><path d="M48 96H72" stroke="#f5af45" stroke-width="6"/>');
    case 'fire-truck': case 'police-car': {
      const fire=name==='fire-truck';
      const wheels=many(2,i=>`
        <g transform="translate(${i?91:25} 87)">
          <circle r="14.2" fill="#222e46" stroke="#16253b" stroke-width="1.5"/>
          <path d="M-12 2A12 12 0 0 1 11-5" fill="none" stroke="#46566c" stroke-width="2"/>
          <circle r="9" fill="#99b4cb" stroke="#15263f" stroke-width="1.3"/>
          <path d="M-8 2A8 8 0 0 1 8-2Q-2-3-8 2" fill="#eaf5ff"/>
          ${many(5,j=>'<circle transform="rotate('+72*j+')" cy="-6" r="1.25" fill="#4b6784"/>')}
          <circle r="3.6" fill="#f5f9ff" stroke="#56718d" stroke-width="1.2"/>
        </g>`);
      const lightbar=`
        <g transform="translate(${fire?75:57} ${fire?28:29})">
          <rect x="-14" y="8" width="28" height="4.5" rx="2" fill="#2c4764"/>
          <rect x="-11" width="22" height="8.7" rx="3" fill="#36adf4" stroke="#244968" stroke-width="1.7"/>
          <path class="siren" fill="#ff3348" d="M-10 8V3Q-10 1-8 1H2V8Z"/>
          <path d="M-1 1H3V8H-1Z" fill="#effaff"/>
          <path d="M-7 3h3M5 3h2" stroke="#fff" stroke-width="1.4"/>
        </g>`;
      const apparatus=fire?`
        <rect x="5" y="47" width="60" height="42" rx="5" fill="#bf3037" stroke="#8b343f" stroke-width="2"/>
        <rect x="5" y="46" width="58" height="35" rx="4" fill="#ed493b" stroke="#a93433" stroke-width="2"/>
        <path d="M11 48H57" stroke="#ff9881" stroke-width="2.4"/>
        <rect x="10" y="52" width="28" height="19" rx="2" fill="#ced9e3" stroke="#7d3941" stroke-width="1.7"/>
        ${many(4,i=>'<path stroke="#8ca6bc" stroke-width="1.5" d="M13 '+(56+i*3)+'h22"/>')}
        <path d="M21 67h7" stroke="#41607a" stroke-width="2.4"/>
        <rect x="42" y="52" width="14" height="22" rx="2" fill="#f6c266" stroke="#9d3340" stroke-width="1.5"/>
        ${many(2,i=>'<circle cx="49" cy="'+(58+10*i)+'" r="3.8" fill="#374d6a"/><circle cx="49" cy="'+(58+10*i)+'" r="2" fill="#e9f1fa"/>')}
        <path d="M8 77H59" stroke="#fff7bd" stroke-width="3.3"/>
        <path d="M59 87V44Q59 37 67 37H84Q92 37 96 44L107 60Q114 62 114 69V88Z" fill="#fa4b38" stroke="#932f37" stroke-width="2"/>
        <path d="M63 42Q66 39 70 40H85Q91 40 94 45L104 60H65Z" fill="#ff7662"/>
        <path d="M63 45Q65 39 76 40" stroke="#ffc09d" stroke-width="2" fill="none"/>
        <path d="M66 46Q66 44 69 44H82V61H66ZM86 44Q91 44 92 47L101 61H86Z" fill="#75caeb" stroke="#3c4659" stroke-width="2"/>
        <path d="M68 56V46H78L70 56ZM88 46H89L94 54H88Z" fill="#d7fbff"/>
        <path d="M63 68H113" stroke="#ffe99c" stroke-width="4"/>
        <path d="M83 63V74L77 84H63V62" fill="none" stroke="#be3436" stroke-width="1.5"/>
        <path d="M66 64H71" stroke="#3f5065" stroke-width="2"/>
        <rect x="105" y="63" width="8" height="8" rx="2" fill="#4c6680"/>
        <path d="M107 65h4M107 68h4" stroke="#a8c4d7"/>
        <path d="M105 74H114V80H105Z" fill="#ffce36" stroke="#873c32" stroke-width="1.5"/>
        <path d="M107 76h4" stroke="#fffcca" stroke-width="2.2"/>
        <path d="M70 70L76 72V78Q72 82 66 78V72Z" fill="#ffcf41" stroke="#a3472f" stroke-width="1.1"/>
        <path d="M12 47V41M50 47V41" stroke="#526781" stroke-width="5"/>
        <g class="ladder" stroke="#526582" stroke-width="2.2">
          <rect x="3" y="30" width="54" height="13" rx="2" fill="#edf6ff"/>
          ${many(6,i=>'<path d="M'+(9+8*i)+' 31v11"/>')}
          <path d="M4 30H56M4 43H56" stroke="#304864" stroke-width="3.6"/>
          <path d="M4 29.5H56M4 42.5H56" stroke="#c0d7e5" stroke-width="1.8"/>
          <circle cx="53" cy="38" r="3" fill="#ffb43c" stroke-width="1.3"/>
        </g>`:`
        <path d="M5 79V66Q5 58 11 57L22 55L33 44Q38 39 47 39H65Q73 39 79 45L92 58Q110 60 114 69L116 79Q116 88 109 89H11Q5 89 5 79Z" fill="#2887e6" stroke="#224a7d" stroke-width="2.1"/>
        <path d="M7 69Q34 66 68 67T113 71L114 81L9 86Z" fill="#1763bf"/>
        <path d="M12 60L26 57L35 46Q41 41 51 41H65Q74 41 77 45L90 59L104 62Q89 61 72 62H10Z" fill="#62bcfb"/>
        <path d="M30 57L38 48Q42 44 51 44H54V58ZM59 44H66Q72 44 76 48L85 59L59 58Z" fill="#77cbeb" stroke="#263f65" stroke-width="2.4"/>
        <path d="M44 46H50L41 56H35ZM61 46H70L61 56ZM72 48L74 50L68 57H65Z" fill="#d9fbff"/>
        <path d="M38 63H78L74 84H42Z" fill="#fffdfa"/>
        <path d="M41 81H74" stroke="#c5e3f7" stroke-width="3"/>
        <path d="M58 62L67 65V73Q67 79 58 82Q49 79 49 73V65Z" fill="#173975" stroke="#ffc941" stroke-width="1.5"/>
        <path d="M58 64L60 69L66 70L61 73L62 78L58 75L53 78L54 73L50 70L56 69Z" fill="#ffd644"/>
        <path d="M42 66H46M79 58H84" stroke="#294667" stroke-width="3.5"/>
        <path d="M8 63H15L12 70H7Z" fill="#ff5645" stroke="#953447" stroke-width="1.4"/>
        <path d="M98 65L110 67L113 73H106Q102 73 98 65Z" fill="#ffde5a" stroke="#354d70" stroke-width="1.5"/>
        <path d="M102 67L108 68" stroke="#fff9c5" stroke-width="2.2"/>
        <path d="M106 77H114" stroke="#2b425d" stroke-width="3"/>`;
      return wrap(apparatus+lightbar+`
        <rect x="3" y="81" width="114" height="8" rx="3.4" fill="#93acbf" stroke="#36465f" stroke-width="1.8"/>
        <path d="M6 83H114" stroke="#e8f7ff" stroke-width="2.1"/>
        <path d="M11 87A14 14 0 0 1 39 87M77 87A14 14 0 0 1 105 87" fill="none" stroke="#38475e" stroke-width="4.4"/>
        ${wheels}`);
    }
    case 'bubbles':return wrap(many(3,i=>'<g transform="translate('+[29,84,64][i]+' '+[76,68,23][i]+')"><circle r="'+[24,30,18][i]+'" fill="#98ebff" fill-opacity=".32" stroke="white" stroke-width="3"/><path d="M-12-4Q-9-13-2-12" stroke="#fff" stroke-width="5" fill="none"/></g>'));
    case 'volcano': case 'window':return '';
    default:return houseToy(name);
  }
}

// Each piece starts with its socket's exact outline. During a successful
// drop the moving piece and the copy in the socket briefly share the page.
function matchArt(shape) {
  const name = shape[0].toUpperCase() + shape.slice(1);
  const outline = cutouts[name]?.[1];
  if (!outline) return '';
  const prefix = 'piece-' + (matchArt.serial = (matchArt.serial || 0) + 1) + '-';
  const defs = [];
  const glaze = (top, middle, bottom) => {
    const id = prefix + defs.length;
    defs.push(`<linearGradient id="${id}" x2=".35" y2="1">
      <stop stop-color="${top}"/><stop offset=".53" stop-color="${middle}"/><stop offset="1" stop-color="${bottom}"/>
    </linearGradient>`);
    return 'url(#' + id + ')';
  };
  const layer = (fill, border, width = 2, move = '') =>
    `<g fill="${fill}" stroke="${border}" stroke-width="${width}" transform="${move}">${outline}</g>`;
  let art;
  switch (shape) {
    case 'heart': {
      const sweets = [[33,36,-47],[50,47,35],[75,34,25],[90,44,-42],[64,64,-16],[42,62,53],[78,58,-61],[59,82,15],[30,49,11],[64,43,-30]];
      art = layer('#c17235','#a55528',2,'translate(0 4)') +
        layer(glaze('#fff1ad','#ffbf68','#e99341'),'#c47736') +
        layer(glaze('#ffd3e1','#ff8fae','#ed4674'),'#d65e63',2,'translate(8 7) scale(.87)') +
        layer('none','#fff6e5',2.8,'translate(12 11) scale(.8)') + `
        <path d="M24 38Q28 24 41 30" fill="none" stroke="#fff1ee" stroke-width="3"/>
        ${sweets.map(([x,y,a],i)=>`<path transform="translate(${x} ${y}) rotate(${a})" d="M-3 0h6"
          stroke="${['#fff576','#ec3065','#fffceb','#56e4ed','#a46ada'][i%5]}" stroke-width="3.8"/>`).join('')}
        <g fill="#fffad8"><circle cx="50" cy="36" r="1.7"/><circle cx="68" cy="53" r="2"/>
          <circle cx="54" cy="70" r="2.3"/><circle cx="43" cy="51" r="1.6"/></g>`;
      break;
    }
    case 'diamond':
      art = `<path d="M60 109C75 125 91 96 109 105" fill="none" stroke="#944466" stroke-width="2"/>
        <path d="M72 114l-5-6 1 12 4-6 7 5-2-12Z" fill="#ffcc26" stroke="#e98427"/>
        <path d="M94 105l-8-4 4 12 4-8 7 4-4-11Z" fill="#fd6988" stroke="#cd305c"/>` +
        layer('#f9cb37','#315786',3) + `
        <path fill="${glaze('#ffb59d','#fc6258','#df284f')}" d="M60 5L17 58H60Z"/>
        <path fill="${glaze('#fff38a','#ffda34','#fea316')}" d="M60 5L103 58H60Z"/>
        <path fill="${glaze('#5ee4fb','#2895ee','#5156ce')}" d="M60 111L17 58H60Z"/>
        <path fill="${glaze('#88ecaf','#1ec399','#089ab3')}" d="M60 111L103 58H60Z"/>
        <path d="M60 6V109M18 58H102" fill="none" stroke="#fff8d9" stroke-width="2.2"/>
        <g fill="none" stroke="white" opacity=".8" stroke-width="1.4" stroke-dasharray="2 4"
           transform="translate(6 6) scale(.9)">${outline}</g>
        <circle cx="60" cy="58" r="5" fill="#ffb522" stroke="white" stroke-width="2"/>`;
      break;
    case 'crescent':
      art = layer('#eca021','#e59026',2,'translate(0 3)') +
        layer(glaze('#fffcc5','#ffe450','#ffb825'),'#eeb334') + `
        <path d="M20 53Q25 18 63 13" fill="none" stroke="#ffffda" stroke-width="5"/>
        ${[[34,43,7],[52,25,3.5],[38,73,4],[57,86,9],[83,89,4.7],[42,53,2.8],[29,62,2.5]]
          .map(([x,y,r])=>`<circle cx="${x}" cy="${y+1.8}" r="${r}" fill="#fff6a0"/>
            <circle cx="${x}" cy="${y}" r="${r}" fill="#f6a225"/>
            <circle cx="${x+1}" cy="${y+1}" r="${r*.8}" fill="#ffc039"/>`).join('')}
        <path d="M71 68q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9" fill="white"/>`;
      break;
    case 'semicircle':
      art = layer('#20804d','#1c7843',2,'translate(0 3)') +
        layer(glaze('#a7da45','#4cc44b','#29ab60'),'#1b9655') + `
        <path d="M12 85a48 48 0 0 1 96 0" fill="#f8ffb5"/>
        <path d="M16 85a44 44 0 0 1 88 0" fill="${glaze('#ff9282','#ff5755','#e9374c')}"/>
        <path d="M24 68Q31 53 47 49" stroke="#ffb79f" stroke-width="2.5" fill="none"/>
        ${[-70,-46,-23,0,23,46,70].map(a=>`<g transform="rotate(${a} 60 85)">
          <path d="M60 61c-11-14 11-14 0 0" fill="#662937"/>
          <path d="M59 54v1.7" stroke="#ffc7b8" stroke-width="1.5"/></g>`).join('')}
        <path d="M41 77l6-4M60 76v-6M79 77l-6-4" fill="none" stroke="#ffe0ab" stroke-width="2.4"/>`;
      break;
    case 'pentagon':
      art = layer('#cf6441','#96412f',2,'translate(0 3)') +
        layer(glaze('#ffe696','#fff3b7','#ffb75b'),'#a75537') + `
        <path d="M12 50L60 15 108 50" fill="none" stroke="#dd8c49" stroke-width="6"/>
        <path d="M60 5L114 44 110 54 60 18 10 54 6 44Z" fill="${glaze('#ff947c','#ff5341','#da3e35')}" stroke="#b6422d" stroke-width="2.5"/>
        <path d="M12 44L60 9 84 26" fill="none" stroke="#ffb885" stroke-width="2.6"/>
        <path d="M48 106V80a12 12 0 0 1 24 0V106Z" fill="${glaze('#45d3bd','#16b9aa','#108787')}" stroke="#9f4d2c" stroke-width="2.4"/>
        <circle cx="66" cy="89" r="2.6" fill="#ffe266" stroke="#ae6628"/>
        <circle cx="60" cy="43" r="9" fill="#69c6ff" stroke="#c16c3e" stroke-width="3"/>
        <path d="M52 43h16M60 35v16" stroke="#fffde6" stroke-width="2.5"/>
        ${[25,77].map(x=>`<g transform="translate(${x} 58)">
          <rect width="18" height="21" rx="2" fill="#78ccf3" stroke="#c27440" stroke-width="2"/>
          <path d="M9 1V20M1 10h16M-1 21h20" stroke="#fffdf7" stroke-width="3"/></g>`).join('')}`;
      break;
    case 'hexagon': {
      const amber = glaze('#d97419','#ffae13','#ffdf37');
      art = layer('#f28a1b','#b9580c',2,'translate(0 4)') +
        layer(glaze('#fff9a6','#ffdf43','#ffb722'),'#e8941f') + `
        <path d="M11 54L34 14H82" fill="none" stroke="#fffcd7" stroke-width="3.5"/>
        ${[[60,58],[85,43.5],[85,72.5],[60,87],[35,72.5],[35,43.5],[60,29]].map(([x,y])=>
          `<g transform="translate(${x} ${y})">
            <path d="M-7-12H7L14 0 7 12H-7L-14 0Z" fill="${amber}" stroke="#ffed67" stroke-width="2"/>
            <path d="M-8 3L-5 8H4" fill="none" stroke="#fff89c" stroke-width="2.4"/>
          </g>`).join('')}`;
      break;
    }
    default: return '';
  }
  return `<span class="art-piece" aria-hidden="true"><svg viewBox="0 0 120 120" stroke-linejoin="round" stroke-linecap="round"><defs>${defs.join('')}</defs>${art}</svg></span>`;
}
