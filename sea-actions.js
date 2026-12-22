// Additional taps for the ocean and sky animals in Bé học.
function seaAction(word, turn, t, tools) {
  if (turn !== 1 && turn !== 2) return false;
  const {pen,at,oval,stroke,pose,arc,clamp,fade,sparkle,bubbles,heart,butterfly,call,chimes,white,blue,orange,tau} = tools;
  const {sin,cos,PI} = Math;
  const lift = sin(t*PI), sway = lift*sin(t*tau), flap = lift*sin(3*t*tau);
  const center = '50% 50%';

  function orb(x,y,r,opacity,color = '#69dcf895') {
    at(x,y,0,opacity,() => {
      oval(0,0,r,r,color,white,1.2);
      oval(-.32*r,-.4*r,.27*r,.2*r,white);
    });
  }

  function leaf() {
    oval(0,0,10,5,'#65bd48',white,1);
    stroke(-9,0,15,0,'#277a45',1.3);
  }

  switch (word) {
    case 'Fish':
      if (turn === 1) {
        pose(-5*lift, 2*flap, -4*lift, center, {tail:18*flap, fin:-16*flap});
        for (let i=0; i<4; i++) {
          const u = (t-i*.13)/.61;
          orb(88+5*sin(6*u), 48-39*u, 3+5*u, fade(u));
        }
      } else {
        const gulp = arc((t-.33)/.25) + arc((t-.6)/.27);
        pose(4*gulp, -4*gulp, -13*gulp, center, {tail:-14*flap, fin:14*gulp});
        for (const delay of [0,.27]) {
          const u = (t-delay)/.48;
          orb(92-4*sin(PI*u), 4+34*u, 4, fade(u), orange);
        }
      }
      break;
    case 'Turtle':
      if (turn === 1) {
        const bite = arc((t-.37)/.22)+arc((t-.57)/.23);
        pose(6*lift, 4*bite, 0, center, {neck:-9*bite, fin:10*flap, blink:bite});
        at(9+6*lift, 73-25*clamp(t/.42), -.84, fade(t/.81), () => {
          const size = 1-.7*clamp((t-.42)/.37);
          pen.scale(size,size);
          leaf();
        });
      } else {
        pose(0,-4*lift,4*sway,center, {fin:-11*lift+9*flap, flipper:8*flap});
        call(t/.55,74,65,.5,orange);
        call((t-.43)/.57,74,65,.5,orange);
      }
      break;
    case 'Dolphin':
      if (turn === 1) {
        // The ball leaves the snout at each upward flick.
        const flick = arc((t-.16)/.2)+arc((t-.55)/.2);
        pose(-6*lift, 4*lift, -8*flick, center, {tail:19*flick, fin:-14*flap});
        const flight = arc(((t+.14)/.39)%1);
        orb(90-5*lift, 19-11*flight, 8, fade(t), '#ff565b');
      } else {
        // Shift the centre of the flip so the outstretched tail stays in frame.
        pose(-8*arc((t-.29)/.26), 9*arc((t-.48)/.25), 180*(cos(PI*t)-1), center, {tail:12*lift, fin:12*sway});
        bubbles((t-.55)/.45,85);
      }
      break;
    case 'Octopus':
      if (turn === 1) {
        pose(0,2*flap,0,center,{left:14*flap,right:14*flap,stream:9*flap,curl:-8*flap});
        for (let i=0; i<3; i++) {
          const u = (t-i*.25)/.5;
          const x = i===1 ? 1-u : u;
          orb(12+72*x, 32-13*x-(i===1 ? 7 : 20)*arc(u), 5, fade(u), [orange,blue,'#ee5588'][i]);
        }
      } else {
        pose(-3*lift, 0, -4*lift,center,{left:16*lift,right:14*flap,blink:arc((t-.39)/.13)});
        for (let i=0; i<3; i++) {
          const u = (t-.19*i)/.62;
          at(59+36*u, 31-24*u, .2*u, fade(u), () => {
            pen.scale(.67,.67);
            heart();
          });
        }
      }
      break;
    case 'Crab':
      if (turn === 1) {
        const snap = arc((t-.22)/.18)+arc((t-.59)/.18);
        pose(0,-2*snap,0,center,{claw:8*snap,other:-8*snap,pinch:12*snap});
        for (const side of [-1,1]) {
          const u = t-(side>0 ? .37 : 0);
          orb(50+side*26, 40-28*clamp(u/.3), 7, fade(u/.33));
          sparkle((u-.27)/.25,50+side*26,12,11,blue);
        }
      } else {
        pose(4*flap,-5*Math.abs(flap),0,center,{claw:-8*Math.abs(flap),other:8*Math.abs(flap),leg:12*flap,backLeg:-12*flap});
        chimes(t);
      }
      break;
    case 'Starfish':
      if (turn === 1) {
        pose(0,0,180*(1-cos(PI*t)),center);
        sparkle(t/.65,15,17,10,orange);
        sparkle((t-.35)/.65,83,79,10,orange);
      } else {
        pose(0,0,0,center,{tip:7*flap,left:9*flap,right:-9*flap});
        [[51,6],[92,31],[75,80],[22,80],[8,28]].forEach(([x,y],i) => {
          sparkle((t-.16*i)/.36,x,y,13,orange);
        });
      }
      break;
    case 'Jellyfish':
      if (turn === 1) {
        pose(4*sway,3*flap,0,center,{curl:14*flap,ribbon:-12*flap,stream:9*flap});
        for (let i=0; i<5; i++) {
          const u = (t-.1*i)/.6;
          orb(24+i*13+4*sway,19+2*(i-2)**2+3*flap,3+2*arc(u),fade(u),
            ['#e968af',orange,'#facb37','#2fcdb7',blue][i]);
        }
      } else {
        pose(5*sway,3*flap,5*sway,center);
        for (const side of [-1,1]) for (let i=0; i<3; i++) {
          const u = (t-.15*i)/.7;
          orb(50+side*(28+16*u),89-76*u,3+5*u,fade(u));
        }
      }
      break;
    case 'Bird':
      if (turn === 1) {
        const first = arc((t-.16)/.37), second = arc((t-.53)/.34);
        pose(2*first-6*second,6*(first+second),29*(first+second),center);
        orb(95,72,5,fade(t/.41),'#e5485f');
        orb(87,72,4,fade(t/.79),'#a946bd');
      } else {
        const hop = arc(t/.5)+arc((t-.5)/.5);
        pose(0,-15*hop,7*sway,center);
        at(49,73,0,fade(t),() => {
          stroke(-36,0,74,0,'#995633',5);
          at(-29,-5,.48,1,leaf);
          at(38,-6,-.58,1,leaf);
        });
      }
      break;
    case 'Butterfly':
      if (turn === 1) {
        pose(6*sway,-8*lift,9*sway,center);
        at(50,85,.3*sway,fade(t),() => {
          stroke(0,0,0,16,'#4caf64',4);
          for (let i=0; i<6; i++) {
            oval(10,0,8,6,'#fd78a5',white,1);
            pen.rotate(tau/6);
          }
          oval(0,0,7,7,'#ffce33',white,1);
        });
      } else {
        pose(-5*lift,-5*sway,15*lift,center);
        butterfly(t,true);
        at(63,13-5*lift,.15,fade((t-.23)/.67),heart);
      }
      break;
    default: return false;
  }
  return true;
}
