// Each toy owns its paint servers so it can appear twice on the same page.
function houseToy(name) {
  const prefix = 'house-' + (houseToy.serial = (houseToy.serial || 0) + 1) + '-';
  const defs = [];
  const repeat = (n, fn) => Array.from({length:n}, (_,i) => fn(i)).join('');
  const fill = id => `url(#${prefix}${id})`;
  const gradient = (id, colors, axis = 'v') => {
    const radial = axis[0] === 'r';
    const tag = radial ? 'radialGradient' : 'linearGradient';
    const coords = {h:'x2="1" y2="0"', v:'x2="0" y2="1"', d:'x2=".42" y2="1"',
      r:'cx=".32" cy=".22" r=".8"', rc:'cx=".5" cy=".5" r=".5"'}[axis];
    const stops = colors.map((color,i) => {
      const [paint,alpha=1] = color.split('/');
      return `<stop offset="${i/(colors.length-1)}" stop-color="${paint}" stop-opacity="${alpha}"/>`;
    }).join('');
    defs.push(`<${tag} id="${prefix}${id}" ${coords}>${stops}</${tag}>`);
    return fill(id);
  };
  const rect = (x,y,w,h,r,c,attrs='') =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" ${attrs}/>`;
  const dot = (x,y,r,c,attrs='') => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" ${attrs}/>`;
  const oval = (x,y,rx,ry,c,attrs='') => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}" ${attrs}/>`;
  const shape = (d,c,attrs='') => `<path d="${d}" fill="${c}" ${attrs}/>`;
  const line = (d,c,w=1,opacity=1) => shape(d,'none',`stroke="${c}" stroke-width="${w}" opacity="${opacity}"`);
  const gloss = (d,w=1.6,opacity=.8) => line(d,'#fff',w,opacity);
  const gold = gradient('gold',['#fffcc4','#ffe469','#fca51b','#d46117'],'r');
  const brass = gradient('brass',['#b56122','#ffe180','#fff5aa','#ffc33b','#ca6924'],'h');
  const glint = (x,y,s) => `<g transform="translate(${x} ${y}) scale(${s})">${shape('M0 -6Q.7 -.8 5 0Q.7 .7 0 6Q-.7 .7 -5 0Q-.7 -.8 0 -6','#fff')}</g>`;
  const shadow = (x=60,y=110,rx=48,ry=6) =>
    oval(x,y,rx,ry,gradient('shadow',['#562d41/.32','#723452/.17','#7f3c4f/0'],'rc'));

  function refrigerator() {
    const enamel = gradient('enamel',['#c2fff0','#75eed8','#44d8c4','#20a9a9'],'d');
    const rim = gradient('rim',['#6bddd0','#2eafad','#177586'],'h');
    const back = gradient('back',['#fafff8','#c5eef4','#89c9dc'],'v');
    const edge = gradient('edge',['#71d4cd','#edfdf3','#c7f5ed'],'v');
    const chrome = gradient('chrome',['#88acbb','#fbfff8','#e1f0f5','#82a6ba'],'h');
    const red = gradient('red',['#ffb679','#ff5846','#c52940'],'r');
    const handle = y => `<g transform="translate(30 ${y})">
      ${rect(.3,.9,7,15.4,3,'#177578','opacity=".36"')}
      ${[0,10].map(n=>rect(-1,n,7.5,5,2.35,'#467e91')).join('')}
      ${rect(-1,-.3,5.9,14.6,2.8,chrome)}
      ${gloss('M1 1v8',1.1)}
    </g>`;
    const shelf = y => `${rect(34,y+1,50,3.7,1.5,'#488fa4','opacity=".33"')}${rect(33,y,52,3,1,edge)}`;
    const fruit = (x,y,r,c) => `<g transform="translate(${x} ${y}) scale(${r/6})">
      ${dot(0,0,6,c)}${oval(-2.5,-2.4,1.5,1,'white','opacity=".67"')}
      ${shape('M0-5Q1-11 7-9Q5-4 0-5','#489e49')}
    </g>`;
    return `${shadow()}
      ${rect(30,101,12,11,3,'#467184')}${rect(76,101,12,11,3,'#467184')}
      ${rect(24,6,73,102,12,rim)}
      ${rect(24,8,69,98,10,'#167887')}
      ${rect(26,9,65,94,8,'#e9fff7')}
      ${rect(31,13,56,87,5,'#72b6c7')}
      ${rect(33,15,52,84,4,back)}
      <g class="house-fridge-light">
        ${oval(59,25,26,17,gradient('light',['#fffbd7','#fffde4/.85','#fffbd9/0'],'rc'))}
        ${rect(49,15,19,3.2,1.55,'#fffdd5')}
      </g>
      <g>
        ${['#ff7263','#ffb62c','#8886f0'].map((color,i) => `<g transform="translate(${43+i*15} 29)">
          ${rect(-1.7,3,3.4,10,1.7,'#db9254')}
          ${rect(-5.5,-7,11,15,4,color)}
          ${gloss('M-3 1V-2Q-3-4-1-4',1.3,.7)}
        </g>`).join('')}
        ${shelf(41)}
        ${shape('M38 71V56L41 51V47H49V51L52 56V71Z','#fffcf7','stroke="#91c2d4" stroke-width=".8"')}
        ${rect(40,46,10,4,1.2,'#f35c49')}${rect(38,57,14,10,1,'#47bde1')}
        ${shape('M45 58Q39 65 45 65Q51 65 45 58','#fff')}
        ${shape('M56 62L70 52L82 59V71H56Z','#ffa025')}
        ${shape('M56 62L70 52L82 59L70 62Z','#fff290')}
        ${shape('M56 62L70 62L82 59V71H56Z','#ffcd38')}
        ${dot(62,66,2.5,'#f29a26')}${dot(73,67,1.5,'#f99b15')}${dot(79,63,1.3,'#f99b15')}
        ${shelf(70)}
        ${fruit(43,82,7.5,red)}${fruit(57,82,7,gold)}
        ${shape('M69 88Q57 73 70 77Q73 66 78 76Q87 75 82 86Z','#5fba5a')}
        ${shape('M75 89Q71 77 65 80Q65 88 75 89M75 89Q76 79 83 79Q83 87 75 89','#a8df4f')}
        ${rect(33,85,52,13,3,'#9edeef','opacity=".82"')}
        ${rect(33,85,52,2.5,1.2,'#e5ffff')}
        ${rect(51,89,16,3.2,1.6,'#5cabbd')}
      </g>
      <g class="house-fridge-front">
        ${rect(22,6,70,101,11,'#177e86')}
        ${shape('M33 5H80Q92 5 92 18V40Q92 43 88 43H26Q22 43 22 39V18Q22 5 33 5',enamel)}
        ${shape('M26 45H88Q92 45 92 49V94Q92 105 81 105H33Q22 105 22 94V49Q22 45 26 45',enamel)}
        ${gloss('M25 23V17Q25 8 35 8H78M25 48H86M25 54V86',1.55,.64)}
        ${line('M27 41H87M87 52V93Q87 101 78 101','#136e88',1.8,.16)}
        ${handle(23)}${handle(51)}
        <g transform="translate(76 20)">
          ${dot(.8,1,7.6,'#1faaaa')}${dot(0,0,7.6,'#e6fffc')}${dot(0,0,6.5,'#55bfe5')}
          ${repeat(6,i => `<g transform="rotate(${60*i})">${gloss('M0 0V-4.9M-1.4-3.9L0-2.7L1.4-3.9',.88,1)}</g>`)}
        </g>
        <g transform="translate(65 69) rotate(9)">
          ${rect(-12,-10,25,22,1,'#167d87','opacity=".4"')}
          ${rect(-13,-11,25,22,1.2,'#fff9eb')}
          ${rect(-11,-9,21,16,.5,'#92dcff')}${dot(5,-4,2.8,'#ffdb36')}
          ${shape('M-11 2L-4-4L3 3L10 1V7H-11Z','#63b576')}
          ${shape('M-11 3Q-3 7 10-1V7H-11Z','#adcf44')}
          ${dot(-1,-10,3.45,red)}
        </g>
        ${shape('M50 90C43 86 40 80 45 79Q48 78 50 81C54 75 61 81 50 90',red)}
        ${gloss('M44.5 82Q45 80.5 46 81',1.15)}
        <g class="house-fridge-racks">
          ${rect(22,5,70,102,11,rim)}
          ${rect(28,9,59,94,8,'#f0fff9')}
          ${rect(31,13,53,85,5,back)}
          ${[31,49,68].map(x=>oval(x+9,29,7.7,6,'#fffae6')).join('')}
          ${[32,49,66].map((x,i)=>`<g transform="translate(${x} 59)">
            ${rect(0,0,15,28,3,['#ff967c','#fff499','#76cf7b'][i])}
            ${rect(2,-3,11,4,1.2,'#f7fcf2')}${rect(0,7,15,10,2,'#fffbe4')}
          </g>`).join('')}
          ${[30,48,81].map(y=>rect(30,y,55,7,1.6,edge)).join('')}
          ${rect(24,42,66,2,1,'#277f8f','opacity=".55"')}
        </g>
      </g>`;
  }

  function lamp() {
    const coral = gradient('coral',['#ffb271','#ff8453','#f95044','#c2324b'],'d');
    const joint = gradient('joint',['#ffc181','#ff6d49','#bb2740'],'r');
    const stem = gradient('stem',['#ffbd77','#de3c47']);
    const gleam = gradient('gleam',['#fffbc6','#ffe066','#f58425'],'d');
    const glow = gradient('glow',['#ffffde/.95','#fff38d/.7','#fff5a5/0'],'rc');
    const beam = gradient('beam',['#ffef74/.94','#fff572/.62','#fffacb/.15']);
    const hinge = (x,y,r) => `${dot(x,y+1,r+1,'#a73647')}${dot(x,y,r,joint)}${dot(x,y,r*.54,brass)}${dot(x-1,y-1,r*.27,'#fff5ce')}`;
    return `${shadow(67,110,48)}
      <g class="house-illumination">
        ${oval(35,66,46,48,glow)}
        ${shape('M19 45L-2 98Q21 111 71 99L55 58Z',beam)}
        ${oval(32,99,41,8,glow)}
      </g>
      ${oval(79,106,30,7,'#af3643')}
      ${shape('M49 105Q49 95 71 94H88Q109 95 109 106Q78 115 49 105',coral)}
      ${oval(79,100,27,6.4,coral)}${gloss('M54 99Q58 96 67 96',1.55,.79)}
      ${rect(69,91,16,9,3,'#c43440')}${rect(70,88,14,9,3,stem)}
      ${line('M76 91L98 51L65 24','#a72f40',10)}
      ${line('M76 89L98 50L65 23','#fc6046',7)}
      ${gloss('M75 87L95 51L65 25',1.8,.58)}
      ${hinge(98,50,8.4)}
      ${hinge(66,23,7.8)}
      ${oval(95,100,5,2.1,'#a12a43')}${rect(91,96,8,4.5,2.2,gleam)}
      <g transform="translate(42 48) rotate(29)">
        ${rect(-9,-43,18,18,6,'#b74244')}
        ${rect(-8,-42,16,16,5,coral)}
        ${shape('M-31 2Q-28-9-25-17Q-20-33-6-34H6Q20-33 25-17L31 2Z',coral)}
        ${gloss('M-23-10Q-17-29-8-29',3.1,.56)}
        ${line('M16-23Q22-17 25-6','#ad334b',1.6,.33)}
        ${oval(0,2,32,9.5,'#af3545')}${oval(0,1.8,31.2,8.1,'#ffb467')}
        ${oval(0,1.5,28.8,6.3,'#ad6341')}
        ${dot(0,5,10.5,gradient('bulb',['#fff9e1','#fff9db','#d9b5a2'],'r'))}
        <g class="house-illumination">
          ${oval(0,2,29.4,6.7,gleam)}
          ${dot(0,5,10.8,'#fffff0')}${oval(0,5,26,20,glow)}
          ${repeat(5,i => `<g transform="rotate(${(i-2)*33} 0 5)">${line('M0 21V28','#fff8a7',2.7)}</g>`)}
        </g>
        ${shape('M-30 -1Q-8 -9 29-1Q23-10 0-9Q-20-10-30-1','#f96548')}
      </g>`;
  }

  function clock() {
    const red = gradient('casing',['#ffb077','#ff6352','#e43644','#a52143'],'r');
    const ivory = gradient('ivory',['#fffef6','#fffcf1','#ffebc3'],'r');
    const ink = '#334268';
    const numbers = repeat(12,i => {
      const a = i * Math.PI / 6;
      const x = 60 + 22.4*Math.sin(a), y = 44 - 22.4*Math.cos(a);
      return `<text x="${x}" y="${y+3.1}" text-anchor="middle" fill="${ink}" font-size="9.2" font-weight="900" font-family="Nunito, sans-serif">${i||12}</text>`;
    });
    return `<g class="house-pendulum">
        ${rect(56,65,8,35,4,'#995838')}
        ${rect(57,66,6,34,3,brass)}
        ${dot(60,99,14.5,'#9c5627')}${dot(60,98,14,brass)}
        ${dot(60,98,12.6,'#da862c')}${dot(60,98,11.6,gold)}
        ${gloss('M52 96Q53 91 58 90',1.8,.8)}
      </g>
      ${dot(60,46,40.3,'#9a2938')}${dot(60,44,40.2,red)}
      ${line('M31 66Q18 45 30 24Q41 5 60 6','#ffe3bd',1.3,.55)}
      ${line('M79 76Q101 62 98 39','#881749',1.7,.34)}
      ${gloss('M26 38Q27 31 31 26M36 20Q41 14 49 12',2.9,.76)}
      ${dot(60,44,33.6,'#aa2740')}${dot(60,44.5,32.2,brass)}
      ${dot(60,44,30.3,'#c7833a')}${dot(60,44.6,29.5,ivory)}
      ${repeat(60,i => `<g transform="rotate(${i*6} 60 44)">${line(`M60 15.8V${i%5===0?17.6:16.45}`,ink,i%5===0?1.55:.7,i%5===0?.83:.38)}</g>`)}
      ${numbers}
      <g class="house-hour">
        ${line('M63 46L48.6 36.8',ink,4.7)}
      </g>
      <g class="house-minute">
        ${line('M56.2 46.4L75 35','#e94845',3)}
      </g>
      ${dot(60,44,4.3,ink)}${dot(60,44,3,gold)}${dot(59.5,43.3,1,'#fffae2')}
      ${shape('M34 39Q38 17 61 17Q72 17 80 25Q58 25 34 39','#fff','opacity=".22"')}`;
  }

  function door() {
    const wood = gradient('oak',['#ffbb64','#f38c39','#cd5b29'],'d');
    const frame = gradient('frame',['#cf6735','#b24a29','#803228'],'v');
    const raised = gradient('panels',['#ffda84','#f7a14e','#ec7d32'],'d');
    const glass = gradient('glass',['#66c6ef','#ade6ff','#e9fffa'],'d');
    const sky = gradient('sky',['#62bdf3','#9ce2ff','#ffe9ae'],'v');
    const arch = 'M29 108V40A31 29 0 0 1 91 40V108Z';
    defs.push(`<clipPath id="${prefix}garden">${shape(arch,'#fff')}</clipPath>`);
    const panel = x => `<g transform="translate(${x} 60)">
      ${rect(0,0,18,40,2.8,'#ffc570')}
      ${rect(0,-1,18,39,2.8,'#a34a25')}
      ${rect(1.5,1,15,35,1.8,raised)}
      ${gloss('M4 32V4H12',1,.35)}
      ${line('M9 4C6 9 12 14 9 19S12 27 9 33M11 4Q10 7 12 10','#b4552e',.9,.31)}
    </g>`;
    return `${shadow(60,111,49)}
      ${shape('M20 110V40C20 -9 100 -9 100 40V110Z','#803628')}
      ${shape('M20 107V40C20 -9 98 -9 98 40V107Z',frame)}
      ${line('M23 102V40C23 -3 95 -3 95 40V102','#eea35b',2,.9)}
      ${line('M26 104V41C26 0 94 0 94 41V104','#722725',3,.6)}
      <g clip-path="${fill('garden')}">
        ${shape(arch,sky)}
        <g class="house-sun">
          ${repeat(12,i=>`<g transform="rotate(${30*i} 64 36)">${line('M64 19V22.5','#fff59a',2.6)}</g>`)}
          ${dot(64,36,10.5,gold)}${gloss('M57 34Q58 30 62 29',1.4)}
        </g>
        ${shape('M22 59Q11 47 28 48Q34 33 43 48Q54 44 55 54Q64 56 60 59Z','#fff')}
        ${shape('M71 60Q69 54 77 54Q83 43 90 52Q103 47 106 60Z','#fff')}
        ${shape('M28 73Q43 59 65 71Q81 58 93 61V88H28Z','#76be6e')}
        ${shape('M28 68Q63 64 93 81V110H28Z','#b9df59')}
        ${shape('M28 89Q51 78 93 79V110H28Z','#82c943')}
        ${shape('M44 109Q43 100 62 89Q74 81 53 71Q84 82 71 92Q58 100 75 109Z','#ffdc86')}
        ${[[38,94,1],[46,86,.64],[82,99,.95],[84,91,.6]].map(([x,y,s]) => `<g transform="translate(${x} ${y}) scale(${s})">
          ${line('M0 0V6','#329467',1.4)}
          ${repeat(5,i=>`<g transform="rotate(${i*72})">${oval(0,-2.2,1.5,2.4,'#fff7ed')}</g>`)}
          ${dot(0,0,2,'#ffaa1e')}
        </g>`).join('')}
        <g class="garden-night">
          ${shape(arch,'#18225f','opacity=".64"')}
          ${shape('M68 23A11 11 0 1 0 79 39A12 12 0 0 1 68 23','#fff7ae')}
          ${glint(48,32,.7)}${glint(55,21,.45)}${glint(82,32,.38)}${glint(38,40,.4)}
          ${repeat(6,i=>dot(38+(i*17)%46,67+(i*23)%32,1.25,'#fff48b',
            'class="firefly" style="animation-delay:-'+i*.73+'s"'))}
        </g>
      </g>
      <g class="house-door-front">
        ${shape(arch,wood,'stroke="#90371e" stroke-width="1.2"')}
        ${line('M32 105V41Q32 15 59 14Q85 14 88 38','#ffe2a1',1.4,.74)}
        ${line('M34 34Q36 17 58 17M35 80Q33 97 35 102M83 24Q86 29 86 35M85 79Q82 88 86 96M59 61V103','#a35027',.8,.34)}
        ${shape('M36 46V40A24 21 0 0 1 84 40V46Z','#ffcc75')}
        ${shape('M36 45V39A24 21 0 0 1 84 39V45Z','#ab5024')}
        ${shape('M39 42V39A21 17.5 0 0 1 81 39V42Z',glass)}
        ${shape('M42 35L52 24L58 23L42 40ZM63 23L66 24L48 42H44Z','#fff','opacity=".68"')}
        ${line('M60 22V43M46 27L60 42L74 27','#a84a25',3.3)}
        ${line('M59.8 22V42M46 27L60 42L74 27','#ffa640',2.1)}
        ${panel(38)}${panel(61)}
        ${line('M39 51H62M41 54H56','#9b462c',1.1,.35)}
        ${rect(70,47,14,22,6,'#9f4524')}
        ${rect(71,47,12,20,6,brass)}
        ${shape('M75.3 65L76 62A1.8 1.8 0 1 1 78 62L78.7 65Z','#804128')}
        ${dot(78,54.5,7,'#963010','opacity=".46"')}${dot(77,53,6.8,gold)}${gloss('M72.8 52Q73 49 76 49',1.25)}
      </g>
      ${[38,87].map(y=>rect(26.1,y,5.5,11,1.8,brass)).join('')}
      ${rect(16,106,88,7.5,2.8,'#873a29')}${rect(16,105,88,5,2.3,wood)}
      ${gloss('M20 106H92',1,.42)}`;
  }

  function fan() {
    const casing = gradient('blue',['#64ccff','#269de9','#2966cb','#2250a9'],'d');
    const pole = gradient('pole',['#2c65b3','#c6f1ff','#54b3ed','#2d6fc9'],'h');
    const screen = gradient('cage',['#fffef9','#d4edff','#86b8df'],'d');
    const blade = gradient('blade',['#b8fff1','#45e3e1','#1296cd'],'d');
    const bladePath = 'M58 44C45 42 35 29 41 21Q51 10 66 13C77 15 71 32 61 45Z';
    return `${shadow(60,111,43)}
      ${oval(60,106,34,8,'#2a508f')}
      ${shape('M26 105Q29 94 60 94Q91 94 94 105Q91 111 60 111Q29 111 26 105',casing)}
      ${oval(60,101.2,31,6.3,screen)}
      ${rect(50,72,20,30,5,'#2461b4')}
      ${rect(51,73,18,27,5,pole)}
      ${rect(54,81,12,17,3.5,'#287fcd')}
      ${dot(60,91.4,3.7,'#284e88')}
      ${dot(60,91,2.9,'#fb795a','class="house-fan-button"')}
      ${gloss('M58.5 90Q59 89 60 89',1)}
      ${line('M58 96H62','#86dbff',.8)}
      ${dot(60,46,40.6,'#265096')}${dot(60,44,41,casing)}
      ${dot(60,44,37.6,'#3278b9')}${dot(60,44,35.6,gradient('fan-air',['#489ddc','#2764a0','#304980'],'r'))}
      ${gloss('M24 32Q31 11 54 6',1.4,.75)}
      <g class="house-rotor">
        ${repeat(4,i => `<g transform="rotate(${i*90+12} 60 44)">
          ${shape(bladePath,'#133469','transform="translate(0 1.25)"')}
          ${shape(bladePath,blade)}
          ${gloss('M43 24Q48 15 62 15',1.45,.54)}
          ${line('M65 32Q70 26 70 20','#087fbc',1.5,.4)}
        </g>`)}
      </g>
      <g stroke="#e0f4ff" stroke-width="1.05" fill="none" opacity=".66">
        ${repeat(16,i=>`<path transform="rotate(${22.5*i} 60 44)" d="M60 8V36"/>`)}
        ${repeat(3,i=>`<circle cx="60" cy="44" r="${15+7*i}"/>`)}
      </g>
      ${dot(60,44,35.2,'none',`stroke="${screen}" stroke-width="2.3"`)}
      ${dot(60,45,11,'#204889')}${dot(60,44,11,screen)}
      ${dot(60,44,8.1,'#e79721')}${dot(60,43.8,7.7,gold)}
      ${gloss('M55 43Q55 40 58 39',1.9)}
      <g class="house-breeze">
        ${line('M87 68Q116 73 114 59Q113 54 108 56M82 76Q95 81 107 77M33 65Q4 70 7 58Q8 55 12 56M42 75Q30 82 16 78','#fff',2.6,.97)}
      </g>`;
  }

  function piano() {
    const plum = gradient('plum',['#b585ff','#8758d7','#683aa3','#512b83'],'d');
    const velvet = gradient('velvet',['#8853c0','#603496','#532677'],'v');
    const edge = gradient('edge',['#deb6ff','#bd81f5','#8054c4'],'v');
    const key = gradient('key',['#cebdd6','#fff','#fffdf2']);
    const ebony = gradient('ebony',['#463353','#2e2040','#56416d','#291c3b']);
    const chord = (x,y,s,c,delay) => `<g transform="translate(${x} ${y}) scale(${s})">
      <g class="house-note" style="animation-delay:${delay}s">
        ${shape('M0 1V-13L9-10V-6L3-8V2Q2 6-4 6Q-9 5-6 1Q-4-1 0 1',c,'stroke="#fff7e9" stroke-width=".8"')}
      </g>
    </g>`;
    return `${shadow(60,109,56,7)}
      ${[14,94].map(x=>rect(x,98,12,13,3,'#523467')+rect(x+.4,102,11.2,4,1,brass)).join('')}
      ${rect(11,20,98,84,5,'#48235f')}${rect(11,18,98,82,5,plum)}
      ${rect(21,69,78,28,4,'#39185c')}${rect(22,70,76,26,3,velvet)}
      ${line('M25 73V93H95V73','#af71e0',1.4,.7)}
      ${rect(42,91,36,10,4,'#3b1b50')}
      ${repeat(3,i=>`<g transform="translate(${49+i*11} 94)">
        ${rect(-3,0,7,12,3,'#782d38')}${rect(-3,-1,7,11,3,brass)}
      </g>`)}
      ${[11,98].map(x=>rect(x,71,11,26,3,edge)+rect(x-1,93,13,5,1.4,plum)).join('')}
      ${rect(16,24,88,28,3,'#c889ea')}${rect(16,23,88,28,3,'#512579')}
      ${rect(17.8,25,84.4,24.5,2.7,plum)}
      ${line('M24 36H46M74 36H96','#ffd461',1.25)}
      ${dot(60,36,9,'#51247e')}${dot(60,35.2,9,gold)}
      ${shape('M61 37Q61 41 56 41C51 41 53 35 58.5 35.5V29L65 30.5V34L61 32.3Z','#8e3d78')}
      ${gloss('M56 29L57 28.5',1.1)}
      ${rect(7,15,106,7.3,3,'#522a7b')}${rect(6.5,12,107,8,3.8,edge)}
      ${gloss('M11 13.5H103',1.2,.74)}
      ${rect(8.5,48,103,27,4,'#572f7d')}
      ${rect(8,48,104,23,4,plum)}
      ${rect(12,49,96,21,2.6,'#37203c')}
      ${rect(13,49,94,2.5,1,'#ed6574')}
      ${repeat(14,i=>`<g transform="translate(${14.45+i*6.55} 51)">
        <g class="house-key" style="animation-delay:${[0,.19,.38,.57,.76,.95,1.14,1.33,1.14,.95,.76,.57,.38,.19][i]}s">
          ${rect(0,0,6.1,18.5,1.1,'#c3abc6')}${rect(0,0,6.1,16.3,1,key)}
        </g>
      </g>`)}
      ${[1,2,4,5,6,8,9,11,12,13].map(i => `<g transform="translate(${12.25+i*6.55} 50)">
        ${rect(0,0,4.15,11.5,.7,'#170f2d')}
        ${rect(0,.2,4.15,10,.65,ebony)}
        ${gloss('M1.2 8H3',.67,.51)}
      </g>`).join('')}
      ${line('M12 72H108','#ffd369',1.45)}
      ${glint(99,27,.68)}
      ${chord(35,39,1.24,'#ff516e',.01)}
      ${chord(83,36,1.1,'#00cfc5',.36)}
      ${chord(57,40,1.3,'#ffbc34',.69)}
    `;
  }

  const toys = {refrigerator, lamp, clock, door, fan, piano};
  if (!Object.prototype.hasOwnProperty.call(toys, name)) return '';
  const body = toys[name]();
  return `<svg class="house-toy" viewBox="0 0 120 120" aria-hidden="true" focusable="false" stroke-linecap="round" stroke-linejoin="round">
    <defs>${defs.join('')}</defs>${body}
  </svg>`;
}
