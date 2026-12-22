const bodySounds = {
  Head: ['effects/game-star.mp3', 'sounds/piano.mp3'],
  Eye: ['sounds/light.mp3', 'sounds/flutter.mp3'],
  Ear: ['sounds/piano.mp3', 'sounds/shore2.mp3'],
  Nose: ['sounds/nose.mp3', 'effects/game-pop.mp3'],
  Mouth: ['sounds/bubbles2.mp3', 'sounds/piano.mp3'],
  Hand: ['sounds/ball.mp3', 'sounds/flutter.mp3'],
  Arm: ['sounds/up.mp3', 'effects/game-win.mp3'],
  Foot: ['sounds/ball.mp3', 'sounds/splash2.mp3'],
  Hair: ['effects/game-rustle.mp3', 'effects/game-star.mp3'],
  Teeth: ['sounds/wash.mp3', 'effects/game-crunch.mp3'],
  Tongue: ['effects/game-munch.mp3', 'effects/game-pop.mp3'],
  Chin: ['effects/game-peek.mp3', 'effects/game-star.mp3'],
  Knee: ['effects/game-pick.mp3', 'sounds/jump.mp3'],
  Leg: ['sounds/ball.mp3', 'sounds/leaf-steps.mp3'],
  Elbow: ['effects/game-pick.mp3', 'sounds/flutter.mp3'],
  Finger: ['sounds/light.mp3', 'effects/game-star.mp3'],
  Toes: ['sounds/splash.mp3', 'effects/game-pop.mp3']
};

