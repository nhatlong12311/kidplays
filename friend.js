// All joints are local to the parent limb, so the hand and its fingers follow
// both shoulder and elbow. The resting poses also work with motion turned off.
function tinyFriend(state) {
  const is = (...moods) => moods.includes(state);
  const mirror = fn => [-1, 1].map(s => `<g transform="scale(${s} 1)">${fn(s)}</g>`).join('');
  const edge = '#743f36', ink = '#422736', skin = 'url(#kid-skin)', denim = 'url(#kid-blue)';
  const star = (x,y,r,c='#ffce44') => `<path transform="translate(${x} ${y}) scale(${r/12})" d="M0-12L4-4L13-3L6 3L8 12L0 8L-8 12L-6 3L-13-3L-4-4Z" fill="${c}"/>`;
  const glint = (x,y,r,c) => `<path fill="${c}" transform="translate(${x} ${y}) scale(${r/12})" d="M0-12Q1-2 11 0Q1 1 0 12Q-1 1-11 0Q-1-1 0-12Z"/>`;
  const drop = (x,y,size) => `
    <g transform="translate(${x} ${y}) scale(${size})">
      <path fill="#64cfff" stroke="#4286c6" stroke-width="2" d="M0-9Q14 5 6 12C-3 19-16 10 0-9Z"/>
      <path stroke="white" stroke-width="3" d="M-4 5v3"/>
    </g>`;
  const heart = (x,y,r) => `<path transform="translate(${x} ${y}) scale(${r/15})" stroke="#ed4c69" stroke-width="2"
    fill="#ff7792" d="M0-5C-7-18-31-6 0 15C31-6 7-18 0-5Z"/>`;
  const gradient = (name,a,b) => `<linearGradient id="kid-${name}" x2=".3" y2="1">
    <stop stop-color="${a}"/><stop offset="1" stop-color="${b}"/>
  </linearGradient>`;
  const defs = `<defs>
    ${gradient('skin','#ffdeaf','#ffad74')}
    ${gradient('hair','#654040','#2e2033')}
    ${gradient('blue','#51c4f9','#277ada')}
    ${gradient('shirt','#ffe979','#ffa92e')}
    ${gradient('coat','#ff9364','#ed4653')}
    ${gradient('quilt','#78aaff','#7a61d6')}
    ${gradient('honey','#ffd092','#b96632')}
    ${gradient('eyes','#21172a','#97512e')}
    <radialGradient id="kid-face" cx=".48" cy=".4" r=".6">
      <stop stop-color="#ffe6bf"/><stop offset=".76" stop-color="#ffcf99"/><stop offset="1" stop-color="#f8a775"/>
    </radialGradient>
    <radialGradient id="kid-blush">
      <stop stop-color="#ff795f"/><stop offset="1" stop-color="#ff8157" stop-opacity="0"/>
    </radialGradient>
    <radialGradient id="kid-bubble" cx=".43" cy=".35" r=".65">
      <stop stop-color="white" stop-opacity=".35"/><stop offset=".68" stop-color="#9eefff" stop-opacity=".5"/>
      <stop offset=".91" stop-color="#82ceff"/><stop offset="1" stop-color="#ffc9f5"/>
    </radialGradient>
  </defs>`;

  function eye(side) {
    const smiling = is('hug','asleep','fed','clean','warm','jump');
    const tired = is('sleepy','sad','cold','thirsty','hungry');
    const brow = tired || is('dirty')
      ? 'M15 118Q28 134 49 125'
      : 'M19 122Q32 110 48 119';
    const eyes = is('asleep','drinking')
      ? `<path d="M20 150Q34 165 50 149l5 1" stroke="${ink}" stroke-width="5.5" fill="none"/>`
      : smiling || (is('wave') && side < 0)
        ? `<path d="M20 153Q34 130 50 153" stroke="${ink}" stroke-width="6.5" fill="none"/>`
        : `<g transform="translate(35 150)">
            <g class="kid-blink">
              <ellipse cy="2" rx="19" ry="20" fill="#fff7ed"/>
              <g transform="translate(${is('nose')?-5:-2} ${is('sad')?4:0})">
                <ellipse cy="1" rx="15.5" ry="18.8" fill="url(#kid-eyes)" stroke="#472536" stroke-width="2"/>
                <ellipse cy="-1" rx="11.8" ry="14" fill="#291c2b"/>
                <circle cx="${-5*side}" cy="-7.3" r="5.4" fill="white"/>
                <circle cx="${6*side}" cy="3" r="2.5" fill="white"/>
                <path d="M-6 15Q0 18 6 14" fill="none" stroke="#ea9b4b" stroke-width="2.1"/>
              </g>
              ${is('sleepy') ? '<path fill="#ffd09c" d="M-20-22Q0-19 20-22V-5Q0 5-20-4Z"/><path fill="none" stroke="#51313b" stroke-width="4" d="M-19-3Q-2 4 19-4"/>' :
                '<path fill="none" stroke="#402534" stroke-width="3.8" d="M-17-5C-13-20 12-25 18-6L21-9"/>'}
              ${is('sad') ? '<path d="M-14 13Q0 9 15 12Q4 25-14 13" fill="#b9f2ff" stroke="#6db9e8" stroke-width="1.5"/>' : ''}
            </g>
          </g>`;
    return `
      <path d="${brow}" stroke="#683831" stroke-width="5.4" fill="none"/>
      ${eyes}
      ${is('sad') ? `<g class="kid-tear kid-tear-${side>0?'a':'b'}">${drop(43,171,.71)}</g>` : ''}`;
  }

  function mouth() {
    if (is('asleep','drinking')) return '<ellipse cy="191" rx="5.8" ry="5" fill="#ae4845"/>';
    if (is('fed')) return `<g class="kid-chew">
      <path d="M-17 190Q-8 197 0 190Q8 197 17 190" stroke="#873f43" stroke-width="4" fill="none"/>
      ${mirror(()=>'<path d="M23 181Q33 187 27 194" stroke="#ee946c" stroke-width="3.4" fill="none"/>')}
    </g>`;
    if (is('sad','hungry','dirty')) return is('hungry')
      ? '<ellipse cy="192" rx="11" ry="8" fill="#72313f"/><ellipse cy="195" rx="7" ry="3.5" fill="#ff8880"/>'
      : '<path d="M-13 195Q-1 182 13 195" fill="none" stroke="#7d363a" stroke-width="4.6"/>';
    if (is('thirsty')) return `<path d="M-16 187Q-2 184 17 189Q18 200 1 198Q-15 199-16 187" fill="#6c263d"/>
      <path d="M-3 193L12 193C18 211-5 211-3 193" fill="#ff8180" stroke="#ab4857" stroke-width="2.5"/>
      <path d="M5 194V199" stroke="#ce555b" stroke-width="2.3"/>`;
    if (is('cold')) return `<rect x="-16" y="185" width="32" height="14" rx="7" fill="#fff" stroke="#733746" stroke-width="3.5"/>
      <path d="M-14 192H14M0 187V198M-8 187V198M8 187V198" stroke="#d4b9b6" stroke-width="1.6"/>`;
    if (is('sleepy')) return `<g class="kid-yawn"><ellipse cy="191" rx="13" ry="16" fill="#773142"/>
      <ellipse cy="201" rx="8.5" ry="5" fill="#fc8076"/></g>`;
    if (is('nose','hug')) return `<path d="M-15 189Q0 203 15 189" stroke="#8f4140" stroke-width="4.6" fill="none"/>`;
    return `<path d="M-22 184Q0 189 22 184C20 215-19 215-22 184Z" fill="#793044" stroke="#733040" stroke-width="3.6"/>
      <path d="M-12 200Q1 193 12 200Q0 210-12 200" fill="#ff8b88"/>
      <path d="M-16 186Q0 189 16 186L13 191Q0 194-13 191Z" fill="#fff9e8"/>`;
  }

  function head() {
    return `
    <g class="kid-head">
      <path d="M-85 167C-124 83-54 30 4 46C61 31 125 92 83 172" fill="url(#kid-hair)" stroke="#3d2833" stroke-width="4"/>
      ${mirror(()=>`<path d="M78 151C86 133 112 143 105 167Q100 183 78 183" stroke="${edge}" stroke-width="3.5" fill="${skin}"/>
        <path d="M87 166Q96 148 99 160Q98 174 87 173" fill="#eb8970"/>`)}
      <path d="M-84 146C-86 96-61 62 0 62C67 62 87 96 84 145C100 204 39 220 0 221C-42 221-99 201-84 146Z" fill="url(#kid-face)" stroke="${edge}" stroke-width="3.8"/>
      ${mirror(s=>`<ellipse cx="56" cy="174" rx="28" ry="19" fill="url(#kid-blush)" opacity=".73"/>
        <path d="M56 169h.6M65 168h.8M60 174h.5" stroke="#d87654" stroke-width="3.7"/>${eye(s)}`)}
      <ellipse cy="174" rx="9.5" ry="6.9" fill="${is('cold')?'#f47c6e':'#f3996c'}"/>
      <path d="M-4 171h3" stroke="#ffdcb3" stroke-width="3.5"/>
      ${mouth()}
      <path d="M-82 139L-68 119Q-41 123-15 94Q-15 104-36 117Q5 120 43 90Q59 127 85 132L87 89L-72 86Z" fill="#d27a4c" opacity=".28"/>
      <path d="M-88 149Q-96 130-92 106Q-98 110-103 109Q-90 64-43 55Q-58 48-61 39Q-44 46-27 43Q-15 28 6 27Q-1 33-1 42Q48 26 68 65Q100 71 97 116L91 110Q96 130 83 147L76 117Q48 108 44 81Q15 112-27 109Q-10 100-6 86Q-29 112-67 112Q-76 129-88 149Z"
        fill="url(#kid-hair)" stroke="#372334" stroke-width="4"/>
      <path d="M-78 93Q-60 59-24 62Q-58 73-78 93M-45 93Q-10 56 25 58Q-3 59-45 93M56 67Q26 40 6 50Q33 36 56 67M64 79Q80 74 85 99Q73 82 64 79" fill="#925d46" opacity=".67"/>
      <path d="M-70 82Q-58 70-43 67M-32 66l4-1M-16 68Q-8 63 1 62" stroke="#bc8053" stroke-width="3.6" fill="none"/>
      ${is('dirty') ? `<path fill="#945c3a" d="M-71 178Q-72 162-58 169Q-33 158-40 172Q-60 190-71 178M45 112Q49 93 61 106Q70 110 66 118Q57 126 45 112M38 189Q39 175 53 182Q68 180 59 191Q39 200 38 189"/>
        <path d="M-35 181l1 1M52 128v1M32 183h.4" stroke="#995b38" stroke-width="6"/>` : ''}
      ${is('thirsty') ? `<g class="kid-tear">${drop(-73,125,1.12)}</g>` : ''}
    </g>`;
  }
  function leg(side) {
    const jumping = is('jump');
    const lifted = is('stomp') && side>0;
    return `
    <g transform="translate(27 301)">
      <g class="kid-leg kid-leg-${side>0?'right':'left'}" style="--rest:${lifted?'translateY(-12px) rotate(-24deg)':jumping?'rotate(-15deg)':'rotate(-4deg)'}">
        <g transform="translate(0 34)">
          <g class="kid-shin" style="--rest:${lifted?'rotate(59deg)':jumping?'rotate(37deg)':'rotate(0deg)'}">
            <rect x="-15" y="-8" width="30" height="49" fill="${skin}" rx="12" stroke="${edge}" stroke-width="3.5"/>
            <path d="M-16 15V39H16V15Z" fill="#fffaf0" stroke="#71403c" stroke-width="3"/>
            <path d="M-14 21H14" stroke="#ff6a45" stroke-width="4"/>
            <g transform="translate(0 36)">
              <g class="kid-foot" style="--rest:${lifted?'rotate(-30deg)':jumping?'rotate(-10deg)':'rotate(4deg)'}">
                <path d="M-20 17L-17-6Q-11-12-1-5L9-8Q16-16 29 0Q45 0 46 18Z" fill="#ff6659" stroke="#673340" stroke-width="3.4"/>
                <path d="M21 16Q24 0 32 1Q45 0 46 16" fill="#ffe4c0" stroke="#673340" stroke-width="2.7"/>
                <path d="M-20 14Q6 19 45 14Q51 15 47 24Q40 30-16 26Q-23 25-20 14" fill="#fffcef" stroke="#673340" stroke-width="3.5"/>
                <path d="M16-5l-7 4M22 1l-7 5" stroke="#fffaf8" stroke-width="4.5"/>
                <circle cx="-7" cy="5" r="5.3" fill="#ffcc38"/>
              </g>
            </g>
          </g>
        </g>
        <path d="M-27-3L-25 31L25 33L22-9Z" fill="#2986db" stroke="#254978" stroke-width="3.4"/>
        <rect x="-26" y="23" width="53" height="15" rx="5" fill="#65cfff" stroke="#254978" stroke-width="3.4"/>
        <path d="M-16 29H11" stroke="#b2eeff" stroke-width="3"/>
        ${is('dirty') && side>0?'<path d="M2 19q3-12 11-6q10 0 8 20q-8 11-19-1Z" fill="#965336"/>':''}
      </g>
    </g>`;
  }

  function clothes() {
    return `<path d="M-14 206L-22 225V240H22V225L14 206" fill="${skin}" stroke="${edge}" stroke-width="3.2"/>
      <path d="M-18 216Q0 242 18 216Q56 215 52 256L49 310Q0 334-49 310L-52 253Q-57 220-18 216" fill="url(#kid-shirt)" stroke="#884a2d" stroke-width="3.6"/>
      ${is('warm') ? `
        <path d="M-54 225Q-40 210 0 220Q40 210 54 225L54 307Q53 325 0 324Q-53 325-54 307Z" fill="url(#kid-coat)" stroke="#7b3546" stroke-width="3.8"/>
        <path d="M-51 267Q0 278 52 267M-51 294Q0 308 52 294" stroke="#dc4551" stroke-width="3" fill="none"/>
        <path d="M0 230V320" stroke="#ffe7a1" stroke-width="5"/>
        <path d="M-41 227L-52 290L-28 295L-13 230" fill="#229986" stroke="#254b68" stroke-width="3.4"/>
        <path d="M-44 255L-26 261M-47 270L-30 275" stroke="#6aebca" stroke-width="8"/>
        <path d="M-53 213Q-70 236-45 244Q0 258 45 244Q69 233 54 213Z" fill="#30beb0" stroke="#254b68" stroke-width="3.4"/>
        <path d="M-44 228Q0 244 45 229" fill="none" stroke="#92f2e1" stroke-width="5"/>` : `
        <path fill="${denim}" stroke="#254978" stroke-width="3.6" d="M-41 222L-24 216L-20 246H20L24 216L41 222L36 258Q39 269 51 269L53 306Q52 319 0 319Q-52 319-53 306L-51 269Q-39 269-36 258Z"/>
        ${mirror(()=>'<circle cx="29" cy="251" r="6" fill="#ffcf3b" stroke="#254978" stroke-width="2.9"/><circle cx="27" cy="249" r="2" fill="#fff5cc"/>')}
        <path d="M-23 268H23V288Q0 313-23 288Z" fill="#2787d8" stroke="#17588d" stroke-width="2.4"/>
        <path d="M-18 273H18V286Q0 305-18 286Z" stroke="#aaebff" stroke-dasharray="3 4" stroke-width="1.8" fill="none"/>
        ${star(0,282,10)}
        ${is('dirty')?'<path fill="#855233" d="M-44 294Q-50 275-28 279Q-19 270-8 288L-2 304Q-14 314-18 304Q-40 314-44 294M5 267Q-4 255 8 253Q21 254 18 265Z"/><circle cx="33" cy="281" r="5" fill="#a7673e"/>':''}
      `}`;
  }

  function hand(which) {
    // Hand coordinates start at the wrist and follow the direction of the palm.
    const hands = {
      open:'M-12 0Q-21 15-21 28Q-19 35-14 31L-9 22L-12 39Q-9 46-4 41L0 25L-1 45Q3 51 7 45L9 24L12 40Q18 47 20 39L18 17L24 23Q36 27 30 17L21 6Q17 0 10-2Z',
      side:'M-9-2Q-11 10-8 32Q-7 41-1 39Q7 39 8 27L10 17Q18 24 18 14Q16 5 8-2Z',
      point:'M-11-3Q-17 7-16 21Q-16 30-9 28L-8 45Q-3 52 1 45L4 23L9 25Q14 26 16 19Q24 17 19 7Q15-4 9-4Z',
      bunny:'M-11-3Q-20 2-14 18L-18 45Q-15 53-8 47L1 23L9 45Q13 55 20 46L15 16Q25 8 9-3Z',
      hold:'M-10-1Q-17 6-16 18Q-15 25-10 26Q-6 34 0 29Q8 32 12 24Q18 24 17 18Q24 9 12-3Z',
      loose:'M-11-2Q-21 10-14 23Q-11 29-7 26Q-2 34 4 29Q12 28 13 19Q24 22 22 10Q20 3 11-3Z'
    };
    return `<path d="${hands[which]}" fill="${skin}" stroke="${edge}" stroke-width="3.4"/>
      <path d="M-12-6Q0-11 11-6L11 2Q0 7-11 3" fill="#ffbf89"/>
      <path d="${which==='point'?'M4 23Q1 9 12 13L17 15':which==='bunny'?'M-14 10Q-1 16 6 9Q11 2 1 2':which==='open'?'M8 14Q2 9-5 13':'M-6 24L-6 18M4 26L4 21'}" stroke="#d87959" stroke-width="2.5" fill="none"/>`;
  }

  // Angles of upper arm, forearm and palm in the front view, then lengths.
  function pose(s) {
    if (is('clap')) return [-25,117,164,46,52,'side','clap'];
    if (is('up')) return [-134,-169,-167,69,72,'open','up'];
    if (is('jump')) return [-111,-151,-160,52,57,'bunny','jump'];
    if (is('nose') && s>0) return [-42,142,140,48,69,'point','nose'];
    if (is('wave') && s>0) return [-108,-157,-166,49,52,'open','wave'];
    if (is('sleepy') && s<0) return [-35,141,139,46,60,'hold','yawn'];
    if (is('thirsty') && s>0) return [-42,134,135,47,58,'point','thirst'];
    if (is('hungry') && s<0) return [-14,90,91,47,36,'hold','rub'];
    if (is('fed')) return s>0 ? [-20,81,89,48,45,'hold','rub'] : [-31,114,90,47,50,'hold'];
    if (is('drinking')) return [-28,113,88,47,37,'hold'];
    if (is('asleep')) return [-62,146,151,52,36,'hold'];
    if (is('cold')) return [4,128,108,43,63,'hold'];
    if (is('warm')) return [-9,53,75,51,38,'hold'];
    if (is('hug')) return [-27,76,79,55,32,'hold','cuddle'];
    if (is('dirty')) return [-35,-110,-138,49,42,'loose','oops'];
    if (is('clean')) return [-84,-117,-115,48,47,'open','clean'];
    if (is('stomp')) return s>0 ? [-37,50,54,47,41,'loose','pump'] : [-42,-57,-55,47,41,'loose','pump'];
    return [-18,-7,6,48,42,'loose','relax'];
  }

  function arm(s, front) {
    const [u,v,w,a,b,style,motion='rest'] = pose(s);
    const coat = is('warm');
    const joint = (name,angle,inside) => `<g class="kid-${name}" style="--rest:rotate(${angle}deg)">${inside}</g>`;
    const limb = (len,width,outer,color) => `<path d="M0 0V${len}" stroke="${outer}" stroke-width="${width+7}"/>
      <path d="M0 0V${len}" stroke="${color}" stroke-width="${width}"/>`;
    const upperArm = `${limb(a,coat?36:27,coat?'#723543':edge,coat?'#f85b4e':'#ffbc88')}
      <path d="M-21 7Q-18-17 0-18Q19-16 22 6V31Q0 39-21 31Z" stroke="${coat?'#713048':'#a75930'}" fill="${coat?'url(#kid-coat)':'url(#kid-shirt)'}" stroke-width="3.4"/>
      <path d="M-18 22Q0 30 19 22" stroke="${coat?'#dc3d47':'#ffed97'}" fill="none" stroke-width="5"/>`;
    const lowerArm = `<g transform="translate(0 ${a})">${joint('lower',v-u,`
      ${limb(b,coat?36:26,coat?'#723543':edge,coat?'#f8604a':'#ffbc88')}
      <path d="M0 0V${b}" stroke="${coat?'#ff835c':'#ffd4a0'}" stroke-width="14" opacity=".51"/>
      <g transform="translate(0 ${b})">${joint('palm',w-v,hand(style))}</g>`)}
    </g>`;
    return `<g transform="translate(${is('up')?51:44} ${is('up')?228:234})" class="kid-arm-${motion}">
      ${joint('upper',u,front ? (is('up','jump') ? upperArm : '')+lowerArm : upperArm)}
    </g>`;
  }

  function accessory() {
    if (is('drinking')) return `
      <path d="M0 191L14 196V271" fill="none" stroke="#a5404e" stroke-width="9"/>
      <path d="M0 191L14 196V271" fill="none" stroke="#ff695e" stroke-width="5"/>
      <path fill="#e7f8ff" stroke="#2e508a" stroke-width="4" d="M-35 223H35L26 299Q0 306-26 299Z"/>
      <path d="M-29 245Q-12 240 4 245T30 244L23 294Q0 301-23 294Z" fill="#4bc3ff"/>
      <path d="M14 226V281" stroke="#ba7fbb" stroke-width="6" opacity=".63"/>
      <path d="M-21 231L-18 259" stroke="white" stroke-width="6"/>
      ${drop(0,270,1)}`;
    if (is('asleep')) return `
      <path d="M-145 249Q-140 212-112 211Q0 238 112 211Q140 212 145 249L158 376Q158 406 120 406H-120Q-158 406-158 376Z" fill="url(#kid-quilt)" stroke="#394789" stroke-width="4.6"/>
      <path fill="#e7dcff" stroke="#394789" stroke-width="4" d="M-144 251Q-10 280 144 251Q152 200 118 211Q0 241-118 211Q-152 200-144 251"/>
      ${mirror(()=>star(64,297,15)+star(104,372,18)+star(26,380,9)+glint(112,313,10,'white')+glint(64,350,7,'white'))}
      <path d="M9 282C-46 287-33 366 26 336Q-16 331 9 282" fill="#fff3a7"/>`;
    if (is('hug')) return `
      <g class="kid-bear" stroke="#794331" stroke-width="3.8" fill="url(#kid-honey)">
        <ellipse cy="311" rx="49" ry="52"/>
        <ellipse cy="323" rx="32" ry="30" fill="#ffe5b0"/>
        ${mirror(()=>`<circle cx="41" cy="220" r="18"/><circle cx="41" cy="220" r="10" fill="#a15b36"/>
          <circle cx="43" cy="341" r="21"/><circle cx="43" cy="341" r="13" fill="#ffdda6" stroke="none"/>`)}
        <ellipse cy="250" rx="54" ry="44"/>
        <ellipse cy="264" rx="24" ry="17" fill="#ffe8bd" stroke="none"/>
        ${mirror(()=>'<circle cx="24" cy="244" r="6" stroke="none" fill="#392237"/><circle cx="22" cy="242" r="2" stroke="none" fill="white"/>')}
        <ellipse cy="258" rx="9" ry="6" fill="#392237" stroke="none"/>
        <path d="M-10 267Q-7 274 0 267Q7 274 10 267" stroke-width="3" fill="none"/>
        ${heart(0,319,13)}
      </g>`;
    return '';
  }

  function extras() {
    if (is('sad','drinking')) return '';
    if (is('sleepy','asleep')) return `<g class="kid-float" fill="none" stroke="#635bca" stroke-width="6" transform="translate(0 0)">
      <path d="M109 109h16l-17 18h18M127 69h24l-23 26h23M155 30h33l-31 30h32"/></g>`;
    return mirror(s=>{
      if (is('cold')) return `<g transform="translate(139 ${s>0?247:181})">
        <g class="kid-flurry" stroke="#69bcf4" stroke-width="4" fill="none">
          ${Array.from({length:6},(_,i)=>`<path transform="rotate(${i*60})" d="M0 0V23M-6 15L0 9L6 15"/>`).join('')}
        </g></g>`;
      if (is('warm','fed','hug')) return `<g class="kid-float">${heart(130,s>0?131:188,17)}${heart(147,s>0?89:138,9)}</g>`;
      if (is('clean')) return `<g class="kid-float">
        ${[115,158,139,176].map((x,i)=>`
          <g transform="translate(${x} ${[77,152,318,301][i]+s*19}) scale(${[.65,1,.92,.4][i]})">
            <circle r="25" fill="url(#kid-bubble)" stroke="#66bce6" stroke-width="2.6"/>
            <path d="M-15-8Q-11-16-4-17" stroke="white" stroke-width="5.6" fill="none"/>
          </g>`).join('')}
        ${glint(155,93,14,'#ffc239')}${glint(117,283,17,'#ffc239')}</g>`;
      if (is('wave') && s>0) return `<g class="kid-air" fill="none" stroke="#ffad25" stroke-width="6"><path d="M151 78Q175 84 182 101M157 61Q183 66 197 90"/></g>`;
      if (is('up')) return `<g class="kid-air" stroke="#ffae1a" stroke-width="8" fill="none"><path d="M171 177V104M154 123L171 104L188 123"/></g>`;
      if (is('hungry')) return `<path class="kid-rumble" stroke="#ec8240" stroke-width="5" fill="none" d="M96 284l13-9 4 15 16-13"/>`;
      if (is('clap')) return `<path class="kid-hit" d="M29 223L41 212M34 238L51 236M32 252L46 258" stroke="#ffb41c" stroke-width="6"/>`;
      if (is('stomp','jump')) return `<path class="kid-dust kid-dust-${s>0?'right':'left'}" d="M83 393L103 372M96 402L127 398M78 381L84 364" stroke="#ffb228" stroke-width="6" fill="none"/>`;
      return '';
    });
  }

  const under = is('asleep') ? `
    <rect x="-142" y="31" width="284" height="226" rx="56" fill="#eee7ff" stroke="#9e8cd6" stroke-width="5"/>
    <rect x="-127" y="45" width="254" height="198" rx="41" fill="#fffdff" stroke="#d6cff2" stroke-width="3" stroke-dasharray="7 7"/>` : '';
  return `<svg xmlns="http://www.w3.org/2000/svg" class="tiny-friend kid-${state}" viewBox="0 0 450 430" width="100%" height="100%" aria-hidden="true"
    stroke-linecap="round" stroke-linejoin="round">
    ${defs}
    <g transform="translate(225 ${is('jump')?25:0}) scale(${is('jump') ? .938 : 1})">
      <ellipse class="kid-shadow" cy="399" rx="${is('asleep')?159:102}" ry="14" fill="#427782" opacity=".18"/>
      ${under}
      <g class="kid-whole">
        ${is('asleep')?'':mirror(leg)}
        <g class="kid-chest">
          ${mirror(s=>arm(s,false))}
          ${clothes()}
          ${head()}
          ${accessory()}
          ${mirror(s=>arm(s,true))}
        </g>
      </g>
      ${extras()}
    </g>
  </svg>`;
}
