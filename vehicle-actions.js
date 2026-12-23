// A null entry keeps the original recording for that vehicle.
const vehicleSounds = {
  Car: [null, 'sounds/wash.mp3'],
  Bus: [null, 'sounds/chick.mp3'],
  Airplane: ['effects/game-fly.mp3', null],
  Boat: ['sounds/splash2.mp3', 'sounds/shore.mp3'],
  Bicycle: ['effects/game-star.mp3', null],
  Truck: ['sounds/fit.mp3', null],
  Motorcycle: ['effects/game-win.mp3', null],
  Ambulance: ['effects/heart.mp3', 'sounds/hug.mp3'],
  Taxi: [null, 'sounds/checkout.mp3'],
  Excavator: ['sounds/soil.mp3', 'sounds/treasure.mp3'],
  Sailboat: ['sounds/shore2.mp3', 'sounds/wave.mp3'],
  Rocket: [null, 'effects/game-peek.mp3'],
  'Dump truck': ['sounds/soil.mp3', null],
  Scooter: ['effects/game-win.mp3', 'effects/game-splash.mp3'],
  Tractor: ['sounds/leaf-steps.mp3', null],
  'Fire truck': ['sounds/splash.mp3', 'effects/cat.mp3'],
  'Police car': [null, 'effects/game-star.mp3']
};

