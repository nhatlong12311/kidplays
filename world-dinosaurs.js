// Extra discoveries in Xứ khủng long. The ground and crater are part of the
// landscape, so all of their details stay in the tapped button's coordinates.
function prehistoricAction(name, turn, t, tools) {
  const {pen, at, path, oval, stroke, pose, move, arc, clamp, fade, sparkle,
    sleep, puffs, white, blue, orange, tau, button} = tools;
  const {sin, PI} = Math;
  const second = turn === 1;
  const lift = sin(PI*t), sway = lift*sin(tau*t), flap = lift*sin(4*tau*t);
  const blink = arc((t-.54)/.09);

  function leaf(x,y,angle,scale) {
    at(x,y,angle,1,()=>{
      pen.scale(scale,scale);
      pen.beginPath();
      pen.moveTo(0,0);
      pen.quadraticCurveTo(6,-10,19,0);
      pen.quadraticCurveTo(7,11,0,0);
      path('#84c637','#427c22',1);
      stroke(0,0,13,0,'#f3ec91',1);
    });
  }

  switch (name) {
    case 'volcano':
      if (second) {
        // Molten rock flows down three existing channels in the painting.
        for (const side of [-1,0,1]) {
          const u = clamp((t-.09*(side+1))/.58);
          at(56+side*9,40,0,fade(t),()=>{
            pen.beginPath();
            for (let i=0;i<=24;i++) {
              const f = u*i/24;
              pen.lineTo(side*30*f+1.6*sin(9*f), (side?27:32)*f);
            }
            path(null,'#d74b1e',5); path(null,'#ffca32',2.5);
          });
        }
        at(56,41,0,fade(t),()=>oval(0,0,14,3+lift,'#ffe649','#ff7821',2));
      } else {
        for (let i=0;i<3;i++) {
          const u = (t-.22*i)/.56;
          at(56+10*u,40-33*u,.09*sin(7*u),fade(u),()=>{
            oval(0,0,6+17*u,2+5*u,null,'#ac8786',5);
            oval(0,-.8,6+17*u,2+5*u,null,'#fff5de',4);
          });
        }
      }
      break;
    case 'pterodactyl':
      if (second) {
        // Dip the bill to catch the fish at the top of its jump.
        const dive = arc((t-.12)/.78), u = clamp((t-.14)/.38);
        pose(-10*dive,12*dive,7*dive,'96% 43%',{wing:-10*dive+6*flap,farWing:13*dive,blink});
        at(105-18*u,86-30*u-12*arc(u),-1.85-.5*u,fade((t-.14)/.46),()=>{
          pen.beginPath();
          pen.moveTo(-4,0); pen.lineTo(-12,-5); pen.lineTo(-12,5); pen.closePath();
          path(blue,white,.9);
          oval(0,0,8,4.8,'#52d2e2',white,1);
          oval(4,-1,1.4,1.4,'#27466d');
        });
        sparkle((t-.51)/.39,91,58,7,orange);
      } else {
        pose(6*lift,-6*lift,-5*sway,'50% 50%',{wing:16*flap,farWing:-15*flap,neck:5*sway,blink});
        for (let i=0;i<4;i++) {
          const u=(t-.14*i)/.55;
          at(94-85*u,67+i%2*13,0,fade(u),()=>{
            oval(0,0,15,4,'#ecfaff');
            oval(-3,-3,7,6,white);
            oval(5,-2,5,4,white);
          });
        }
      }
      break;
    case 'leaves':
      move(0,-2*lift,8*sway,'50% 75%');
      if (second) {
        for (let i=0;i<7;i++) {
          const u=(t-.075*i)/.49;
          const hit=clamp(u/.55), bounce=clamp((u-.55)/.45);
          const x=21+10*i;
          at(x+(x-50)*bounce,4+(i%3*9+25)*hit*hit-13*arc(bounce)+31*bounce*bounce,0,fade(u),()=>{
            oval(0,0,3.6,5.8-2*bounce,'#37beff',white,1.1);
            oval(-1,-2,1.1,1.6,white);
          });
        }
      } else {
        for (let i=0;i<3;i++) {
          const u=(t-.13*i)/.72;
          at(21+i*28,i===1?18:39,2*u,fade(u),()=>{
            const size=clamp(3*u)+.15*arc(u*3);
            pen.scale(size,size);
            for (let j=0;j<5;j++) {
              oval(8,0,8,5.8,i===1?'#fff3e1':'#ff76a2',white,1);
              pen.rotate(tau/5);
            }
            oval(0,0,5,5,'#ffbf16','#eb8120',1);
          });
        }
      }
      break;
    case 'long-neck':
      if (second) {
        const chew=arc((t-.31)/.18)+arc((t-.54)/.18);
        const eaten=clamp((t-.31)/.18)+clamp((t-.54)/.18);
        pose(0,0,0,undefined,{neck:-5*lift,head:-9*chew,tail:12*sway,blink});
        at(9-3*lift,14+16*(1-clamp(t/.32))+2*chew,1.32+.14*chew,fade(t/.87),()=>{
          leaf(0,0,.37,1-.45*eaten);
          leaf(0,0,-.47,.89-.38*eaten);
        });
      } else {
        // Track a dragonfly as it circles the long neck.
        pose(0,0,0,undefined,{neck:12*sway,head:8*lift,tail:-16*sway,blink});
        at(20+34*lift,9+11*lift+4*sin(2*tau*t),.58*sway,fade(t),()=>{
          for (const side of [-1,1]) for (const dir of [-1,1]) {
            at(0,0,side*dir*.45,1,()=>oval(6*side,0,7,1.6+.8*sin(15*tau*t),'#d2fbff',blue,.65));
          }
          stroke(0,-2,0,12,'#168995',2.6);
          oval(0,-3,3,2.6,'#245779',white,.8);
        });
      }
      break;
    case 'egg':
      if (button.classList.contains('hatched')) {
        const hop = arc(t/.43)+.47*arc((t-.43)/.34);
        pose(0,-10*hop,3*sway,'50% 90%',{neck:10*sway,blink});
        for (const side of [-1,1]) {
          at(50+side*(18+29*t),56+35*t*t-40*arc(t),side*4*t,fade(t),()=>{
            pen.beginPath();
            pen.moveTo(-9,-5); pen.lineTo(-1,1); pen.lineTo(5,-6); pen.lineTo(11,3);
            pen.quadraticCurveTo(-1,18,-9,-5);
            path('#fff7d1','#c18a56',1.2);
            oval(4,4,3,2.5,'#7dbfa7');
          });
        }
      } else {
        move(0,-4*lift,7*sway,'50% 90%');
        at(50,91,0,fade(t),()=>{
          for (const side of [-1,1]) for (let i=0;i<4;i++)
            leaf(side*8,0,(side<0?PI:0)-side*i*.27,1.9*clamp(t*5));
        });
        sleep(t);
      }
      break;
    case 'fossil':
      if (second) {
        at(49+26*sin(2*tau*t),50+9*sway,.54+.3*sway,fade(t),()=>{
          stroke(0,-4,0,-40,'#834727',10);
          stroke(0,-4,0,-40,'#e4a055',7);
          for (let i=-2;i<=2;i++) stroke(4*i,-3,i*2,17,'#ffe394',4.6);
          stroke(-11,-5,22,0,'#658da9',8);
          stroke(-11,-7,22,0,'#c2e3f6',3);
        });
      } else {
        // Enlarge the fossil within the moving lens.
        const x=50+22*sway, y=46-8*sway;
        at(x,y,0,fade(t),()=>{
          stroke(15,15,20,20,'#284775',11);
          stroke(15,15,20,20,'#4c99d8',7);
          oval(0,0,23,23,'#c99f75','#32547a',5);
          pen.clip();
          at(-28*sway,10*sway,-.33,1,()=>{
            stroke(-24,0,48,0,'#fff1c9',16);
            for (const a of [-1,1]) for (const b of [-1,1]) oval(26*a,8*b,9,9,'#fff1c9');
          });
          oval(-9,-12,6,3,'#ffffffaa');
        });
      }
      break;
    case 'stegosaurus':
      if (second) {
        pose(0,0,0,undefined,{neck:5*flap,tail:12*sway,blink});
        // Follow the painted plates from nose to tail.
        const plates=[[24,34],[31,27],[39,21],[52,14],[65,20],[76,31],[82,41]];
        plates.forEach(([x,y],i)=>sparkle((t-i*.105)/.36,x,y,9,orange));
      } else {
        const flick=arc((t-.24)/.29);
        pose(0,0,0,undefined,{tail:-26*flick,neck:10*flick,blink});
        const u=clamp((t-.27)/.62);
        at(96-24*u,30+18*clamp(t/.27)-32*arc(u),4*t,fade(t),()=>{
          oval(0,0,8,8,'#ee5264',white,1.1);
          pen.beginPath(); pen.moveTo(-7,-3); pen.quadraticCurveTo(0,6,7,-3);
          path(null,'#ffdc4e',2.4);
        });
      }
      break;
    case 'triceratops':
      if (second) {
        const nod = arc((t-.49)/.31);
        pose(0,0,0,undefined,{neck:-6*nod,tail:5*sway,blink});
        for (let i=0;i<2;i++) {
          const u=(t-.17*i)/.8;
          at(9+9*i-3*nod,2+24*clamp(u/.56)**2-6*arc((u-.56)/.36),.48,fade(u),()=>{
            oval(0,0,10,4,null,white,4.8);
            oval(0,0,10,4,null,i?blue:'#ffbc18',2.8);
          });
        }
      } else {
        pose(-10*lift,-3*Math.abs(flap),2*sway,'50% 80%',{neck:-9*lift,tail:6*flap,blink});
        puffs(t,74,77,30,-9,'#ffdda3');
        for (let i=0;i<3;i++) {
          const u=(t-.22*i)/.46;
          at(33+52*u,80-11*arc(u),4*u,fade(u),()=>oval(0,0,3.6,2.4,'#ac6d3c','#ffe7b8',.9));
        }
      }
      break;
    default: return false;
  }
  return true;
}
