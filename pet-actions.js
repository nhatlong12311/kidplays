// Extra scenes for the two-pose watercolor cards. The rabbit stays seated
// so its chin, wrist and ears can move independently of the back feet.
function petAction(word, turn, t, tools) {
  const {pen, at, path, oval, stroke, pose, arc, clamp, fade, sparkle, call,
    heart, leaves, sleep, white, blue, orange, tau} = tools;
  const {sin, cos, PI} = Math;
  const lift = sin(PI*t), sway = lift*sin(tau*t);
  const second = turn === 1;

  function nibbleCarrot() {
    // Each bite advances the cut end to the mouth while the leaves stay full size.
    const reach = clamp((t-.03)/.27)*clamp((.91-t)/.19);
    const bites = [.4,.52,.65];
    const chew = bites.reduce((n,b)=>n+arc((t-b)/.1),0);
    const eaten = bites.reduce((n,b)=>n+clamp((t-b)/.055),0);
    const x = -8*reach, neck = 15*reach+6*chew;
    pose(x,0,0,'50% 90%', {
      neck, ear:-8*reach+6*chew, farEar:-6*reach+4*chew,
      paw:-79*reach-6*eaten*reach, wrist:-8*chew, blink:arc((t-.74)/.1)
    });

    // Follow the rotated muzzle around the neck joint at (186,129) in the sheet.
    const a = neck*PI/180;
    const mx = x+62+15*cos(a)+2*sin(a), my = 43+15*sin(a)-2*cos(a);
    at(mx+5*(1-reach), my+27*(1-reach), .84+.15*chew-.6*(1-reach),
      clamp(t*8)*clamp(3-eaten), () => {
        const cut = eaten*8;
        pen.translate(-cut,0);
        for (let i=-1;i<=1;i++) {
          at(24,0,i*.61,1,()=>{
            stroke(0,0,9,0,white,6);
            stroke(0,0,9,0,i ? '#45af62' : '#78c740',4.4);
          });
        }
        pen.beginPath();
        pen.moveTo(cut,-.5-cut*.26);
        pen.lineTo(20,-6);
        pen.bezierCurveTo(30,-7,30,7,20,6);
        pen.lineTo(cut,.5+cut*.26);
        pen.quadraticCurveTo(cut+2,0,cut,-.5-cut*.26);
        path('#ff891e',white,1.2);
        for (const d of [6,12,18]) if (d>cut+1) stroke(d,-.19*d,0,.19*d,'#d56015',1);
        stroke(21,-3,1.8,.6,'#ffda72',1.8);
      });
    for (const b of bites) {
      const u = (t-b)/.14;
      for (const dir of [-1,1]) {
        at(mx+dir*9*u,my+15*u*u-4*arc(u),3*u,fade(u),()=>{
          oval(0,0,1.7,1.3,orange,white,.55);
        });
      }
    }
    at(82,26-35*(t-.65),.18,fade((t-.65)/.35),heart);
  }

  function popBubbles() {
    const hits = [.31,.57,.82];
    const tap = hits.reduce((n,b)=>n+arc((t-b+.095)/.19),0);
    pose(-4*lift,0,0,'50% 90%', {
      neck:3*lift-9*tap, paw:-57*fade(t)-54*tap, wrist:9*tap,
      ear:6*lift-11*tap, farEar:5*lift-7*tap, blink:arc((t-.84)/.08)
    });
    hits.forEach((b,i)=>{
      const u = (t-b+.31)/.31;
      const r = [8,6,9][i];
      const x = 84-4*sin(PI*b);
      if (u<1) at(x+11*sin(PI*u),48-45*(1-u),0,clamp(6*u),()=>{
        oval(0,0,r,r,['#65cfff99','#ff96c7a6','#58e9cc9c'][i],white,1.3);
        oval(-.35*r,-.4*r,.24*r,.18*r,white);
      });
      const burst = (t-b)/.16;
      at(x,48,burst*.5,fade(burst),()=>{
        for (let j=0;j<7;j++) {
          stroke(r+8*burst,0,4-3*burst,0,j%2 ? blue : white,2);
          pen.rotate(tau/7);
        }
      });
      sparkle(burst,x,48,7,orange);
    });
  }

  switch (word) {
    case 'Rabbit':
      if (second) nibbleCarrot();
      else popBubbles();
      break;
    case 'Cat':
      if (second) {
        pose(3*sway,2*lift,4*lift,'70% 87%');
        at(96,1,0,1,()=>{ pen.scale(-1,1); sleep(t); });
        sparkle(t,62,11,6,blue);
      } else {
        // A ball of yarn swings from its thread and bounces off the kitten's paw.
        const bat = sin(2*tau*t)*lift;
        pose(0,0,0,'50% 75%', {neck:6*bat, paw:-14*bat, wrist:-11*bat, tail:7*sway, blink:arc((t-.67)/.07)});
        at(83,0,bat*.39,fade(t),()=>{
          stroke(0,-7,0,29,'#d94486',1.2);
          oval(0,31,10,10,'#ff80b1',white,1.3);
          for (let i=-1;i<=1;i++) {
            stroke(-6,34+3*i,12,-6,'#c93478',1.1);
            stroke(-5,28+3*i,10,5,'#ffe2ef',1);
          }
        });
      }
      break;
    case 'Dog':
      if (second) {
        const catchAt = clamp(t/.46), nod = arc((t-.44)/.22);
        pose(0,4*nod,-3*lift,'50% 33%');
        at(89-39*catchAt,14+18*catchAt-10*arc(catchAt)+4*nod,PI*(catchAt-1)-.18,fade(t),()=>{
          for (const [color,width] of [['#bd7b48',8],['#fff8d9',5.4]]) {
            stroke(-12,0,24,0,color,width);
            for (const side of [-1,1]) stroke(12*side,-3,0,6,color,width);
          }
        });
        at(81,32-30*(t-.46),.25,fade((t-.46)/.54),heart);
      } else {
        const shake = sin(tau*5*t)*lift;
        pose(3*shake,0,8*shake,'50% 65%');
        for (let i=0;i<14;i++) {
          const u = (t-i*.044)/.42, dir = i%2 ? -1 : 1;
          at(50+dir*(21+31*u),34+i%4*9-25*arc(u)+26*u*u,dir*(u-.6)*2,fade(u),
            ()=>oval(0,0,2,3.7,blue,white,.8));
        }
      }
      break;
    case 'Duck':
      if (second) {
        pose(6*lift,0,5*sin(3*tau*t)*lift);
        for (let i=0;i<2;i++) {
          const u = (t-.13*i)/.87;
          at(9+34*u-11*i,85+2*sin(7*tau*u),.12*sin(5*tau*u),fade(u),()=>{
            stroke(-2,3,-2,6,orange,1.9);
            stroke(3,3,5,6,orange,1.9);
            oval(0,0,8,5,'#ffc237',white,1);
            oval(5,-6,5,5,'#ffdd55',white,1);
            oval(6,-7,1.1,1.1,'#44251a');
            stroke(10,-5,3,0,'#ed8316',2.3);
          });
        }
      } else {
        pose(6*sway,3*lift,6*sway);
        at(54,36,0,fade(t),()=>{
          ['#ff6d88','#ffbd33','#40cb96','#5698f4'].forEach((color,i)=>{
            pen.beginPath();
            pen.arc(0,0,31-i*4,PI,PI*(1+clamp(t*2)));
            path(null,color,4.2);
          });
        });
        for (let i=0;i<8;i++) {
          const u=(t-i*.045)/.55;
          at(8+i*12,4+48*u,0,fade(u),()=>oval(0,0,1.2,3,blue,white,.7));
        }
      }
      break;
    case 'Elephant':
      if (second) {
        pose(0,5*lift,3*lift,'9% 10%');
        for (let i=0;i<19;i++) {
          const u = (t-i*.029)/.47;
          at(11+(14+i%4*6)*u,11+5*lift-14*arc(u)+21*u*u,1.1-2.5*u,fade(u),
            ()=>oval(0,0,1.8,3.2,'#45c8fc',white,.7));
        }
      } else {
        const toss = arc(t/.52)+.55*arc((t-.52)/.48);
        pose(0,3*lift,3*sway);
        at(53+29*toss,60-43*toss+3*lift,6*t,fade(t),()=>{
          oval(0,0,10,10,'#fb6370',white,1.4);
          pen.beginPath();
          pen.moveTo(-9,0); pen.quadraticCurveTo(0,8,9,0);
          path(null,'#ffe880',3);
          oval(-3,-4,2,1.4,white);
        });
      }
      break;
    case 'Lion':
      if (second) {
        pose(0,11*lift,-3*lift,'78% 17%');
        at(77,3+11*lift-6*arc(t/.38),.08,fade(t),()=>{
          pen.beginPath();
          pen.moveTo(-11,4); pen.lineTo(-14,-7); pen.lineTo(-6,-2);
          pen.lineTo(0,-10); pen.lineTo(6,-2); pen.lineTo(14,-7);
          pen.lineTo(11,4); pen.closePath();
          path('#ffcf37','#b96814',1.1);
          oval(0,0,2.3,2.3,'#ff4f68',white,.7);
        });
        sparkle((t-.28)/.56,93,8,7,orange);
      } else {
        pose(3*sway,-4*Math.abs(sin(3*PI*t)),4*sin(3*tau*t)*lift);
        for (let i=0;i<5;i++) {
          const u=(t-.13*i)/.48;
          at(86-18*i,85+6*(i%2),-.5,fade(u),()=>{
            oval(0,0,4.6,3.6,'#b76637',white,1);
            for (let j=-1;j<=1;j++) oval(4*j,-6+Math.abs(j),1.8,2.2,'#b76637',white,.7);
          });
        }
      }
      break;
    case 'Monkey':
      if (second) {
        pose(0,0,19*sway,'43% 6%');
        at(91-15*sway,8+41*clamp(t/.62)-9*arc(t/.62),.35,fade(t),()=>{
          stroke(0,-6,1,-6,'#7c4e2e',1.6);
          oval(4,-11,4,2,'#46ad55',white,.6);
          oval(0,0,8,8,'#ff7142',white,1.2);
          oval(-3,-3,2,1.4,white);
        });
      } else {
        pose(0,2*lift,5*lift*sin(3*tau*t),'50% 70%');
        for (let i=0;i<3;i++) sparkle((t-.35-i*.13)/.28,45-i*7,33+i*6,5,orange);
        at(77,29-24*t,.15,fade(t),heart);
      }
      break;
    case 'Panda':
      if (second) {
        pose(0,2*lift,4*lift*sin(3*tau*t),'50% 77%');
        leaves(t,-1);
        sparkle((t-.45)/.41,59,43,6,'#42ac6c');
      } else {
        pose(0,-7*arc(t),4*sway);
        at(74,53-7*arc(t),.34+.16*sway,fade(t),()=>{
          stroke(0,0,0,-29,'#9890c5',1.2);
          oval(0,-37,10,12,'#ff638e',white,1.4);
          oval(-3,-42,2,3,white);
          stroke(0,-25,0,2,'#d72c67',3);
        });
      }
      break;
    default: return false;
  }
  return true;
}
