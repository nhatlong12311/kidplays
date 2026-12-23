// Articulated cut-paper animals. Each joint is specified in the local 300-unit
// picture space, so the feet can stay on the ground when the head turns.
// Parts are separated once at load time. Each frame draws rigid, hinged pieces.
const animalArt = (() => {
  const {PI, sin, abs, max, min} = Math;
  const rad = PI / 180, turn = 2 * PI;
  const limit = x => min(1,max(0,x));
  const arc = x => 4*limit(x)*(1-limit(x));
  const swell = x => sin(PI*limit(x))**2;
  const cycle = (t, period, width) => swell((t % period) / width);
  const eye = (x,y,r,fur) => ({eye:true,x,y,r,fur});
  const joint = (key,x,y,cap,path,...children) => ({key,x,y,cap,path,children});
  const behind = limb => ({...limb,under:true});
  // Leave the adjoining limb intact where the two edges touch.
  const closeFit = limb => ({...limb,closeFit:true});
  const skeletons = {
    cow:[
      behind(joint('tail',34,117,6,'M37 123Q0 141 0 84V24H92V89L52 96L25 101L31 110Z')),
      joint('neck',217,103,32,'M166 51L195 94L230 123L274 128L300 103V0H163Z',
        joint('ear',214,65,7,'M161 77L211 78L219 63L205 41H162Z'),
        joint('farEar',274,52,5,'M268 42L276 62L300 62V13H269Z'),
        joint('jaw',262,93,6,'M248 83Q268 100 299 93V116H246Z'),
        eye(244,63,5,'#aa7e56'))
    ],
    pig:[
      joint('tail',247,107,6,'M238 87L251 116L296 118V65H233Z'),
      joint('neck',90,109,40,'M112 13L111 72L119 101L98 128L62 152L2 150V14H116Z',
        joint('ear',69,58,6,'M50 59L76 61L99 56L87 9H50Z'),
        joint('jaw',40,100,5,'M15 91L56 99L64 119L19 120Z'),
        eye(85,81,6,'#dc9379')),
      joint('farEar',123,87,12,'M116 77L121 107L140 116L189 82V32H119Z')
    ],
    sheep:[
      joint('tail',53,134,10,'M28 110L48 121L54 139L44 160L7 161V111Z'),
      joint('neck',203,90,32,'M105 74L110 106L151 106L161 86L180 96L218 103L262 90L299 82V0H110Z',
        joint('ear',158,77,8,'M164 67L150 52L98 87V117L150 106L165 85Z'),
        joint('farEar',241,43,8,'M226 26L243 59L300 74V1L234 17Z'),
        eye(180,71,8,'#bf946f'),eye(226,50,7,'#ac7852'))
    ],
    rooster:[
      joint('tail',166,151,32,'M151 100L164 151L165 215L236 231L300 230V25H154Z'),
      joint('neck',107,103,32,'M35 102Q105 129 152 113L155 7V0H38Z',
        joint('jaw',89,48,5,'M52 44L94 43L101 57L77 91L48 80Z'),
        eye(100,42,4,'#ca5027')),
      joint('wing',106,149,28,'M91 122L117 126L149 163L148 194L118 182L91 163L85 144Z')
    ],
    chick:[
      joint('wing',82,128,10,'M14 91L88 100L91 153L24 159Z'),
      joint('farWing',208,123,10,'M196 95L199 151L253 162L263 89Z'),
      joint('neck',137,90,27,'M43 86L100 96L138 114L179 104L211 74V0H42Z',
        joint('jaw',159,54,5,'M146 57L174 50L178 65L152 71Z'),
        eye(124,62,10,'#dda84d'),eye(162,33,6,'#e1b45b'))
    ],
    horse:[
      behind(joint('tail',89,106,8,'M93 104L82 120L61 159L33 201L0 198V93L51 75Z')),
      joint('neck',206,99,17,'M146 100L182 109L212 87L235 101L300 111V0H145Z',
        joint('ear',230,33,5,'M220 26L232 41L244 30V0H220Z'),
        joint('jaw',267,87,5,'M253 82L287 96L286 110L247 90Z'),
        eye(253,59,5,'#a96331')),
      behind(joint('backFar',131,152,19,'M114 152L90 204L146 294L186 282L143 212L166 158Z',
        joint('hockFar',110,210,8,'M96 210L129 206L187 285L142 295Z'))),
      joint('backNear',102,147,18,'M80 143L42 180L10 292L52 292L82 211L123 167L120 144Z',
        joint('hock',65,200,10,'M45 191L79 206L48 292H3Z')),
      behind(joint('frontFar',205,168,11,'M188 166L208 210L144 242L158 257L193 246L225 216L223 177Z',
        joint('ankleFar',215,212,7,'M200 208L144 225L152 259L199 249L233 211Z'))),
      joint('frontNear',201,166,20,'M183 151L182 172L234 199L248 281L297 275L250 177L212 148Z',
        joint('ankle',243,190,13,'M228 194L261 178L298 275L250 280Z'))
    ],
    goat:[
      joint('tail',69,128,10,'M25 70L24 141L63 142L82 123L69 71Z'),
      joint('neck',193,99,22,'M85 91L162 97L192 119L279 125V0H85Z',
        joint('ear',162,82,7,'M89 56L163 59L169 84L117 98L89 78Z'),
        joint('jaw',223,87,7,'M210 77L260 91L251 130H222Z'),
        eye(192,74,7,'#cb9160')),
      joint('backNear',90,185,20,'M32 168L0 198V269L27 255L60 211L117 189L100 163Z'),
      joint('backFar',100,199,16,'M55 208L16 291L76 294L130 197L112 179Z'),
      joint('frontFar',224,167,11,'M224 143L225 181L276 228L299 204L260 136Z'),
      joint('frontNear',207,175,14,'M187 161L200 185L223 252L259 247L231 165L211 154Z')
    ],
    // The seated rabbit on the second sheet. Its forepaw turns about
    // the shoulder, then the wrist swings independently during the wave.
    rabbit:[
      joint('neck',186,129,26,'M110 0H270V146L217 139Q182 147 150 125L96 92V0Z',
        joint('ear',166,83,11,'M145 96L92 88V6H139L151 37Q171 49 177 82Z'),
        closeFit(joint('farEar',178,69,9,'M151 38V3H206V69L173 75Z')),
        eye(195,98,7,'#ca986a')),
      closeFit(behind(joint('paw',193,205,11,'M186 206L180 222Q180 252 190 258Q198 263 200 274Q217 274 217 266L225 222L208 202Z',
        joint('wrist',191,249,9,'M175 245L189 275H222V248L198 239Z'))))
    ],
    kitten:[
      joint('neck',143,105,23,'M74 62L106 117L140 127L185 110L211 39V0H71Z',
        joint('ear',104,68,10,'M69 26L122 37L108 80L66 77Z'),
        joint('farEar',149,37,7,'M133 29L155 40L156 0H139Z'),
        eye(144,63,7,'#c3966c'),eye(170,49,4,'#bc9468')),
      joint('paw',191,155,12,'M194 177L221 162L264 102L214 79L197 119L178 146Z',
        joint('wrist',216,131,9,'M199 119L228 142L260 96L207 77Z')),
      joint('tail',75,253,15,'M46 245L79 248L151 263L169 291L19 295Z')
    ],
    fish:[
      joint('tail',86,155,27,'M0 90L63 105L80 140L80 182L0 216Z'),
      joint('fin',158,161,28,'M119 131L158 125L187 169L182 184L128 191L117 160Z'),
      joint('lower',177,202,9,'M141 194L199 191L183 237L143 237Z'),eye(226,123,10,'#ec8b39')
    ],
    dolphin:[
      joint('tail',57,208,9,'M15 175L66 211L130 228L108 285H0Z'),
      joint('fin',173,118,9,'M185 100L148 123L118 165L157 161L196 114Z'),
      behind(joint('farFin',202,125,8,'M185 121L219 111L223 177H185Z')),
      eye(214,66,5,'#5f8faa')
    ],
    turtle:[
      behind(joint('farFin',240,169,10,'M219 170L238 192L300 221V167L265 157Z')),
      behind(joint('flipper',69,156,12,'M44 121L70 152L80 166L27 237L2 219L6 169Z')),
      joint('fin',142,161,16,'M117 153L130 199L168 248L219 259L202 218L150 149L127 140Z'),
      joint('neck',92,126,14,'M0 52H105L98 102L100 131L73 149L0 135Z',eye(55,88,10,'#7b8b42'))
    ],
    crab:[
      joint('claw',61,150,12,'M5 41L111 33L110 123L69 161L25 146Z',
        joint('pinch',59,102,9,'M54 101L73 119L116 72L96 55Z')),
      joint('other',236,144,13,'M181 17L294 19L300 123L241 154L220 135L209 119Z',
        joint('pinch',235,97,9,'M237 91L217 110L178 65L198 46Z')),
      joint('leg',74,192,8,'M70 178L83 198L30 267L3 236Z'),
      joint('backLeg',213,190,8,'M194 182L223 205L257 269L279 227L229 181Z'),
      eye(125,109,9,'#f8d9a1'), eye(173,108,9,'#f6deb8')
    ],
    jellyfish:[
      joint('ribbon',88,101,11,'M0 89L110 94L88 145L20 241L0 235Z'),
      joint('stream',140,101,16,'M119 97L156 93L152 144L80 260L17 287L32 210Z'),
      joint('curl',191,106,12,'M165 96L204 97L261 219L150 282L184 206L167 150Z')
    ],
    octopus:[
      joint('left',109,156,13,'M0 91L52 93L83 137L124 137L133 158L92 177L0 169Z'),
      joint('right',211,141,11,'M202 100L203 141L219 157L252 125L289 50L209 53Z'),
      joint('curl',116,201,12,'M71 216L135 185L151 211L128 237L128 298L46 281Z'),
      joint('ribbon',161,200,14,'M142 198L174 199L185 216L217 219L214 284L147 285Z'),
      joint('stream',208,199,12,'M179 173L221 178L285 187L285 280H227L206 213L179 208Z'),
      eye(144,98,10,'#bc80b8'),eye(187,78,8,'#b37ebd')
    ],
    starfish:[
      joint('tip',155,93,21,'M99 98L138 106L191 84L188 4H112Z'),
      joint('left',89,130,20,'M0 72L94 102L79 162L6 141Z'),
      joint('right',214,138,19,'M199 101L212 162L300 140V79Z'),
      eye(120,124,7,'#e16e3c'),eye(168,136,8,'#f19c4c')
    ],
    dinosaur:[
      joint('tail',74,149,25,'M0 50L112 68L86 112L64 127L82 187L0 195Z'),
      joint('neck',193,77,19,'M154 0L158 61L187 88L215 96L300 96V0Z',
        joint('jaw',217,55,7,'M184 40L206 48L222 47L267 69L288 73L287 106L194 92Z'),
        eye(212,22,7,'#849244')),
      joint('arm',167,130,15,'M156 115L180 129L199 143L194 168L168 147L156 141Z')
    ],
    'baby-dinosaur':[
      joint('neck',156,117,25,'M97 106L126 148L185 149L244 113L249 35L163 36L111 59Z',
        eye(164,74,10,'#9766a5'))
    ],
    'long-neck':[
      joint('neck',76,139,16,'M0 0H107V117L93 142L62 150L0 111Z',
        joint('head',67,47,10,'M0 0H88L76 53H4Z',eye(50,18,4,'#4c7988'))),
      joint('tail',206,223,12,'M199 235L230 203L298 242L300 272L225 262Z')
    ],
    stegosaurus:[
      joint('neck',62,146,13,'M0 112L55 117L70 142L68 171L0 169Z',eye(36,133,5,'#aaa85c')),
      joint('tail',208,151,16,'M210 121L230 130L300 109V185L200 171Z')
    ],
    triceratops:[
      joint('neck',111,116,39,'M0 6L158 7L178 82L138 146L96 169L12 190H0Z',eye(63,121,7,'#cf783e')),
      joint('tail',260,165,9,'M248 177L251 129L300 141V208Z')
    ],
    pterodactyl:[
      joint('wing',134,152,19,'M0 0H139L134 86L160 146L100 178L63 156L0 73Z'),
      joint('farWing',174,180,16,'M128 200L171 182L194 152L300 150V279L209 253Z'),
      joint('neck',189,132,9,'M142 46L191 140L300 158V46Z',eye(216,108,5,'#e78e37'))
    ]
  };

  // All rotations are in degrees about the corresponding joint. Staggered
  // phases let animals look around and flick their ears independently.
  function pose(a,t) {
    const phase=t+a.phase, age=t-a.tapped;
    const attentive=arc(age/1.65), focus=swell(age/1.65), feeding=swell((age-.3)/1.85);
    const call=a.speaking?.()||0;
    const look=cycle(phase,5.7,1.36), twitch=cycle(phase,3.67,.36)-.5*cycle(phase+.21,3.67,.31);
    const slow=sin(phase*1.86), swish=sin(phase*3.5), ripple=sin(phase*4.7);
    const nod=sin(age*9)*attentive, wave=sin(age*13)*attentive, lift=cycle(phase,6.6,.92);
    const bite=a.eat?feeding:0;
    const p={x:0,y:0,roll:0,neck:2*slow+6*look,blink:cycle(phase,4.23,.21),
      ear:-14*twitch+3*swish, farEar:16*cycle(phase+.34,4.55,.38)-6*call,
      jaw:6*call,tail:4*slow+10*lift};
    switch(a.name){
      case 'cow':
        p.neck+=-11*attentive-6*call+29*bite+3*nod;
        p.ear+=12*call; p.jaw+=7*bite*abs(sin(age*8));
        p.tail=7*swish+13*lift+8*wave;break;
      case 'pig':
        p.neck=-4*slow-8*look+(14+5*sin(age*11))*attentive+7*call;
        p.ear+=12*wave;p.tail=10*ripple+26*wave;p.jaw=-7*call;break;
      case 'sheep':
        p.neck=-3*slow+9*look-14*attentive+5*call;
        p.ear-=12*call;p.farEar+=13*call;p.tail=6*swish+20*wave;
        break;
      case 'rooster':
        p.tail=3*slow-9*attentive+3*wave;
        p.neck=3*slow-14*look+14*attentive+10*call;
        p.jaw=-19*call;p.wing=-5*look-10*abs(wave);break;
      case 'chick':
        p.neck=5*slow+22*look-9*attentive+6*call;p.jaw=14*call;
        p.wing=4*swish+29*wave;p.farWing=-p.wing;
        p.y=-18*arc((age-.14)/.45)-11*arc((age-.64)/.38);break;
      case 'horse': {
        const stride=wave*.85+nod*.25;
        p.tail=7*swish+10*wave;p.neck+=4*wave-10*call;
        p.frontNear=-19*stride;p.ankle=22*max(0,stride);p.frontFar=19*stride;
        p.ankleFar=20*max(0,-stride);p.backNear=18*stride;p.backFar=-17*stride;
        p.hock=-18*max(0,stride);p.hockFar=-17*max(0,-stride);
        p.y=-8*abs(stride);p.x=11*nod;break;
      }
      case 'goat': {
        const leap=arc((age-.14)/.67)+.65*arc((age-.90)/.49);
        p.y=-45*leap+2.4*slow;p.x=17*nod;
        p.neck+=3*nod-8*call;p.tail=-10*swish-17*wave;
        p.frontNear=-21*leap;p.frontFar=14*leap;
        p.backNear=12*leap;p.backFar=-7*leap;break;
      }
      case 'kitten':
        p.neck=4*slow+10*look-14*attentive-6*call;
        p.paw=5*slow-15*look+25*nod-9*call;p.wrist=12*swish+22*nod;
        p.tail=3*swish-9*attentive;break;
      case 'fish':
        p.tail=8*ripple+13*wave;p.fin=8*swish-17*nod;p.lower=10*slow+12*wave;
        p.x=26*sin(phase*.94)+50*focus;p.y=11*swish-24*nod;
        p.roll=4*slow+9*nod;p.blink=0;break;
      case 'dolphin':
        p.tail=-12*swish-24*nod;p.fin=9*slow+19*nod;p.farFin=-p.fin;
        p.x=19*sin(phase*.93)+31*focus;p.y=9*slow+56*attentive+19*nod;
        p.roll=4*slow+20*nod;break;
      case 'turtle':
        p.fin=11*slow+19*nod;p.flipper=-16*sin(phase*1.86+.52)-24*nod;
        p.farFin=9*slow-16*nod;p.neck=3*slow+8*attentive;
        p.x=16*sin(phase*.73)-31*focus;p.y=10*slow-11*nod;p.roll=3*slow-4*nod;break;
      case 'crab':
        p.claw=5*slow-17*nod;p.other=-4*slow+14*nod;
        p.pinch=7*swish+16*wave;p.leg=19*wave;p.backLeg=-16*wave;
        p.x=13*slow+64*sin(age*5)*attentive;p.y=-4*abs(wave);p.blink=0;break;
      case 'jellyfish': case 'octopus': case 'starfish': {
        const strength=a.name==='starfish'?0.42:1;
        p.left=4*slow+7*nod;p.right=-5*slow-9*nod;p.tip=4*swish+10*nod;
        p.stream=4*swish+6*nod;p.ribbon=-5*slow-8*nod;p.curl=6*slow+9*nod;
        p.x=strength*(13*sin(phase)+18*nod);p.y=strength*(12*slow-35*focus);
        p.roll=3*slow+8*nod;break;
      }
      case 'dinosaur':
        p.neck=2*slow-12*attentive+4*nod+25*bite;
        p.arm=3*swish+6*nod;p.jaw=-5*look-7*abs(nod)-6*abs(sin(age*10))*bite;
        p.tail=6*slow+11*nod;break;
      case 'long-neck':
        p.neck=4*slow-9*look-18*attentive;p.head=-6*slow-9*nod;
        p.tail=-8*slow+13*nod;break;
      case 'baby-dinosaur':p.neck=-5*slow+13*nod;break;
      case 'stegosaurus': case 'triceratops':
        p.neck=-2*slow-6*look-9*attentive+3*nod;p.tail=7*swish+13*nod;break;
      case 'pterodactyl':
        p.x=24*sin(phase*.8)+41*focus;p.y=8*slow-25*attentive+8*nod;
        p.roll=3*slow-7*nod;p.wing=9*swish+17*nod;p.farWing=-p.wing*.8;break;
    }
    return p;
  }

  function surface(size) {
    const c=document.createElement('canvas');
    c.width=c.height=size;
    return c;
  }

  // A cut near two touching legs can catch a sliver of the neighbouring
  // leg. Keep the connected paint and crop transparent borders before the
  // animation starts, so small ears and eyelids don't cost a full frame.
  let queue, visited;
  function isolate(layer) {
    const width=layer.width, ctx=layer.getContext('2d');
    const img=ctx.getImageData(0,0,width,width), rgba=img.data;
    let group=0, keep=0, biggest=0, left=width, top=width, right=0, bottom=0;
    queue ??= new Int32Array(402*402);
    visited ??= new Uint32Array(queue.length);
    visited.fill(0);
    const offsets=[-1,1,-width,width];
    for(let seed=0;seed<width*width;seed++){
      if(visited[seed] || rgba[seed*4+3]<22)continue;
      queue[0]=seed;
      visited[seed]=++group;
      let length=1;
      for(let i=0;i<length;i++){
        const v=queue[i];
        for(const offset of offsets) {
          const n=v+offset;
          if(!visited[n] && rgba[n*4+3]>=22) {
            visited[n]=group;queue[length++]=n;
          }
        }
      }
      if(length>biggest){biggest=length;keep=group;}
    }
    if(!biggest)return {layer,x:0,y:0,w:300,h:300};
    for(let i=0;i<width*width;i++){
      if(visited[i]!==keep){rgba[i*4+3]=0;continue;}
      const x=i%width, y=Math.floor(i/width);
      if(x<left)left=x;
      if(x>right)right=x;
      if(y<top)top=y;
      if(y>bottom)bottom=y;
    }
    const w=right-left+1,h=bottom-top+1,unit=300/width;
    layer.width=w;layer.height=h;
    ctx.putImageData(img,-left,-top,left,top,w,h);
    return {layer,x:left*unit,y:top*unit,w:w*unit,h:h*unit};
  }

  // Keep a round overlapping patch at the root of each limb. This lets the
  // elbow/knee turn without opening a slit along the painted silhouette.
  function build(layer,parts) {
    const size=layer.width, body=layer.getContext('2d');
    const kids=parts.map(part=>{
      if(part.eye)return part;
      const sub=surface(size), brush=sub.getContext('2d',{willReadFrequently:true});
      const cut=new Path2D(part.path);
      brush.scale(size/300,size/300);
      brush.save();
      brush.clip(cut);
      brush.drawImage(layer,0,0,300,300);
      brush.restore();
      const pad=()=>{const p=new Path2D(); p.arc(part.x,part.y,part.cap,0,turn); return p;};
      brush.save();brush.clip(pad());brush.drawImage(layer,0,0,300,300);brush.restore();
      // A circular overlap leaves fur around the pivot. Only remove the free end.
      const mask=surface(size), ink=mask.getContext('2d');
      ink.scale(size/300,size/300);
      ink.fill(cut);ink.globalCompositeOperation='destination-out';ink.fill(pad());
      // Tuck the edges under the parent. The overlap is limited to the
      // proximal joint, leaving the toes, feathers and tail tips free.
      ink.save();
      ink.beginPath();
      ink.arc(part.x,part.y,part.cap*1.72+5,0,turn);
      ink.clip();
      ink.lineWidth=part.key==='neck'?32:Math.min(part.cap*1.6,21);
      ink.lineJoin='round';
      if (!part.closeFit) ink.stroke(cut);
      ink.restore();
      body.save();body.setTransform(1,0,0,1,0,0);body.globalCompositeOperation='destination-out';
      body.drawImage(mask,0,0);body.restore();
      mask.width=mask.height=0;
      return {...part,node:build(sub,part.children)};
    });
    return {...isolate(layer),kids};
  }
  function render(ctx,node,pose) {
    const draw=part=>{
      if(part.eye){
        if(pose.blink<.01) return;
        const {x,y,r,fur}=part;
        ctx.save();
        ctx.globalAlpha=limit(2.3*pose.blink);
        ctx.beginPath();ctx.ellipse(x,y,r*1.14,r*1.16*pose.blink,0,0,turn);
        ctx.fillStyle=fur;ctx.fill();
        ctx.beginPath();ctx.moveTo(x-r,y);ctx.quadraticCurveTo(x,y+r*.62,x+r,y);
        ctx.lineWidth=max(1.4,r*.25);ctx.strokeStyle='#583425';ctx.stroke();ctx.restore();
        return;
      }
      ctx.save();
      ctx.translate(part.x,part.y);
      ctx.rotate((pose[part.key]||0)*rad);
      ctx.translate(-part.x,-part.y);
      render(ctx,part.node,pose);
      ctx.restore();
    };
    for(const part of node.kids) if(part.under)draw(part);
    ctx.drawImage(node.layer,node.x,node.y,node.w,node.h);
    for(const part of node.kids) if(!part.under)draw(part);
  }
  function release(node){
    node.layer.width=node.layer.height=0;
    for (const p of node.kids) if (p.node) release(p.node);
  }
  // Respect the individual margins on the atlas cells (not all are square).
  function tile(image,style) {
    const [w,h]=style.backgroundSize.split(' ').map(v=>parseFloat(v)*3);
    const x=(300-w)*parseFloat(style.backgroundPositionX)/100;
    const y=(300-h)*parseFloat(style.backgroundPositionY)/100;
    const layer=surface(402),ctx=layer.getContext('2d',{willReadFrequently:true});
    ctx.scale(402/300,402/300);
    const clip=style.clipPath, nums=clip.match(/[\d.]+/g)?.map(v=>3*Number(v))||[];
    if(clip.startsWith('inset')){
      const [t,r=t,b=t,l=r]=nums;
      ctx.beginPath();ctx.rect(l,t,300-r-l,300-t-b);ctx.clip();
    }else if(clip.startsWith('polygon')){
      ctx.beginPath();for(let i=0;i<nums.length;i+=2) ctx.lineTo(nums[i],nums[i+1]);
      ctx.closePath();ctx.clip();
    }
    ctx.drawImage(image,x,y,w,h);
    if(style.filter!=='none'){
      // Remove the paper backing before separating the cat's paw and ears.
      const data=ctx.getImageData(0,0,402,402);
      for(let i=3;i<data.data.length;i+=4)data.data[i]=5.5*data.data[i]-4.31*255;
      ctx.putImageData(data,0,0);
    }
    return layer;
  }
  return {skeletons, pose, surface, tile, build, render, release};
})();

