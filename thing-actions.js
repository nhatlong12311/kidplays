const thingSounds = {
  Cup: ['sounds/splash2.mp3', null],
  Spoon: [null, 'sounds/piano.mp3'],
  Bowl: ['sounds/basket.mp3', 'sounds/drink.mp3'],
  Toothbrush: ['effects/game-star.mp3', null],
  Shoes: ['sounds/splash.mp3', 'sounds/leaf-steps.mp3'],
  Chair: ['effects/cat.mp3', null],
  Scissors: [null, 'effects/heart.mp3'],
  Umbrella: ['sounds/sun.mp3', 'effects/game-star.mp3'],
  Hat: ['effects/game-peek.mp3', 'sounds/flutter.mp3'],
  Ball: [null, 'sounds/shore.mp3'],
  Book: ['sounds/bird.mp3', 'effects/game-star.mp3'],
  Box: ['sounds/balloon.mp3', 'effects/game-peek.mp3'],
  Basket: ['effects/cat.mp3', 'effects/game-star.mp3'],
  'Teddy bear': ['sounds/sleep.mp3', 'sounds/clap.mp3'],
  Blanket: ['effects/star.mp3', 'sounds/sleep.mp3'],
  Soap: ['sounds/bubbles2.mp3', 'sounds/wash.mp3'],
  Coat: [null, 'effects/game-pick.mp3'],
  Mirror: ['effects/cat.mp3', 'effects/game-peek.mp3'],
  Lamp: ['effects/game-rustle.mp3', 'sounds/light.mp3'],
  Clock: ['sounds/sun.mp3', null],
  Door: [null, 'effects/game-rustle.mp3'],
  Fan: [null, 'sounds/bubbles.mp3'],
  Refrigerator: ['sounds/light.mp3', 'sounds/fit.mp3']
};