function vehicleAction(word, turn, t, tools) {
  if (turn !== 1 && turn !== 2) return false;
  const {pen, at, path, oval, stroke, move, arc, clamp, fade, sparkle, bubbles,
    heart, butterfly, white, blue, orange, tau, toy} = tools;
  const {sin, cos, PI} = Math;
  const lift = sin(PI*t), sway = lift*sin(tau*t), roll = lift*sin(4*tau*t);
  const red = '#ff5252', gold = '#ffcd31', navy = '#2c466b';
  const active = fade(t);

  // Make room for a prop alongside the vehicle without changing the card.
  function stage(x,y,angle,zoom) {
    move(x,y,angle,'50% 50%');
    toy.style.transform += ' scale('+(1-zoom*active)+')';
  }

  function box(color) {
    pen.beginPath(); pen.rect(-10,-9,20,18);
    path(color,white,1.3);
    if (color===white) {
      stroke(-5,0,10,0,red,4); stroke(0,-5,0,10,red,4);
    } else {
      stroke(-8,0,16,0,gold,3); stroke(0,-7,0,14,gold,3);
    }
  }

  function smile() {
    for (const x of [-3,3]) oval(x,-1,1.1,1.5,navy);
    pen.beginPath(); pen.arc(0,1,2.7,.2,PI-.2);
    path(null,navy,1.2);
  }

  function coin(u,x,y) {
    at(x,y,0,fade(u),()=>{
      pen.scale(.3+.7*Math.abs(cos(tau*u)),1);
      oval(0,0,10,10,gold,'#d58419',1.4);
      oval(0,0,7,7,null,white,1.3);
    });
  }

  function waves() {
    at(0,90,0,active,()=>{
      for (let i=0;i<2;i++) {
        pen.beginPath();
        for (let x=4;x<98;x+=2) pen.lineTo(x,5*i+1.8*sin(.25*x+2*tau*t+i));
        path(null,white,4.3);
        path(null,i?'#4acad5':blue,2.4);
      }
    });
  }

  function cones(direction) {
    move(-6*direction*sway,-2*roll,4*sway);
    for (let i=0;i<3;i++) {
      const u=(t-.2*i)/.6;
      at(50+direction*(56-112*u),92,0,fade(u),()=>{
        pen.beginPath(); pen.moveTo(-7,0); pen.lineTo(0,-16); pen.lineTo(7,0); pen.closePath();
        path('#ff752f',white,1.3);
        stroke(-2,-6,4,0,white,3); stroke(-8,0,16,0,navy,3);
      });
    }
  }

  function flower(x,y,u,color) {
    at(x,y,0,fade(u),()=>{
      const h=11*clamp(4*u);
      stroke(0,0,0,-h,'#469e56',2);
      oval(4,-4,4,2,'#6fb541');
      pen.translate(0,-h);
      for (let i=0;i<5;i++) {
        oval(4,0,3.7,3.1,color,white,.8);
        pen.rotate(tau/5);
      }
      oval(0,0,3,3,gold);
    });
  }

  switch (word) {
    case 'Car': case 'Police car':
      if (turn===1) {
        // Brake at red, then drive away on green.
        const go=clamp((t-.46)/.54);
        stage(-10*active+14*arc(go),0,2*arc(t/.24)-3*arc(go),.18);
        at(94+8*go,41,0,active,()=>{
          stroke(0,8,0,32,navy,3);
          stroke(0,-12,0,24,white,21);
          stroke(0,-12,0,24,navy,18);
          const signal=t<.46?0:2;
          [red,gold,'#37df80'].forEach((color,i)=>{
            oval(0,(i-1)*12,5,5,i===signal?color:'#182942',i===signal?white:null,1.1);
          });
        });
      } else if (word==='Car') {
        move(0,-2*lift,3*sway);
        for (let i=0;i<12;i++) {
          const u=(t-.035*(i*5%12))/.61, r=5+i%4;
          at(6+i*8+4*sin(7*u+i),78-72*u,0,fade(u),()=>{
            oval(0,0,r,r,'#76e8ffac',white,1.2);
            oval(-2,-2,1.7,1.7,white);
          });
        }
        sparkle((t-.49)/.45,24,30,12,blue);
        sparkle((t-.6)/.4,77,53,10,orange);
      } else {
        // The star on the door grows into a gold badge.
        move(0,-2*lift);
        at(49,58-37*lift,.2*roll,active,()=>{
          oval(0,0,17,17,navy,gold,3);
          pen.beginPath();
          for (let i=0;i<10;i++) {
            const r=i%2?7:14;
            pen.lineTo(r*sin(i*PI/5),-r*cos(i*PI/5));
          }
          pen.closePath(); path(gold,white,1);
        });
        for (const side of [-1,1]) sparkle(t,49+side*30,19,8,orange);
      }
      break;
    case 'Bus':
      if (turn===1) {
        move(0,-2*lift);
        for (let i=0;i<3;i++) {
          const u=(t-.1*i)/.8;
          at(14+15*i,52-3*i-2*lift-4*arc(u),.15*sin(10*u),fade(u),()=>{
            oval(0,0,7.5,7.5,['#ffd49f','#d99462','#ffdaaf'][i],white,1);
            oval(0,-6,7,2.9,['#844025','#55332c','#cb7022'][i]);
            smile();
          });
        }
      } else {
        stage(-9*lift,-6*lift,0,.2);
        for (let i=0;i<3;i++) {
          const u=(t-.12*i)/.76;
          at(100-96*u,87-3*Math.abs(sin(4*tau*u)),0,fade(u),()=>{
            oval(1,0,9,6,gold,white,1.1);
            oval(-4,-6,6,6,gold,white,1);
            oval(-6,-7,1,1,navy); stroke(-10,-4,-3,0,orange,3);
          });
        }
      }
      break;
    case 'Train':
      if (turn===1) {
        stage(8*lift,0,roll,.14);
        at(6,70,0,active,()=>{
          stroke(0,0,0,20,navy,4);
          pen.rotate(-1.46*clamp((t-.12)/.42));
          stroke(0,0,43,0,white,6);
          for (let i=0;i<4;i++) stroke(1+i*12,0,4,0,red,5);
        });
        for (let i=0;i<6;i++) {
          const u=(t-.08*i)/.6;
          at(110*u,90,0,fade(u),()=>stroke(-4,0,8,0,'#94634c',4));
        }
      } else {
        move(-8*sway,-2*roll,0,'50% 83%');
        toy.style.transform+=' scale('+(1-.48*arc(t/.76))+')';
        at(50,66,0,fade(t/.92),()=>{
          pen.beginPath(); pen.moveTo(-48,20); pen.arc(0,0,48,PI,tau); pen.lineTo(48,20);
          path(null,white,10); path(null,'#a96043',8);
          for (let i=0;i<11;i++) {
            stroke(-44,0,-8,0,'#ffd497',1.8);
            pen.rotate(PI/10);
          }
        });
      }
      break;
    case 'Airplane':
      if (turn===1) {
        stage(9*lift,-10*lift,5*sway,.16);
        at(23+9*lift,57-10*lift,-.41,active,()=>{
          [red,orange,gold,'#45c487',blue].forEach((c,i)=>{
            pen.beginPath(); pen.moveTo(0,i*3);
            pen.quadraticCurveTo(-26,14+i*3,-54,3+i*3+5*roll);
            path(null,c,3.2);
          });
        });
      } else {
        const land=arc((t-.1)/.88);
        stage(-6*sway,15*land,24*land,.12);
        at(50,90,0,active,()=>{
          stroke(-47,0,94,0,navy,7);
          for (let i=0;i<6;i++) stroke(-44+17*i-12*(t*3%1),0,7,0,gold,2);
        });
      }
      break;
    case 'Boat': case 'Sailboat': {
      const sail=word==='Sailboat';
      stage((sail?-10:7)*lift,4*lift+2*roll,5*sway,.19);
      waves();
      if (turn===1 && !sail) {
        for (const side of [-1,1]) {
          const u=(t-(side>0?.34:0))/.66;
          at(50+side*(49-28*u),88-29*arc(u),side*(1-2*u),fade(u),()=>{
            pen.scale(-side,1);
            stroke(-7,0,-5,-4,orange,3); stroke(-7,0,-5,4,orange,3);
            oval(0,0,8,5,orange,white,1.2); oval(4,-1,1,1,navy);
          });
        }
      } else if (turn===1) {
        for (let i=0;i<3;i++) {
          const u=(t-.14*i)/.72;
          at(55+41*u,12+10*i,0,fade(u),()=>{
            for (const side of [-1,1]) {
              pen.beginPath(); pen.moveTo(0,0);
              pen.quadraticCurveTo(5*side,-9,11*side,4*sin(4*tau*u));
              path(null,white,3.7); path(null,navy,1.9);
            }
          });
        }
      } else if (sail) {
        at(90,32,0,active,()=>{
          stroke(0,5,0,49,red,14);
          for (let i=0;i<3;i++) stroke(-3,15+i*14,6,0,white,7);
          stroke(-8,6,16,0,navy,3);
          oval(0,0,7,7,gold,navy,2);
          pen.rotate(.34*sin(2*tau*t));
          pen.beginPath(); pen.moveTo(0,0); pen.lineTo(-51,-9); pen.lineTo(-51,9);
          path('#ffde529c');
        });
      } else {
        at(13+6*t,53-34*lift,t,active,()=>{
          oval(0,0,11,11,gold,white,1.5);
          for (let i=0;i<9;i++) {stroke(14,0,4,0,orange,2.5); pen.rotate(tau/9);}
        });
      }
      break;
    }
    case 'Bicycle': case 'Tractor':
      if (turn===1) {
        const bike=word==='Bicycle';
        move(bike?0:9*lift,bike?6*lift:-5*lift);
        ['#ea528a','#9064e8','#fd7449'].forEach((c,i)=>{
          flower(bike?72+8*i:15+30*i,bike?30+6*lift-6*(i%2):99,(t-.12*i)/.76,c);
        });
      } else if (word==='Bicycle') {
        move(5*sway,-2*lift);
        for (const x of [20,82]) {
          at(x+5*sway,65-2*lift,2*tau*t,active,()=>{
            for (let i=0;i<6;i++) {stroke(2,0,15,0,'#d9912d',1.6); pen.rotate(tau/6);}
          });
        }
        butterfly(t,true);
      } else {
        stage(11*lift,0,roll,.22);
        at(8+5*lift,74,3*t,active,()=>{
          oval(0,0,15,15,'#ffd56c','#ba7629',1.3);
          pen.beginPath();
          for(let i=0;i<16;i+=.25) pen.lineTo(.8*i*cos(i),.8*i*sin(i));
          path(null,'#c88932',1.6);
        });
      }
      break;
    case 'Truck': case 'Dump truck':
      if (turn===2) cones(word==='Truck'?-1:1);
      else if (word==='Truck') {
        move(0,3*arc((t-.33)/.25)+3*arc((t-.6)/.25));
        for (let i=0;i<2;i++) {
          const u=(t-.24*i)/.74;
          at(63+i*19,2+(17+4*i)*clamp(u*2)**2-3*arc((u-.5)/.27),.15,fade(u),()=>box(i?red:blue));
        }
      } else {
        stage(9*lift,0,8*lift,.19);
        for (let i=0;i<16;i++) {
          const u=clamp((t-.027*i)/.43);
          at(28-20*u+i%5*3,29+u*u*(47+i%4*3),i,active,()=>oval(0,0,5,4,'#ce8b4e','#ad6c35',.7));
        }
      }
      break;
    case 'Helicopter':
      if (turn===1) {
        stage(4*sway,-13*lift,0,.18);
        const end=81+8*arc(t/.5)-8*arc((t-.5)/.5);
        at(46+4*sway,end,0,active,()=>{
          stroke(0,-10,0,72-13*lift-end,navy,1.7); box(red);
        });
      } else {
        move(0,-7*lift,3*sway);
        at(29,61-7*lift,0,active,()=>{
          const x=18+32*sin(2*tau*t),y=32+7*lift;
          pen.beginPath(); pen.moveTo(0,0); pen.lineTo(x-15,y); pen.lineTo(x+15,y);
          path('#ffdb52a6'); oval(x,y,15,4,gold,white,1.2);
        });
      }
      break;
    case 'Motorcycle': case 'Scooter':
      if (turn===1) {
        const dir=word==='Scooter'?-1:1;
        stage(-dir*9*sway,-2*roll,3*sway,.1);
        at(50+43*dir,8,-.2*dir+.1*roll,active,()=>{
          stroke(0,0,0,46,navy,2.6);
          pen.scale(-dir,1);
          for(let i=0;i<20;i++) {
            pen.beginPath(); pen.rect(i%5*5,Math.floor(i/5)*5,5.1,5.1);
            path(i%2?white:navy);
          }
        });
      } else if (word==='Scooter') {
        move(5*sway,-10*arc(t/.58)-4*arc((t-.58)/.32),8*sway);
        at(50,92,0,active,()=>oval(0,0,43,5,'#8adffa',white,1));
        bubbles((t-.52)/.48,91);
      } else {
        move(-5*lift,0,2*sway);
        at(77-5*lift,36,.15*roll,active,()=>{
          pen.beginPath(); pen.moveTo(0,0); pen.lineTo(34,-14); pen.lineTo(34,13);
          path('#ffdf51be'); oval(0,0,6,6,gold,white,1.5);
        });
        sparkle(t,77-5*lift,36,10,orange);
      }
      break;
    case 'Ambulance':
      if (turn===1) {
        const beat=.35*lift+.7*arc(t/.38)+.6*arc((t-.45)/.42);
        move(0,-3*beat);
        at(50,13,0,active,()=>{
          pen.beginPath(); pen.moveTo(-40,0); pen.lineTo(-18,0); pen.lineTo(-11,8*beat);
          pen.lineTo(-4,-12*beat); pen.lineTo(5,6*beat); pen.lineTo(12,0); pen.lineTo(29,0);
          path(null,white,5); path(null,red,2.5);
          pen.translate(35,0); heart();
        });
      } else {
        stage(10*lift,0,roll,.2);
        at(19-12*lift,58+25*clamp(t*2)-12*arc(t*2),-.4*sway,active,()=>box(white));
        sparkle((t-.45)/.48,9,61,9,red);
      }
      break;
    case 'Taxi':
      if (turn===1) {
        stage(7*lift,0,-2*sway,.13);
        at(7+33*clamp(t/.58),15+11*clamp(t/.58)-6*arc(t/.58),-.25*sway,active,()=>{
          stroke(-4,-8,0,-4,navy,2); stroke(4,-8,0,-4,navy,2); stroke(-4,-12,8,0,navy,2);
          stroke(-6,0,12,0,blue,16); stroke(-6,-6,0,12,navy,2); stroke(6,-6,0,12,navy,2);
        });
      } else {
        move(0,2*roll);
        for(let i=0;i<3;i++) {
          const u=(t-.18*i)/.64;
          coin(u,7+36*u,52-29*u-24*arc(u));
        }
      }
      break;
    case 'Rocket':
      if (turn===1) {
        stage(8*lift,-6*lift,6*sway,.2);
        at(30-18*t,8+35*t,-.36,active,()=>{
          oval(0,0,21,6,null,'#8355b6',3);
          oval(0,0,13,13,'#af7ee8',white,1.2);
          oval(-4,-6,5,2,'#d7b8fa');
          pen.beginPath(); pen.ellipse(0,0,21,6,0,0,PI);
          path(null,gold,3);
        });
        sparkle(t/.75,77,68,8,orange);
        sparkle((t-.3)/.7,93,79,6,blue);
      } else {
        // A little pilot peers through the porthole.
        move(0,2*roll,11*sway,'73% 23%');
        at(73,23+2*roll,.23*sway,active,()=>{
          oval(0,0,15,15,navy,white,1.3);
          for(const side of [-1,1]) {
            stroke(3*side,-4,3*side,-6,'#8de244',1.8);
            oval(6*side,-10,2,2,gold);
          }
          oval(0,1,10,8,'#9dec53'); smile();
        });
        at(87,63-18*t,.16,fade((t-.23)/.77),heart);
      }
      break;
    case 'Excavator': case 'Bulldozer': {
      const dig=word==='Excavator', snow=!dig && turn===2;
      stage(9*sway,dig?4*roll:-2*roll,dig?-4*roll:0,.13);
      if (dig && turn===2) {
        coin(t,21+9*sway,88-51*lift);
        sparkle((t-.2)/.57,11,25,9,orange);
      } else {
        for(let i=0;i<11;i++) {
          const u=(t-.05*i)/.5;
          at(32+9*sway-(26+i%3*5)*u,83-(11+i%4*5)*arc(u)+8*u,i+3*u,fade(u),()=>{
            oval(0,0,4.5,3.6,snow?white:'#be8049',snow?'#80cbec':'#945938',.8);
          });
          if(snow) at(6+9*i,77*u,0,fade(u),()=>oval(0,0,2.5,2.5,white,'#80cbec',.6));
        }
      }
      break;
    }
    case 'Fire truck':
      if (turn===1) {
        move(0,1.2*roll);
        at(41,48,0,active,()=>{
          stroke(0,0,-12,-22,navy,5);
          pen.beginPath(); pen.moveTo(-12,-22);
          const reach=clamp(t*3)*clamp((1-t)*3);
          for(let i=0;i<=30;i++) {
            const u=reach*i/30;
            pen.lineTo(-12-33*u,-22-23*arc(u)+56*u*u);
          }
          path(null,white,4); path(null,'#50bdf1',2.5);
          for (let i=0;i<15;i++) {
            const u=(t-.042*i)/.4;
            at(-12-33*u+8*u*sin(i*9),-22-23*arc(u)+56*u*u,u,fade(u),()=>oval(0,0,2.5,3,'#50bdf1',white,.8));
          }
        });
      } else {
        toy.classList.add('acting');
        at(10+34*clamp((t-.37)/.44),7+22*clamp((t-.37)/.44),.2*roll,fade(t/.95),()=>{
          pen.beginPath(); pen.moveTo(-9,0); pen.lineTo(-9,-10); pen.lineTo(0,-2);
          pen.lineTo(9,-10); pen.lineTo(9,0); path(orange,white,1.2);
          oval(0,1,10,8,orange,white,1.2); smile();
        });
      }
      break;
    default: return false;
  }
  return true;
}