// Use the same joints in the lessons and Tiny World. Keep the still picture
// visible while decoding, and only allocate layers for the current tap.
function prepareCardAnimal(toy, name, canvas) {
  const parts = animalArt.skeletons[name];
  if (!parts) return;
  const piece = toy.querySelector('.art-piece');
  if (!piece && !toy.classList.contains('two-poses')) return;
  const style = piece ? getComputedStyle(piece) : getComputedStyle(toy,'::after');
  const src = style.backgroundImage.match(/^url\(["']?([^"')]+)["']?\)$/)?.[1];
  if (!src) return;

  const image = new Image();
  let root;
  image.onload = () => {
    if (!canvas.isConnected) return;
    try {
      root = animalArt.build(animalArt.tile(image,style), parts);
    } catch (error) {
      // Local files may block pixel access. Keep the moving whole picture.
      console.warn('Animal illustration:', name, error);
    }
  };
  image.src = src;
  const actor = {name, phase:0, tapped:0};
  return {
    draw(ctx, t, joints) {
      if (!root) return false;
      const pose = joints || animalArt.pose(actor, t*1.65);
      if (!joints) {
        // Ease back into the unchanged painting at the ends of the gesture.
        const weight = Math.min(1, t*10, (1-t)*8);
        for (const key in pose) pose[key] *= weight;
      }
      ctx.scale(1/3,1/3);
      animalArt.render(ctx,root,pose);
      return true;
    },
    close() {
      image.onload = null;
      if (root) animalArt.release(root);
    }
  };
}