// Props live on the card canvas, so even a half-finished action can be
// interrupted by another tap without changing the underlying illustration.
function thingAction(word, turn, t, tools) {
  const {pen, at, path, oval, stroke, move, arc, clamp, fade, sparkle, bubbles, call,
    heart, chimes, butterfly, leaves, sleep, white, blue, orange, tau} = tools;
  const {sin, cos, PI} = Math;
  const second = turn === 1;
  const lift = sin(PI*t), sway = lift*sin(tau*t), shake = lift*sin(3*tau*t);
  const show = fade(t), center = '50% 50%';
  const pink = '#f45287', green = '#38b97a', ink = '#48344c', gold = '#ffce3c';
  const rainbow = [pink,orange,gold,green,blue,'#9c66e7'];

  function bead(x,y,r,color) {
    oval(x,y,r,r,color,white,1);
    oval(x-.32*r,y-.38*r,r*.24,r*.19,white);
  }

  function smile(blink) {
    for (const side of [-1,1]) {
      oval(side*6,-2,2,3-2.6*blink,ink);
      oval(side*9,2,2.7,1.6,'#ff9eaa');
    }
    pen.beginPath();
    pen.moveTo(-3,2);
    pen.quadraticCurveTo(0,6,3,2);
    path(null,ink,1.5);
  }

  function pet(bunny, blink, coat = bunny ? white : '#ffbf64') {
    for (const side of [-1,1]) {
      at(side*9,-9,side*.28,1,()=>{
        if (bunny) {
          oval(0,-6,5,13,coat,ink,1);
          oval(0,-6,2.6,9,'#ffa2aa');
        } else {
          pen.beginPath();
          pen.moveTo(-6,2);
          pen.lineTo(0,-10);
          pen.lineTo(6,2);
          path(coat,ink,1);
          oval(0,-4,1.5,2.5,'#ffa2aa');
        }
      });
    }
    oval(0,0,16,13,coat,ink,1);
    smile(blink);
    for (const side of [-1,1]) {
      if (!bunny) {
        stroke(13*side,0,6*side,-1,ink,1);
        stroke(13*side,3,6*side,2,ink,1);
      }
      oval(10*side,11,5,4,coat,ink,1);
    }
  }

  function flower(x,y,color,u) {
    at(x,y,.6*u,fade(u),()=>{
      const size = .5+.55*clamp(4*u);
      pen.scale(size,size);
      for (let j=0; j<5; j++) {
        oval(0,-6,4,5,color,white,.9);
        pen.rotate(tau/5);
      }
      bead(0,0,4,gold);
    });
  }

  function sun(x,y,u) {
    at(x,y,t,fade(u),()=>{
      bead(0,0,9,gold);
      for (let i=0; i<8; i++) {
        stroke(12,0,4,0,orange,2.5);
        pen.rotate(PI/4);
      }
    });
  }

  function balloon(x,y,color,u) {
    at(x,y,.2*sin(tau*u),fade(u),()=>{
      pen.beginPath();
      pen.moveTo(0,10);
      pen.bezierCurveTo(-9,18,7,23,0,31);
      path(null,ink,1);
      oval(0,0,10,12,color,white,1.2);
      oval(-3,-5,2,3,white);
    });
  }

  switch (word) {
    case 'Cup':
      move(0,5*lift);
      at(43,27+5*lift,0,show,()=>{
        const full = clamp(t/.53);
        oval(0,0,26*full,6*full,second ? white : '#ff9a66');
        if (second) {
          // Milk pouring down, then a little splash off the rim.
          if (t<.59) stroke(0,-36,0,36*clamp(t*7),white,8*clamp((.59-t)*12));
        } else {
          stroke(5,1,6,-23,white,5);
          stroke(11,-22,9,0,pink,4);
          for (let i=0; i<4; i++) stroke(6+i*1.4,-i*5,2,.5,pink,2);
          bead(-19,-4,9,gold);
        }
      });
      if (second) bubbles((t-.29)/.71,31);
      break;
    case 'Spoon':
      if (second) {
        move(5*sway,-14*lift,0);
        for (let i=0; i<3; i++) {
          const u = (t-i*.12)/.75;
          at(19+9*i+5*sway, 68-14*lift-25*arc(u/.6),0,fade(u),()=>bead(0,0,5,green));
        }
      } else {
        move(0,0,13*shake,'76% 23%');
        chimes(t);
      }
      break;
    case 'Bowl':
      move(0,6*lift);
      at(50,34+6*lift,0,show,()=>{
        if (second) {
          pen.beginPath();
          pen.rect(-40,-42,80,42);
          pen.clip();
          for (let i=0; i<5; i++) {
            const drop = clamp((t-i*.1)/.35);
            if (drop) bead((i-2)*13,-38+35*drop*drop-(i%2)*7,9*clamp(drop*5),rainbow[i]);
          }
        } else {
          const rise = 28*lift;
          for (let i=-2; i<=2; i++) {
            pen.beginPath();
            pen.moveTo(4*i,-rise);
            pen.bezierCurveTo(4*i-10,-.65*rise,4*i+10,-.23*rise,4*i,0);
            path(null,gold,3);
          }
          for (const dy of [0,5]) stroke(-13,dy-rise,52,-7,'#ae5434',3);
        }
      });
      break;
    case 'Toothbrush':
      if (second) {
        move(6*shake,3*lift,-5*lift);
        at(51,24,.1*sway,show,()=>{
          pen.beginPath();
          pen.moveTo(0,-11);
          pen.bezierCurveTo(17,-20,19,-6,13,7);
          pen.bezierCurveTo(6,26,6,6,0,6);
          pen.bezierCurveTo(-6,6,-6,26,-13,7);
          pen.bezierCurveTo(-19,-6,-17,-20,0,-11);
          path(white,blue,1.6);
          smile(arc((t-.48)/.13));
        });
        sparkle((t-.4)/.54,36,11,9,blue);
      } else {
        move(0,4*lift);
        at(65,20+4*lift,-.57,show,()=>{
          const reach = clamp(t/.55);
          stroke(0,0,19*reach,-3,white,9);
          stroke(0,-1,19*reach,-3,'#23c6af',4);
          oval(19*reach,-4,4.5,4.5,white);
        });
      }
      break;
    case 'Shoes':
      if (second) {
        move(0,-13*arc(t/.48)-5*arc((t-.48)/.35),-6*sway);
        bubbles((t-.38)/.62,84);
      } else {
        move(-5*sway,-4*lift,6*shake);
        for (let i=0; i<5; i++) {
          const u = (t-i*.12)/.51;
          at(16+17*i,84+(i%2)*8,-1.26,fade(u),()=>{
            oval(0,-4,4,6,blue,white,1);
            oval(0,5,3.7,3,blue,white,1);
          });
        }
      }
      break;
    case 'Chair': {
      const fall = clamp(t/.46), bounce = arc((t-.46)/.24);
      move(0,2*bounce);
      at(45,5+41*fall*fall-6*bounce,.12*sway,show,()=>{
        if (second) pet(false,arc((t-.67)/.14),'#f8d9c9');
        else {
          stroke(-15,2,30,0,'#b33566',15);
          stroke(-15,-1,30,0,pink,14);
          for (let i=-1; i<=1; i++) oval(11*i,-2,2,2,white);
        }
      });
      break;
    }
    case 'Scissors':
      if (second) {
        move(0,-5*Math.abs(shake),7*shake,center);
        for (let i=0; i<6; i++) {
          const u = (t-.1*i)/.5;
          at(54+(i%2 ? 1 : -1)*(14+24*u),22-10*arc(u)+56*u*u,4*u,fade(u),
            ()=>stroke(-6,0,12,0,rainbow[i],5));
        }
      } else {
        move(0,7*lift,0);
        at(54,22-5*lift,0,show,()=>{
          const open = clamp((t-.19)/.36);
          pen.scale(.22+1.35*open,1.55);
          heart();
        });
        sparkle((t-.42)/.58,69,10,7,orange);
      }
      break;
    case 'Umbrella':
      if (second) {
        move(4*lift,2*lift,10*lift,center);
        sun(26-10*lift,33-20*lift,t);
      } else {
        move(0,6*lift,0);
        at(50,45,0,show,()=>{
          for (let i=0; i<5; i++) {
            pen.beginPath();
            pen.arc(0,0,44-i*3.6,PI,PI*(1+clamp(t/.67)));
            path(null,rainbow[i],3.8);
          }
        });
      }
      break;
    case 'Hat':
      if (second) {
        move(0,-12*lift,-8*lift,center);
        at(49+6*sway,83-10*lift,.2*sway,show,()=>pet(false,arc((t-.51)/.1),white));
      } else {
        move(0,4*lift,4*sway);
        flower(71,47,pink,t);
        butterfly(t,false);
      }
      break;
    case 'Ball':
      if (second) {
        move(13*sway,0,180*(1-cos(PI*t)), '55% 46%');
        at(54+13*sway,84,0,show,()=>oval(0,0,25,3,'#55528730'));
      } else {
        move(4*sway,5*shake,8*sway,center);
        bubbles(t,73+5*shake);
      }
      break;
    case 'Book':
      if (second) {
        move(0,4*lift);
        // The sun on the existing cover lights up as two birds fly out.
        at(70,32+4*lift,t,show,()=>{
          for (let i=0; i<8; i++) {
            stroke(11,0,5,0,gold,2);
            pen.rotate(PI/4);
          }
        });
        for (let i=0; i<2; i++) {
          const u = (t-i*.2)/.8;
          at(43-22*u+18*i,40-31*u,0,fade(u),()=>{
            for (const s of [-1,1]) stroke(0,0,10*s,-5-7*shake,ink,2.5);
          });
        }
      } else {
        const pull = 21*lift;
        at(70,75,0,show,()=>{
          stroke(0,0,0,pull,pink,7);
          oval(0,pull,8,8,gold,white,1);
        });
        sparkle(t,70,75+pull,7,orange);
      }
      break;
    case 'Box':
      move(0,4*lift,4*shake,center);
      if (second) {
        for (let i=0; i<3; i++) {
          const u = (t-i*.1)/.8;
          balloon(50+(i-1)*(14+26*u),42-32*u-6*(i%2),rainbow[2*i],u);
        }
      } else {
        at(49,56-22*lift,.19*shake,show,()=>pet(true,arc((t-.58)/.12)));
      }
      break;
    case 'Basket':
      move(0,5*lift);
      if (second) {
        at(50+7*sway,33-10*lift,.2*sway,show,()=>pet(false,arc((t-.41)/.16)));
      } else {
        for (let i=0; i<4; i++) flower(20+20*i,31-8*sin(i*PI/3),rainbow[i],(t-.1*i)/.7);
      }
      break;
    case 'Teddy bear':
      if (second) {
        move(0,3*lift,-7*lift,'50% 85%');
        at(100,0,0,1,()=>{ pen.scale(-1,1); sleep(t); });
      } else {
        move(0,-5*Math.abs(shake),8*shake,center);
        balloon(13+5*sway,44-27*t,pink,t);
        balloon(86+5*sway,58-30*t,blue,(t-.21)/.79);
      }
      break;
    case 'Blanket':
      if (second) {
        move(0,-4*lift,3*sway);
        for (let i=0; i<4; i++) {
          const u = (t-i*.11)/.67;
          sparkle(u,21+20*i,62-54*u,12,orange);
        }
      } else {
        at(56,30+2*shake,-.22,show,()=>pet(false,show,'#cca9fb'));
      }
      break;
    case 'Soap':
      if (second) {
        move(0,-7*lift,6*sway,center);
        at(53,53-7*lift,0,show,()=>{
          const r = 42*clamp(3*t);
          oval(0,0,r,r,'#63dfff44',white,1.5);
          pen.beginPath();
          pen.arc(0,0,.83*r,PI*1.21,PI*1.43);
          path(null,white,3);
        });
      } else {
        move(9*shake,0,-8*shake,center);
        bubbles(t,70);
      }
      break;
    case 'Coat':
      if (second) {
        at(49,49+34*lift,0,show,()=>{
          stroke(0,-7,0,7,'#a45f29',9);
          stroke(0,-7,0,7,gold,6);
          oval(0,4,1.5,2.2,ink);
        });
        sparkle((t-.5)/.5,49,44+34*lift,10,orange);
      } else {
        flower(36,56,pink,t);
        flower(64,56,blue,(t-.2)/.8);
      }
      break;
    case 'Mirror':
      at(50+4*sway,50+4*shake,.22*sway,show,()=>{
        if (second) pet(false,arc((t-.5)/.16));
        else {
          pen.scale(1.45,1.45);
          for (const side of [-1,1]) oval(7*side,-2,6,6,'#ffffff33',pink,1.7);
          stroke(-1,-2,2,0,pink,1.6);
          smile(arc((t-.56)/.14));
        }
      });
      break;
    case 'Lamp':
      if (second) {
        at(28,80,.08*sway,show,()=>{
          for (const s of [-1,1]) {
            pen.beginPath();
            pen.moveTo(0,-8);
            pen.quadraticCurveTo(9*s,-14,20*s,-10);
            pen.lineTo(20*s,9);
            pen.lineTo(0,12);
            pen.closePath();
            path(white,blue,1.5);
            for (let i=0; i<3; i++) stroke(4*s,4*i-4,11*s,-1,blue,1);
          }
          sparkle(t,9,-4,8,orange);
        });
      } else {
        for (let i=0; i<4; i++) {
          const u = (t-i*.1)/.7;
          at(33+23*cos(tau*u+2.6*i),80-38*u,sin(9*u),fade(u),()=>{
            oval(0,0,8,8,'#ffd83c77');
            for (const s of [-1,1]) oval(s*3,-3,2,4,white,blue,.7);
            bead(0,0,3,orange);
          });
        }
      }
      break;
    case 'Clock':
      if (second) {
        sun(13+18*t,54-38*arc(t/.66),t/.66);
        at(68,0,0,1,()=>sleep((t-.35)/.65));
      } else {
        move(2*shake,0,9*shake,'50% 36%');
        for (const side of [-1,1]) call(t,50+32*side,28,side>0 ? -.4 : PI+.4,orange);
      }
      break;
    case 'Door':
      if (second) {
        const knock = arc(t/.33)+arc((t-.33)/.33)+arc((t-.66)/.34);
        move(2*knock,0);
        for (let i=0; i<3; i++) call((t-i*.3)/.4,68,44,-.45,orange);
      } else {
        at(50+13*sway,89-32*lift,.26*sway,show,()=>{
          pen.beginPath();
          pen.rect(-18,-12,36,24);
          path(white,blue,1.4);
          for (const side of [-1,1]) stroke(0,2,18*side,-14,blue,1.3);
          pen.scale(.63,.63);
          heart();
        });
      }
      break;
    case 'Fan':
      if (second) {
        leaves(t,-1);
        leaves((t-.17)/.83,1);
      } else {
        for (let i=0; i<7; i++) {
          const u = (t-i*.08)/.52;
          at(50+(i%2 ? 1 : -1)*(12+32*u),44+26*sin(4*u+i),0,fade(u),
            ()=>bead(0,0,4+4*u,'#67edfb88'));
        }
      }
      break;
    case 'Piano':
      if (second) {
        for (let i=0; i<7; i++) {
          const u = (t-.1*i)/.4;
          at(18+10.8*i,53,0,fade(u),()=>stroke(0,0,0,-10*arc(u),rainbow[i%6],7));
        }
      } else {
        at(15+70*t,46-22*arc((t*5)%1),0,show,()=>bead(0,0,7,pink));
      }
      break;
    case 'Refrigerator':
      if (second) {
        for (let i=0; i<6; i++) {
          const u = (t-.08*i)/.6;
          at(63+(i%2 ? 1 : -1)*(8+21*u),17+57*u,u,fade(u),()=>{
            for (let j=0;j<3;j++) {
              stroke(-6,0,12,0,blue,3.5);
              stroke(-6,0,12,0,white,2);
              pen.rotate(PI/3);
            }
          });
        }
      } else {
        for (let i=0; i<3; i++) {
          const u = (t-i*.13)/.74;
          at(96-(59-i*13)*clamp(u*2.5),27+16*i-10*arc(u*2.5),.3*i,fade(u),()=>heart(rainbow[2*i]));
        }
      }
      break;
    default: return false;
  }
  return true;
}
