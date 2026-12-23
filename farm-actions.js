// Second and third greetings for the farm animals and the dinosaur.
function farmAction(word, turn, t, tools) {
  if (turn !== 1 && turn !== 2) return false;
  const {pen, at, path, oval, stroke, pose, arc, clamp, fade, sparkle, call,
    chimes, butterfly, sleep, puffs, white, orange, tau} = tools;
  const {sin, abs, PI} = Math;
  const lift = sin(PI*t), sway = lift*sin(tau*t), shake = lift*sin(3*tau*t);
  const bite = arc((t-.28)/.19) + arc((t-.52)/.19);

  function daisy(scatter) {
    for (let i=0; i<7; i++) {
      oval(5+scatter*11,0,4,2.7,'#ff8297',white,.8);
      pen.rotate(tau/7);
    }
    oval(0,0,4,4,'#ffcb37',white,.9);
  }

  switch (word) {
    case 'Cow':
      if (turn===1) {
        // A tuft of grass rises to the muzzle and gets shorter with each bite.
        pose(-5*lift,0,3*lift,'50% 83%',{neck:5*lift+3*bite, jaw:8*bite, ear:8*shake, tail:12*shake});
        const eat = clamp((t-.36)/.12)+clamp((t-.6)/.12);
        at(92-3*lift, 39+29*(1-clamp(t/.36)), .15*shake, fade(t/.75), ()=>{
          pen.scale(1-.35*eat,1-.38*eat);
          for (let i=-2;i<=2;i++) {
            pen.beginPath();
            pen.moveTo(0,0);
            pen.quadraticCurveTo(i*5-6,9,7*i,21-abs(i)*2);
            pen.quadraticCurveTo(i*5+2,9,0,0);
            path(i%2?'#4eac58':'#8ac534',white,.6);
          }
        });
      } else {
        // The bell hangs just below the collar in the painting.
        pose(0,0,4*shake,'50% 85%',{neck:9*shake, ear:13*shake, farEar:-12*shake, tail:-14*shake});
        for (let i=0;i<3;i++) {
          const u=(t-.12-i*.25)/.35;
          call(u,79,56,.49,orange);
          sparkle(u,94,49,7,orange);
        }
      }
      break;
    case 'Rooster':
      if (turn===1) {
        // Toss three grains of corn into the open beak.
        pose(0,0,0,undefined,{neck:9*shake, jaw:-17*abs(shake), wing:-9*lift, tail:5*shake});
        for (let i=0;i<3;i++) {
          const u=(t-.22*i)/.47;
          at(4+21*u,76-62*u-27*arc(u),6*u,fade(u),()=>oval(0,0,3.2,4.4,'#ffcc36','#d58c17',1));
        }
      } else {
        pose(4*sway,-3*abs(shake),-4*sway,undefined,
          {neck:14*lift, jaw:-18*abs(shake), tail:-8*lift, wing:-16*abs(shake)});
        chimes(t);
      }
      break;
    case 'Sheep':
      if (turn===1) {
        pose(2*shake,-3*abs(shake),6*shake,'50% 85%',
          {neck:-12*shake, ear:18*shake, farEar:-14*shake, tail:21*shake});
        for (const side of [-1,1]) puffs(t,50+side*26,55,side*24,-42);
      } else {
        pose(0,3*lift,0,undefined,{neck:16*lift, ear:-17*lift, farEar:15*lift, blink:fade(t)});
        sleep(t);
      }
      break;
    case 'Pig':
      if (turn===1) {
        const jump=arc(t/.37)+.6*arc((t-.43)/.28);
        const mud='#ac6842';
        at(50,88,0,fade(t),()=>{
          oval(0,0,46,9,mud,white,1);
          oval(-15,3,12,1.5,'#e59b6e');
        });
        pose(0,-10*jump,4*sway,undefined,{tail:28*shake, ear:17*jump, neck:8*jump});
        for (const side of [-1,1]) for (let i=0;i<6;i++) {
          const u=(t-(i<3 ? .35 : .69)-.025*(i%3))/.29;
          at(50+side*(25+25*u),87-(18+8*(i%3))*arc(u),side*(u-.5)*2,fade(u),()=>{
            oval(0,0,2.7,4.3,mud,white,.8);
          });
        }
      } else {
        const sneeze=arc((t-.48)/.19);
        pose(4*lift,0,4*sneeze,undefined,
          {neck:-7*lift+21*sneeze, ear:15*sneeze, tail:22*shake, blink:sneeze});
        at(6,41+13*(1-lift),-.5+2*sneeze,fade(t/.85),()=>daisy(clamp((t-.56)/.25)));
        call((t-.56)/.35,12,29,PI-.1,orange);
      }
      break;
    case 'Chick':
      if (turn===1) {
        const crack=clamp((t-.32)/.36);
        pose(-6*lift,0,0,undefined,{neck:20*lift, wing:18*shake, farWing:-18*shake, jaw:12*lift});
        at(84,78, .13*shake*(1-crack), fade(t),()=>{
          // A second chick peeks out between the two broken halves.
          at(0,-9*crack-6*arc(crack),0,clamp(7*crack),()=>{
            oval(0,0,11,11,'#ffdc4b',white,1);
            for (const side of [-1,1]) oval(side*4,-1,1.6,2,'#522e1d');
            oval(0,3,3,2,'#f88a23');
          });
          for (const side of [-1,1]) {
            const toss=side<0?crack:0;
            at(18*toss,-28*arc(toss)+9*toss,2*toss,1-toss,()=>{
              pen.beginPath();
              pen.moveTo(-13,0);
              pen.bezierCurveTo(-12,21*side,12,21*side,13,0);
              pen.lineTo(6,-4); pen.lineTo(0,2); pen.lineTo(-6,-4); pen.closePath();
              path('#fff8e8','#d99c57',1.1);
            });
          }
        });
        sparkle((t-.38)/.45,69,49,7,orange);
      } else {
        const flap=lift*sin(6*tau*t);
        pose(9*lift,-7*lift,3*sway,undefined,{neck:15*lift, wing:29*flap, farWing:-29*flap});
        butterfly(t,true);
      }
      break;
    case 'Horse':
      if (turn===1) {
        // The hurdle moves past as the horse tucks its hooves.
        const jump=arc((t-.16)/.68);
        at(50,93,0,fade(t),()=>oval(0,0,36-14*jump,3-jump,'#76433149'));
        pose(-7*sway,-10*jump,0,undefined,{frontNear:9*jump, frontFar:16*jump, ankle:22*jump,
          backNear:8*jump, backFar:-10*jump, hock:12*jump, tail:12*jump, neck:5*jump});
        at(102-104*t,86,0,fade(t),()=>{
          for (const side of [-1,1]) stroke(15*side,-4,0,13,'#975734',4);
          stroke(-17,0,34,0,white,6);
          for (let i=-1;i<=1;i++) stroke(11*i-1,1,2,-2,'#f55a48',3.6);
        });
      } else {
        pose(-4*lift,0,0,undefined,{neck:13*lift+4*bite, jaw:8*bite, tail:12*shake, ear:7*shake});
        at(94,47+31*(1-clamp(t/.37)),.1*shake,fade(t/.83),()=>{
          const size=1-.34*clamp((t-.36)/.12)-.4*clamp((t-.6)/.12);
          pen.scale(size,size);
          stroke(0,-6,2,-8,'#835032',2);
          oval(6,-11,5,2.8,'#77ba36',white,.8);
          oval(0,0,11,10,'#ef4741',white,1.2);
          oval(-4,-4,2.4,1.6,white);
        });
      }
      break;
    case 'Goat':
      if (turn===1) {
        const leap=arc(t/.43)+.8*arc((t-.46)/.32);
        pose(-5*sway,-11*leap,0,undefined,{frontNear:-20*leap, frontFar:14*leap,
          backNear:12*leap, backFar:-7*leap, neck:7*leap, tail:-18*shake});
        for (let i=0;i<3;i++) {
          const u=(t-.17*i)/.66;
          at(22+30*i,98-12*arc(u),.22*shake,fade(u),()=>{
            stroke(0,0,0,12*arc(u),'#6ead4d',2);
            daisy(0);
          });
        }
      } else {
        const bounce=arc(t/.45)+.64*arc((t-.45)/.33)+.3*arc((t-.78)/.22);
        pose(-7*lift,0,0,undefined,{neck:-15*lift+22*bounce, tail:13*shake, ear:-14*shake});
        at(92-6*lift,26-21*bounce,4*t,fade(t),()=>{
          oval(0,0,9,9,'#4cacea',white,1);
          pen.beginPath(); pen.moveTo(-8,-3); pen.quadraticCurveTo(0,6,8,-3);
          path(null,'#ffe16e',3.2);
          oval(-3,-4,2,1.2,white);
        });
      }
      break;
    case 'Dinosaur':
      if (turn===1) {
        pose(-7*sway,-4*abs(shake),3*shake,undefined,{neck:6*shake, tail:-11*shake, arm:14*shake});
        for (let i=0;i<4;i++) {
          const u=(t-.16*(i+1))/.36;
          at(12+23*i,89+7*(i%2),1.32+.45*(i%2),fade(u),()=>{
            oval(0,2,5,4,'#8f602f',white,.9);
            for (let j=-1;j<=1;j++) oval(4*j,-6+2*abs(j),1.7,3,'#8f602f',white,.7);
          });
        }
      } else {
        const roar=arc(t/.58)+.7*arc((t-.6)/.4);
        pose(-8*roar,0,-3*roar,undefined,{neck:-5*roar, jaw:13*roar, arm:-15*roar, tail:10*shake});
        call(t/.58,85,15,.02,orange);
        call((t-.6)/.4,85,15,.02,orange);
        puffs(t,13,88,-16,-18,'#ffd99c');
      }
      break;
    default: return false;
  }
  return true;
}