function livingWorld(field, motionOn) {
  const {skeletons, pose, surface, tile, build, render, release} = animalArt;
  const rad = Math.PI / 180;
  const cast = new Map(), sheets = new Map();
  let frame=0, last=0, closed=false;
  const start=performance.now();
  function remove(button) {
    const a=cast.get(button);
    if(!a)return;
    release(a.root);
    a.canvas.width=a.canvas.height=0;
    a.canvas.remove(); a.piece.classList.remove('puppet');
    button.classList.remove('living');
    cast.delete(button);
  }
  function tick(now) {
    if(closed)return;
    if(!motionOn()){
      for(const b of cast.keys())remove(b);
      frame=0;
      return;
    }
    frame=requestAnimationFrame(tick);
    if(now-last<32)return;
    last=now;
    const t=(now-start)/1000;
    for(const [b,a] of cast){
      if(!field.contains(a.canvas)){remove(b);continue;}
      const p=pose(a,t), c=a.ctx;
      if(a.gesture){
        // Ease from the idle pose into the requested joints and back. Leave
        // other joints free to blink, breathe or follow the animal's call.
        const {joints,weight}=a.gesture;
        for(const key in joints){
          p[key]=(1-weight)*(p[key]||0)+weight*joints[key];
        }
      }
      c.setTransform(1,0,0,1,0,0);
      c.clearRect(0,0,a.canvas.width,a.canvas.height);
      const ratio=a.canvas.width/480;
      c.scale(ratio,ratio);
      c.translate(240+p.x,240+p.y);
      c.rotate(p.roll*rad);
      c.translate(-150,-150);
      render(c,a.root,p);
    }
  }

  function sheet(src) {
    if (!sheets.has(src)){
      const image=new Image();
      sheets.set(src,new Promise((resolve,reject)=>{
        image.onload=()=>resolve(image);image.onerror=reject;
        image.src=src;
      }));
    }
    return sheets.get(src);
  }
  async function mount(button,name) {
    remove(button);
    if(!motionOn() || !skeletons[name] || closed) return;
    const piece=button.firstElementChild;
    const style=getComputedStyle(piece);
    const src=style.backgroundImage.match(/^url\(["']?([^"')]+)["']?\)$/)?.[1];
    if(!src)return;
    try{
      const img=await sheet(src);
      if(closed || !motionOn() || !field.contains(piece) || cast.has(button))return;
      const root=build(tile(img,style),skeletons[name]);
      const resolution=Math.min(640,Math.max(320,Math.ceil(button.clientWidth*2.4)));
      const canvas=surface(resolution),ctx=canvas.getContext('2d');
      if (!ctx) { release(root); return; }
      const phase=((name.length*29+name.charCodeAt(1)*11)%43)/7;
      const actor={name,root,canvas,ctx,phase,piece,tapped:-100,eat:false};
      cast.set(button,actor);
      piece.append(canvas);
      piece.classList.add('puppet');
      button.classList.add('living');
      ctx.setTransform(resolution/480,0,0,resolution/480,resolution*3/16,resolution*3/16);
      render(ctx,root,pose(actor,0));
      if (!frame) frame=requestAnimationFrame(tick);
    }catch(error){
      remove(button);
      // Leave the still illustration in place on browsers without canvas support.
      console.warn('Animal illustration:',name,error);
    }
  }
  function respond(button,eat=false){
    const a=cast.get(button);
    if(!a || !motionOn())return false;
    a.tapped=(performance.now()-start)/1000;
    a.eat=eat;
    return true;
  }
  function gesture(button,joints,weight) {
    const actor=cast.get(button);
    if(actor) actor.gesture=joints ? {joints:{x:0,y:0,roll:0,...joints},weight} : null;
  }
  function voice(button,media,levels){
    const beak=button.querySelector('.beak');
    if(beak && motionOn()){
      beak.getAnimations().forEach(a=>a.cancel());
      beak.animate(Array.from(levels,n=>({transform:'rotate('+(2*Number(n))+'deg)'})),
        {duration:50*(levels.length-1)});
    }
    const a=cast.get(button);
    if(!a || !levels)return;
    const src=media.src;
    a.speaking=()=>{
      if(media.paused || media.ended || media.src!==src){a.speaking=null;return 0;}
      const instant=media.currentTime*20, k=Math.floor(instant), f=instant-k;
      return ((Number(levels[k])||0)*(1-f)+(Number(levels[k+1])||0)*f)/9;
    };
  }
  function sync(){
    if(!motionOn()) {
      for(const b of cast.keys())remove(b);
      return;
    }
    for(const b of field.querySelectorAll('.thing')){
      const name=b.classList.contains('hatched')?(b.dataset.thing==='egg'?'baby-dinosaur':'chick'):b.dataset.thing;
      if(!cast.has(b))mount(b,name);
    }
  }
  function close(){
    closed=true;cancelAnimationFrame(frame);
    for(const b of cast.keys())remove(b);
    sheets.clear();
  }
  return {sync,mount,respond,gesture,voice,close};
}
