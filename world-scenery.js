// Extra reactions for the scenery and groceries specific to Tiny World.
function sceneryAction(name, turn, t, tools) {
  const {pen, at, path, oval, stroke, move, arc, clamp, fade, sparkle, heart,
    chimes, butterfly, leaves, white, blue, orange, tau, button, board} = tools;
  const {sin, cos, PI} = Math;
  const second = turn === 1, show = fade(t), lift = sin(PI*t), sway = lift*sin(tau*t);
  const ink = '#453044', gold = '#ffd538', pink = '#ff6091', green = '#21ba78';

  function cloud(x,y,u) {
    at(x,y,0,fade(u),()=>{
      oval(-7,0,8,6,white);
      oval(2,-4,9,9,white);
      oval(10,1,7,5,white);
    });
  }

  function rainbow(x,y,r) {
    at(x,y,0,show,()=>{
      [pink,orange,gold,green,blue].forEach((color,i)=>{
        pen.beginPath();
        pen.arc(0,0,r*(1-i*.091),PI,PI*(1+clamp(t/.66)));
        path(null,color,r*.1);
      });
    });
  }

  function face(wink) {
    for (const s of [-1,1]) {
      oval(s*9,-3,3,4.8-(s>0 ? 4*wink : 0),ink);
      oval(s*13,4,4,2.6,'#ff8c82');
    }
    pen.beginPath();
    pen.moveTo(-5,4);
    pen.quadraticCurveTo(0,11,5,4);
    path(null,ink,2.2);
  }

  function pearl(x,y,r,u,color) {
    at(x,y,0,fade(u),()=>{
      oval(0,0,r,r,color,white,1.3);
      oval(-.36*r,-.4*r,.26*r,.18*r,white);
    });
  }

  function check(x,y,size) {
    at(x,y,0,show,()=>{
      pen.scale(size,size);
      oval(0,0,13,13,green,white,1.6);
      stroke(-6,0,4,5,white,3);
      stroke(-2,5,9,-10,white,3);
    });
  }

  switch (name) {
    case 'sun':
      if (second) {
        move(0,0,9*sway,'50% 50%');
        at(50,51,.17*sway,show,()=>face(arc((t-.35)/.26)));
      } else {
        rainbow(50,44,48);
        cloud(10,47,t);
        cloud(90,47,(t-.45)/.55);
      }
      break;
    case 'windmill':
      if (second) {
        leaves(t,-1);
        for (let i=0; i<3; i++) {
          const u = (t-.15*i)/.7;
          at(4+63*u,27+16*i,0,fade(u),()=>{
            pen.beginPath();
            pen.moveTo(0,0);
            pen.bezierCurveTo(36,3,29,-12,23,-6);
            path(null,white,2.4);
          });
        }
      } else {
        // Wheat growing by the mill, with the two ears swaying out of phase.
        for (const s of [-1,1]) {
          const u = (t-(s>0 ? .13 : 0))/.87;
          at(50+s*31,88,s*.26+.14*sin(tau*u),fade(u),()=>{
            const h = 40*clamp(u*2);
            stroke(0,0,0,-h,'#ac631e',2.4);
            for (let i=0; i<6; i++) {
              const side = i%2 ? -1 : 1;
              at(4*side,-h+i*3.7,side*.65,1,()=>oval(0,0,3,6,gold,'#b26b15',.9));
            }
          });
        }
      }
      break;
    case 'hay':
      if (second) {
        at(49+8*sway,50-22*lift,.22*sway,show,()=>{
          for (const s of [-1,1]) oval(14*s,-11,9,9,'#ffc6bb','#8f655c',3);
          oval(0,0,20,15,'#e3b492',white,1.2);
          face(arc((t-.53)/.22));
          oval(0,1,3.7,2.5,ink);
        });
      } else {
        for (let i=0; i<3; i++) {
          const u = (t-.14*i)/.72;
          at(25+25*i,54-21*clamp(u*3)-10*(i%2),u,fade(u),()=>{
            for (let j=0; j<5; j++) {
              oval(0,-7,4.5,6,i===1 ? pink : white,'#e98367',.9);
              pen.rotate(tau/5);
            }
            oval(0,0,4.5,4.5,gold);
          });
        }
      }
      break;
    case 'eggs':
      if (second) {
        // The nest alternates with a hatchling even after the third tap.
        if (button.classList.contains('hatched')) chimes(t);
        else {
          move(0,-3*lift,6*sin(3*tau*t)*lift);
          [[38,42],[64,42],[48,58]].forEach(([x,y],i)=>sparkle((t-.2*i)/.6,x,y,12,orange));
        }
      } else {
        butterfly(t,true);
        at(71,44-34*t,.18,show,heart);
      }
      break;
    case 'treasure':
      at(50+6*sway,56-37*lift,.2*sway,show,()=>{
        if (second) {
          pen.beginPath();
          pen.moveTo(-20,-3);
          for (const [x,y] of [[-11,-14],[11,-14],[20,-3],[0,17]]) pen.lineTo(x,y);
          pen.closePath();
          path('#1dceff',white,2);
          stroke(-19,-3,38,0,white,1.5);
          for (const s of [-1,1]) stroke(0,16,s*8,-29,white,1.4);
        } else {
          pen.rotate(-.68);
          for (const [color,width] of [[white,8],[orange,5]]) {
            stroke(-4,0,27,0,color,width);
            for (const x of [14,22]) stroke(x,0,0,7,color,width);
            oval(-13,0,9,9,null,color,width);
          }
        }
      });
      sparkle((t-.26)/.62,62,11,8,orange);
      break;
    case 'seashell':
      if (second) {
        // The pearl in the painting comes to life.
        at(51,54-2*lift,0,show,()=>{
          pen.scale(.78,.78);
          face(arc((t-.45)/.23));
        });
        chimes(t);
      } else {
        for (let i=0; i<9; i++) {
          const u = (t-i*.053)/.57, a = .34*i+.21;
          const r = 36*clamp(u*3);
          pearl(50+r*cos(a),46+r*sin(a),5.2,u,i%2 ? '#f7bce5' : '#aeeaff');
        }
      }
      break;
    case 'bubbles':
      for (let i=0; i<4; i++) {
        const u = (t-.13*i)/.61;
        const x = 19+21*i+7*sin(tau*u), y = 90-80*u;
        if (second) {
          pearl(x,y,14,u,'#f8b9f37f');
          at(x,y,.18,fade(u),heart);
        } else {
          pearl(x,y,13,u*.99,'#53bfff77');
          sparkle((u-.63)/.37,x,y,19,gold);
        }
      }
      break;
    case 'window':
      // Keep the art inside the panes, leaving the existing moon or sun visible.
      if (board.classList.contains('night')) {
        if (second) {
          at(60+28*t,36-22*t,-.65,show,()=>{
            stroke(-12,0,12,0,gold,2);
            sparkle(t,0,0,6,orange);
          });
        } else {
          for (const [i,x] of [21,72,85].entries()) sparkle((t-.18*i)/.64,x,68+7*cos(i),8,gold);
        }
      } else if (second) {
        cloud(68+10*sway,32,t);
        for (let i=0; i<2; i++) {
          at(20+50*t,65+16*i,0,show,()=>{
            for (const s of [-1,1]) stroke(0,0,8*s,5*sin(tau*3*t+i)-3,ink,2);
          });
        }
      } else rainbow(50,80,42);
      break;
    case 'balloon':
      if (second) {
        cloud(100-38*t,50,t);
        cloud(45-38*t,78,(t-.2)/.8);
      } else {
        // A string of pennants bows in the breeze below the balloon.
        at(50,68,0,show,()=>{
          for (let i=-2; i<=2; i++) {
            at(15*i,9-2*i*i,.26*sin(tau*2*t+i),1,()=>{
              pen.beginPath();
              pen.moveTo(-7,0);
              pen.lineTo(7,0);
              pen.lineTo(0,12);
              pen.closePath();
              path([pink,gold,green,blue,orange][i+2],white,1.2);
            });
          }
        });
      }
      break;
    case 'traffic-light': {
      // Stay on the left of the signal, near the right edge of the city.
      const sign = Number(button.dataset.signal);
      const color = ['#ec464d',gold,green][sign];
      at(18,18+23*sign,0,show,()=>{
        oval(0,0,13+2*lift,13+2*lift,color,white,1.6);
        if (sign===2) {
          pen.translate(4*sway,0);
          stroke(-8,0,15,0,white,3.4);
          for (const s of [-1,1]) stroke(7,0,-6,s*6,white,3.4);
        } else if (sign===1) {
          for (const s of [-1,1]) stroke(4*s,-5,0,10,ink,4);
        } else stroke(-6,0,12,0,white,4.8);
      });
      break;
    }
    case 'bread':
      if (second) {
        for (let i=0; i<3; i++) {
          const u = (t-.13*i)/.74;
          at(30+18*i,38-16*u,0,fade(u),()=>{
            pen.beginPath();
            pen.moveTo(0,0);
            pen.bezierCurveTo(-12,-8,11,-16,0,-24);
            path(null,'#b36339',5);
            path(null,white,3);
          });
        }
      } else {
        at(52,5+37*clamp(t/.5)**2-6*arc((t-.5)/.3),-.31,show,()=>{
          stroke(-8,3,16,0,orange,15);
          stroke(-8,0,16,0,'#ffe567',15);
          stroke(-8,-3,13,0,white,2);
        });
        sparkle((t-.4)/.6,68,34,10,orange);
      }
      break;
    case 'milk':
      if (second) {
        move(0,0,9*sway);
        for (let i=0; i<8; i++) {
          const u = (t-.05*i)/.65, s = i%2 ? 1 : -1;
          at(50+s*(8+36*u),25-32*arc(u)+56*u*u,s*u,fade(u),()=>oval(0,0,4,6,white,blue,1));
        }
      } else {
        move(-11*lift,0);
        at(76,66,.09*sway,show,()=>{
          pen.beginPath();
          pen.rect(-14,-22,28,42);
          path('#91e7fabb',blue,2);
          const h = 34*clamp(t/.65);
          pen.fillStyle=white;
          pen.fillRect(-12,18-h,24,h);
          stroke(2,9,7,-45,pink,4);
          stroke(9,-36,10,0,pink,4);
        });
      }
      break;
    case 'carrot':
      if (second) {
        move(4*lift,-9*lift,7*sway);
        for (let i=0; i<7; i++) {
          const u = (t-.055*i)/.6;
          at(27+(i%2 ? 1 : -1)*(7+16*u),82-21*arc(u)+16*u*u,2*u,fade(u),
            ()=>oval(0,0,4,3,'#995438','#ffcc83',.8));
        }
      } else {
        move(6*lift,-4*lift);
        at(18,96-18*lift,.27*lift,show,()=>{
          for (const s of [-1,1]) {
            oval(s*7,-17,5,13,white,ink,1);
            oval(s*7,-17,2,9,'#ffa3a3');
          }
          oval(0,0,16,13,white,ink,1);
          pen.scale(.7,.7);
          face(arc((t-.45)/.15));
        });
      }
      break;
    case 'basket':
      if (second) {
        at(50,55-25*lift,0,show,()=>{
          pen.beginPath();
          pen.rect(-17,-23,34,46);
          path(white,blue,1.5);
          for (let i=0; i<3; i++) stroke(-11,-14+7*i,22,0,blue,2.6);
          check(9,14,.93);
        });
      } else {
        check(50,55-34*lift,1+.48*lift);
        sparkle((t-.15)/.62,24,17,11,orange);
        sparkle((t-.34)/.66,80,26,9,orange);
      }
      break;
    default: return false;
  }
  return true;
}