function bodyAction(word, turn, t, tools) {
  const {pen, at, path, oval, stroke, move, arc, fade, clamp, sparkle, bubbles, heart, chimes,
    butterfly, puffs, leaves, white, blue, orange, tau} = tools;
  const {sin,cos,PI} = Math;
  const second = turn === 1;
  const lift = sin(t*PI), sway = lift*sin(t*tau), show = fade(t);
  const ink = '#344675', gold = '#ffcb29', pink = '#f65384', mint = '#20c4a4';
  // Both the prop and the painting follow the same contact point.
  function glasses(x,y,size) {
    at(x,y,0,show,()=>{
      pen.scale(size,size);
      stroke(-35,0,70,0,ink,3);
      for (const side of [-1,1]) {
        oval(side*15,0,12.8,11.5,'#83edff4a',ink,3);
        stroke(side*15-6,-3,3,-3,white,2);
      }
    });
  }
  function flower(x,y,angle) {
    at(x,y,angle,show,()=>{
      stroke(0,3,0,23,'#409658',3);
      oval(5,16,7,3,'#65bc58');
      for (let i=0;i<6;i++) at(0,0,i*tau/6,1,()=>oval(0,9,5.4,8,pink,white,1));
      oval(0,0,7,7,gold,white,1.3);
    });
  }
  function kick(x,dir) {
    const u = clamp((t-.31)/.62);
    const windup = arc(t/.24), swing = arc((t-.22)/.36);
    move(dir*(7*swing-6*windup),-6*swing,dir*(11*windup-8*swing),'50% 10%');
    at(x+dir*(16*u-9*(1-show)),76-55*arc(u)-5*u,dir*6*u,fade(t),()=>{
      oval(0,0,12,12,'#fff5cd',blue,1.9);
      for (let i=0;i<4;i++) at(0,0,i*PI/2,1,()=>{
        pen.beginPath(); pen.moveTo(0,0); pen.arc(0,0,11,.1,1.06); pen.closePath();
        path(i%2?'#ff6161':blue);
      });
      oval(0,0,3,3,gold);
    });
    sparkle((t-.29)/.32, x-dir*7, 72, 9, orange);
  }
  function soapBubbles(x,y,dx) {
    for (let i=0;i<5;i++) {
      const u = (t-i*.09)/.60;
      const r = (i%2?6:10)*Math.sqrt(clamp(u*4));
      at(x+dx*u+5*sin(tau*u+i),y-(46+i*4)*u,0,fade(u),()=>{
        oval(0,0,r,r,'#99efff97',white,2);
        oval(0,0,r,r,null,blue,.8);
        oval(-.4*r,-.48*r,.23*r,.18*r,white);
      });
    }
  }
  function medal(x,y) {
    at(x,y,.22*sway,show,()=>{
      for (const side of [-1,1]) stroke(0,7,side*8,16,pink,8);
      oval(0,0,15,15,gold,white,2);
      oval(0,0,11,11,'#ff9c24',white,1.2);
      pen.beginPath();
      for (let i=0;i<10;i++) {
        const a=i*PI/5, r=i%2?4.5:9;
        pen.lineTo(sin(a)*r,-cos(a)*r);
      }
      path(white);
    });
    sparkle((t-.21)/.65,x+10,y-10,7,orange);
  }
  function patch(x,y,angle) {
    at(x,y-42*(1-show),angle,show,()=>{
      stroke(-14,0,28,0,white,20);
      stroke(-14,0,28,0,mint,17);
      for (const side of [-1,1]) for (const row of [-3,3]) {
        for (const d of [12,17]) oval(d*side,row,1.2,1.2,white);
      }
      heart(pink);
    });
  }
  switch (word) {
    case 'Head':
      if (second) {
        move(0,9*show);
        at(48,19-30*(1-show)+2*sin(tau*2*t),-.16,show,()=>{
          pen.beginPath();
          pen.moveTo(-20,10); pen.lineTo(-24,-10); pen.lineTo(-10,-2);
          pen.lineTo(0,-16); pen.lineTo(10,-2); pen.lineTo(24,-10);
          pen.lineTo(20,10); pen.closePath();
          path(gold,'#df8525',1.8);
          stroke(-18,7,36,0,orange,3);
          for (const x of [-24,0,24]) oval(x,x?-10:-16,3,3,pink,white,1);
          oval(0,0,4,5,blue,white,1.4);
        });
        sparkle(t,81,17,9,orange);
      } else {
        move(0,2*sin(3*tau*t)*lift);
        at(60,50+2*sin(3*tau*t)*lift-31*(1-show),-.22,1,()=>glasses(0,0,.75));
        chimes(t);
      }
      break;
    case 'Eye':
      if (second) {
        at(50,55,.42*sway,show,()=>{
          stroke(19,20,21,21,ink,11);
          stroke(20,21,19,19,orange,7);
          oval(0,0,29,29,'#8ee9fd39',white,7);
          oval(0,0,29,29,null,blue,4.8);
          pen.beginPath(); pen.arc(0,0,23,-2.81,-2.05); path(null,white,3);
        });
        sparkle((t-.16)/.76,76,36,9,blue);
      } else {
        move(2*sway,0,-5*sway,'50% 50%');
        butterfly(t,true);
      }
      break;
    case 'Ear':
      if (second) {
        chimes(t);
        move(0,-2*lift,5*sin(tau*3*t)*lift);
      } else {
        // Hold a little seashell by the ear.
        const x = 18+9*show;
        at(x,59+2*sway,-.44,show,()=>{
          for (let i=-3;i<=3;i++) at(0,8,i*.30,1,()=>{
            oval(0,-14,5.6,15,i%2?'#ff9185':'#ffd49e',white,1.4);
          });
          oval(0,8,9,4,'#ff987d',white,1.5);
        });
        bubbles(t,90);
      }
      break;
    case 'Nose':
      if (second) {
        move(0,-7*show+2*sin(tau*3*t)*lift);
        flower(34+6*lift,77+21*(1-show),-.64);
        for (let i=0;i<3;i++) {
          const u=(t-.18-i*.14)/.51;
          at(42+9*u+3*sin(tau*u),67-17*u,0,fade(u),()=>oval(0,0,2,2,'#fb84bb',white,1));
        }
      } else {
        move(0,-7*arc(t/.37)+6*arc((t-.37)/.28));
        for (const dir of [-1,1]) puffs((t-.29)/.71,50+dir*13,70,37*dir,19,'#b8e4ff');
      }
      break;
    case 'Mouth':
      if (second) {
        move(-5*lift,2*lift);
        soapBubbles(53,55,41);
      } else {
        move(0,-3*lift,8*sin(tau*2*t)*lift,'50% 50%');
        chimes(t);
      }
      break;
    case 'Hand':
      if (second) {
        const u = clamp((t-.03)/.9);
        const y = 53-37*arc(u/.54)-14*arc((u-.54)/.32)-3*arc((u-.86)/.14);
        at(50+6*sway,y,tau*t,show,()=>{
          oval(0,0,13,13,'#ff6b48',white,1.2);
          stroke(-10,0,20,0,gold,3.3);
          stroke(0,-10,0,20,gold,3.3);
          oval(-5,-6,2,2,white);
        });
        move(6*sway,3*arc((u-.49)/.13));
      } else {
        move(4*lift,0,6*sway);
        butterfly(t,false);
      }
      break;
    case 'Arm':
      if (second) {
        const y = 9*show+4*sin(tau*2*t)*lift;
        move(0,y);
        at(48,12+y,.1*sway,show,()=>{
          for (const side of [-1,1]) stroke(10*side,0,18*side,0,ink,5);
          for (const side of [-1,1]) {
            stroke(side*19,-11,0,22,white,12);
            stroke(side*19,-11,0,22,blue,9);
            stroke(side*27,-6,0,12,ink,6.5);
          }
        });
      } else {
        move(0,-3*lift);
        medal(63,61-3*lift);
      }
      break;
    case 'Foot': case 'Leg':
      if (second) {
        kick(word==='Foot'?16:80,word==='Foot'?-1:1);
      } else if (word==='Foot') {
        move(0,-15*arc(t/.38)+3*arc((t-.38)/.23));
        bubbles((t-.29)/.71,85);
      } else {
        move(7*sway,-10*Math.abs(sin(tau*t)),-11*sway,'40% 10%');
        leaves(t,1); leaves(t-.1,-1);
      }
      break;
    case 'Hair':
      if (second) {
        at(20+62*clamp((t-.08)/.78),49-9*lift,.29*sway,show,()=>{
          for (let i=-4;i<=4;i++) stroke(4*i,0,0,13,'#6551b2',2.5);
          stroke(-17,-3,32,0,white,11);
          stroke(-17,-3,32,0,'#a270eb',8);
          stroke(-16,-4,29,0,'#d0bbff',2.5);
        });
      } else {
        at(73,32-32*(1-show),.44+.14*sway,show,()=>{
          for (const side of [-1,1]) {
            oval(11*side,0,12,11,pink,white,1.4);
            for (const y of [-4,4]) oval(15*side,y,1.9,1.9,white);
          }
          oval(0,0,7,7,'#fa91bb',white,1.6);
        });
        sparkle(t,91,17,8,orange);
      }
      break;
    case 'Teeth':
      if (second) {
        at(50+21*sin(4*tau*t)*lift,49+5*sin(tau*t),.22,show,()=>{
          stroke(-10,6,51,0,white,10);
          stroke(-10,6,51,0,mint,7);
          for (let i=-3;i<=3;i++) stroke(i*3,2,0,-9,white,2.7);
        });
        soapBubbles(52,53,16);
      } else {
        const bite = arc((t-.23)/.32)+arc((t-.58)/.31);
        move(0,2*bite);
        at(51,69-9*bite+24*(1-show),.23*sway,show,()=>{
          pen.scale(1-.3*clamp((t-.36)/.4),1);
          stroke(0,-9,4,-11,ink,3);
          oval(10,-15,7,4,'#66b742');
          for (const dir of [-1,1]) oval(dir*7,2,12,15,'#f53e41');
          oval(-10,-6,3,4,'#ffe3a8');
        });
        for (const dir of [-1,1]) sparkle((t-.32)/.52,51+dir*26,49,8,orange);
      }
      break;
    case 'Tongue':
      if (second) {
        at(39+7*sway,77+27*(1-show),.44,show,()=>{
          pen.beginPath(); pen.moveTo(-14,0); pen.lineTo(0,29); pen.lineTo(14,0);
          path('#f2a651',white,1.6);
          oval(0,-3,16,14-3*lift,'#ff90b1',white,1.8);
          for (let i=-2;i<=2;i++) stroke(5*i,-4-3*(i%2),1,-2,i%2?white:gold,1.6);
        });
      } else {
        const gum = arc(t/.84);
        move(0,-4*gum);
        at(50,61,0,1,()=>{
          if (t<.7) {
            const r=27*clamp(t/.71);
            oval(0,0,r,r,'#ff81cdeb',white,1.8);
            oval(-.42*r,-.54*r,.21*r,.14*r,white);
          } else {
            for (let i=0;i<9;i++) at(0,0,i*tau/9,fade((t-.69)/.31),()=>{
              stroke(0,27+28*(t-.7),0,7,pink,3.4);
            });
          }
        });
      }
      break;
    case 'Chin':
      if (second) {
        // A soft costume beard unfurls beneath the chin.
        at(53,43+2*sway,0,show,()=>{
          pen.scale(1,show);
          for (const [x,y,r] of [[-12,-3,7],[-16,6,9],[18,2,10],[5,7,14],[-5,17,12],[13,14,11],[3,24,9]]) {
            oval(x,y,r,r,'#f2faff','#c5dbfb',1.1);
          }
          oval(2,9,16,14,white);
        });
      } else {
        move(0,2*sway);
        medal(43,53+2*sway);
      }
      break;
    case 'Knee': case 'Elbow': {
      const knee=word==='Knee';
      if (second) {
        patch(knee?31:53,knee?46:68,knee?-.73:.52);
      } else if (knee) {
        const bounce = arc(t/.49)+.55*arc((t-.49)/.32)+.19*arc((t-.81)/.19);
        move(0,-9*bounce,5*sway);
        for (let i=0;i<3;i++) sparkle((t-.14*i)/.61,8+i*9,65-i*18,9,orange);
      } else {
        move(0,-4*lift,6*sway,'50% 20%');
        at(-19,36,0,1,()=>butterfly(t,false));
      }
      break;
    }
    case 'Finger':
      if (second) {
        const press = arc((t-.19)/.29)+arc((t-.56)/.29);
        move(0,18*show-7*press);
        at(45,14-5*press,0,show,()=>{
          oval(0,0,13,13,press>.55?gold:orange,white,2);
          for (let i=0;i<8;i++) at(0,0,i*PI/4,press,()=>stroke(0,17,0,6,gold,3));
        });
      } else {
        move(18*sway,14*lift);
        for (let i=0;i<5;i++) {
          const u=t-.05*i;
          sparkle(u,45+18*sin(tau*u)*sin(PI*u),8+14*sin(PI*u)+3*i,10-i*1.5,i%2?pink:orange);
        }
      }
      break;
    case 'Toes':
      if (second) {
        move(0,-6*lift,6*sin(tau*2*t)*lift);
        bubbles(t,67);
      } else {
        // Each toe gets a small blossom in turn.
        for (const [i,[x,y]] of [[25,26],[45,28],[60,35],[74,42],[86,49]].entries()) {
          const u=(t-.11*i)/.56;
          at(x,y-11*arc(u),.33*sin(tau*u),fade(u),()=>{
            pen.scale(.56-.05*i,.56-.05*i);
            flower(0,0,0);
          });
        }
      }
      break;
  }
}
