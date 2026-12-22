// Extra sounds are layered after the English word, just like the first tap.
const fruitSounds = {
  Apple: ['effects/game-crunch.mp3', 'effects/game-peek.mp3'],
  Banana: ['effects/game-rustle.mp3', 'effects/game-star.mp3'],
  Orange: ['sounds/drink.mp3', 'effects/game-pop.mp3'],
  Strawberry: ['effects/game-splash.mp3', 'effects/heart.mp3'],
  Grapes: ['effects/game-pop.mp3', 'sounds/drink.mp3'],
  Watermelon: ['effects/game-pop.mp3', 'effects/game-star.mp3'],
  Pineapple: ['effects/game-fly.mp3', 'sounds/sun.mp3'],
  Pear: ['effects/game-crunch.mp3', 'sounds/flutter.mp3'],
  Mango: ['effects/game-pop.mp3', 'sounds/drink.mp3'],
  Peach: ['effects/heart.mp3', 'effects/game-munch.mp3'],
  Cherries: ['effects/game-pop.mp3', 'effects/heart.mp3'],
  Lemon: ['effects/game-peek.mp3', 'sounds/drink.mp3'],
  Coconut: ['sounds/drink.mp3', 'sounds/up.mp3'],
  Avocado: ['sounds/up.mp3', 'effects/heart.mp3'],
  Kiwi: ['effects/game-fly.mp3', 'sounds/drink.mp3'],
  Blueberries: ['effects/game-pop.mp3', 'effects/game-star.mp3'],
  'Dragon fruit': ['sounds/flutter.mp3', 'effects/game-star.mp3']
};

function fruitAction(word, turn, t, tools) {
  const {pen, at, path, oval, stroke, move, arc, clamp, fade, sparkle, heart, butterfly,
    white, blue, orange, tau, toy} = tools;
  const {sin, cos, PI} = Math;
  const second = turn === 1;
  const lift = sin(PI*t), sway = sin(tau*t)*lift;
  const show = clamp(t/.26)*clamp((1-t)/.22);

  // Leave the original fruit visible beside the glass as the juice rises.
  function juice(color) {
    const squeeze = arc((t-.2)/.24)+arc((t-.49)/.24);
    toy.style.transform = 'translate('+(-18*show)+'%,'+(-15*show)+'%) rotate('+(24*show)+'deg) scale('+
      (1-.38*show-.1*squeeze)+','+(1-.38*show+.04*squeeze)+')';
    for (let i=0; i<6; i++) {
      const u = (t-.19-.06*i)/.28;
      at(48+24*u, 46-15*arc(u)+26*u*u, 2*u, fade(u), () => oval(0,0,2.8,4,color,white,.9));
    }
    at(73, 76, 0, show, () => {
      stroke(6, 8, 5, -35, '#ee5c89', 3);
      stroke(11, -27, 9, -4, '#ee5c89', 3);
      pen.beginPath();
      pen.moveTo(-17,-18); pen.lineTo(17,-18); pen.lineTo(13,18); pen.lineTo(-13,18); pen.closePath();
      path('#bce9ff78', blue, 1.8);
      pen.clip();
      const level = 18-29*clamp((t-.34)/.39);
      pen.fillStyle = color;
      pen.fillRect(-17,level,34,32);
      oval(0,level,16,2.4,'#ffffff8c');
      stroke(-11,-12,2,22,white,2);
    });
    sparkle((t-.57)/.43, 91, 55, 8, orange);
  }

  function popsicle(color, base) {
    toy.style.transform = 'translateX('+(-15*show)+'%) scale('+(1-.35*show)+')';
    at(74,52+51*(1-show)-7*lift,.16+.2*sway,show,()=>{
      stroke(0,20,0,25,white,10);
      stroke(0,20,0,25,'#e6aa65',7);
      pen.beginPath();
      pen.moveTo(-17,24); pen.arc(0,-13,17,PI,tau); pen.lineTo(17,24); pen.closePath();
      path(color,white,2);
      stroke(-15,12,30,0,'#fff2be',7);
      pen.fillStyle=base;
      pen.fillRect(-17,15,34,9);
      stroke(-11,-14,0,16,'#ffffff99',3);
      if (word==='Banana') stroke(3,-14,0,16,'#ebb43c',3);
      else for (let i=0;i<4;i++) {
        const x = i%2 ? 9 : -3;
        if (word==='Watermelon') oval(x,5*i-16,1.5,2.6,'#59232e');
        else oval(x,5*i-16,3.5,3.5,'#394b92','#a3bcff',1);
      }
    });
    sparkle((t-.26)/.56,57,16,9,blue);
    sparkle((t-.52)/.48,92,39,8,blue);
  }

  // Two scalloped bites cut into the real silhouette, keeping the bottom crop.
  function bite(x, y, color) {
    const n = clamp((t-.19)/.08) + clamp((t-.48)/.08);
    const recoil = arc((t-.19)/.18) + arc((t-.48)/.18);
    const depth = n*clamp((1-t)/.18);
    move(-4*recoil, 0);
    if (!depth) return;
    const rim = [];
    for (let i=0; i<=24; i++) {
      const cut = 6.5*sin(i*PI/24)+2.2*Math.abs(sin(i*PI/8));
      rim.push([x-depth*cut, y-14+i*28/24]);
    }
    const bottom = word==='Apple' ? 97 : 100;
    const polygon = [[0,0],[100,0],[100,y-14],...rim,[100,y+14],[100,bottom],[0,bottom]];
    toy.style.clipPath = 'polygon('+polygon.map(([a,b])=>a+'% '+b+'%').join(',')+')';
    at(-4*recoil,0,0,clamp(depth),()=>{
      pen.beginPath();
      for (const [a,b] of rim) pen.lineTo(a-1,b);
      path(null,'#ffe7a8',4.5);
      path(null,'#fff8d8',2.4);
    });
    for (let i=0;i<6;i++) {
      const u = (t-.19-.29*(i%2))/.34;
      at(x+18*u, y+(i-2)*4-18*arc(u)+21*u*u, 4*u+i, fade(u), () => oval(0,0,3,2,color,white,.9));
    }
  }

  function slices(rind, flesh) {
    move(0,-6*lift,-4*sway);
    for (const side of [-1,1,0]) {
      const u = clamp((t-.07*(2+side))/.44);
      at(50+side*31*u, 49+u*(side?18:28)-24*arc(u), 5*u+side, show*clamp(5*u), () => {
        if (word === 'Pineapple') {
          // Open centers show the background through each pineapple ring.
          pen.beginPath(); pen.arc(0,0,11,0,tau);
          path(null,rind,12); path(null,flesh,9);
        } else {
          oval(0,0,17,17,flesh,rind,2.5);
          if (word === 'Kiwi') oval(0,0,5,5,'#fff6bf');
          for (let i=0;i<12;i++) {
            if (word === 'Orange') stroke(0,0,15,0,white,1.3);
            else oval(word==='Kiwi'?8:4+(i*7)%11,0,1.7,1,'#483428');
            pen.rotate(tau/12);
          }
        }
        oval(-10,-7,2,2,white);
      });
    }
  }

  function bowl(color) {
    const dip = word === 'Strawberry';
    const dunk = arc((t-.19)/.6);
    toy.style.transform = 'translate('+((dip?12:0)*show)+'%,'+(-11*show+(dip?24*dunk:0))+'%) scale('+(1-.28*show)+')';
    at(50,78,0,show,()=>{
      oval(0,0,30,7,dip?color:'#90d6f5',white,1.3);
      for (let i=0;i<5;i++) {
        const u = clamp((t-.11*i)/.39);
        const dx = (i%3-1)*15;
        if (dip) {
          at((i%2?1:-1)*(17+19*u),-19*arc(u),u,fade(u),()=>oval(0,0,2,3,color,white,.6));
          continue;
        }
        at(dx, -35*(1-u)-28*arc(u)-(i<3?3:10), 3*u, clamp(u*5), () => {
          if (word==='Mango') {
            pen.beginPath(); pen.rect(-7,-7,14,14);
            path(color,'#eb8c18',1.2);
            stroke(-5,4,0,-8,'#fff4a6',2);
          } else {
            if (word==='Cherries') stroke(0,0,-6,13,'#538630',1.5);
            oval(0,0,7.7,7.7,color,white,.9);
            oval(3,3,2.3,1.6,'#ffffffaf');
          }
        });
      }
      pen.beginPath();
      pen.moveTo(-30,0); pen.quadraticCurveTo(0,8,30,0);
      pen.bezierCurveTo(25,26,-25,26,-30,0);
      path('#38b9db',white,1.4);
      stroke(-12,19,24,0,blue,3);
      stroke(-19,9,7,4,'#b9f8ff',2.7);
    });
  }

  function smile(x, y, size) {
    move(0,-3*lift);
    at(x,y-3*lift,.14*sway,fade(t),()=>{
      pen.scale(size,size);
      const sour = word==='Lemon';
      for (const side of [-1,1]) {
        const wink = side===1 ? arc((t-.35)/.22) : 0;
        if (sour) {
          for (const dir of [-1,1]) stroke(side*8,-4,side*6,dir*4,'#422b28',2.7);
        } else {
          oval(side*11,-4,3.7,5-4*wink,'#422b28',white,1.3);
          if (wink<.75) oval(side*11-1,-5,1.2,1.2,white);
        }
        oval(side*15,3,4,2.4,'#ffadab');
      }
      if (sour) oval(0,5,3,3+2*lift,'#6a3934',white,1);
      else {
        pen.beginPath(); pen.moveTo(-5,4); pen.quadraticCurveTo(0,12,5,4);
        path(null,white,4.3); path(null,'#422b28',2.6);
      }
    });
    if (word!=='Lemon') at(x>50?17:82, 39-26*t, .25*sway, fade(t), heart);
  }

  function sprout(x,y) {
    const grow = clamp(t/.52)*clamp((1-t)/.2);
    move(0,5*grow);
    at(x,y+5*grow,.16*sway,fade(t),()=>{
      pen.scale(grow,grow);
      stroke(0,0,0,-25,'#418335',3);
      for (const side of [-1,1]) at(0,-21,side*.93,1,()=>{
        oval(0,-11,6,13,side===1?'#7dc843':'#54af39',white,1.2);
        stroke(0,0,0,-16,'#388333',1.5);
      });
    });
    sparkle((t-.43)/.52,x+23,y-36,7,orange);
  }

  switch (word) {
    case 'Apple':
      if (second) return bite(81,49,'#e94139');
      move(0,2*lift);
      at(47,31,0,show,()=>{
        oval(0,0,9,4,'#793124','#ffd184',1.5);
        for (let i=1;i<=5;i++) oval(i*sway, -4*i*show,5,5,'#99d843','#509d3c',.8);
        at(6*sway,-20*show,0,show,()=>{
          oval(0,0,9,8,'#a4e84b','#509d3c',1.1);
          for (const side of [-1,1]) oval(side*3,-1,1.4,2,'#313723');
          pen.beginPath(); pen.arc(0,1,3,.24,PI-.24); path(null,'#313723',1.4);
        });
      });
      break;
    case 'Banana':
      if (!second) return popsicle('#ffd843','#783c2c');
      toy.style.transform = 'translateX('+(-14*show)+'%) scale('+(1-.36*show)+')';
      at(67,72,0,show,()=>{
        const open = clamp((t-.12)/.53);
        pen.beginPath(); pen.moveTo(0,9); pen.quadraticCurveTo(11,-24,-5,-52);
        path(null,'#d19424',20); path(null,'#fff3bd',17);
        for (const side of [-1,1]) {
          pen.beginPath(); pen.moveTo(0,9);
          pen.quadraticCurveTo(7,-19,3,-27);
          pen.quadraticCurveTo(side*27*open+1,-45,-5+(side*26+5)*open,-52+48*open);
          path(null,'#d19424',12); path(null,'#ffe244',10);
        }
        stroke(0,10,0,3,'#99531d',6);
        stroke(1,5,2,-16,'#fff59b',3);
      });
      sparkle((t-.36)/.59,80,17,8,orange);
      break;
    case 'Orange': return second ? juice(orange) : slices('#ed7823','#ffae25');
    case 'Strawberry': return second ? bowl('#713723') : smile(44,51,1);
    case 'Grapes': return second ? bowl('#99327a') : juice('#a34fb2');
    case 'Watermelon':
      if (!second) return popsicle('#ff6175','#54bc65');
      move(0, 4*lift, 4*sway);
      for (let i=0;i<8;i++) {
        const u = (t-.06*i)/.52;
        at(50+(i%2?1:-1)*(24+4*i)*u, 43-41*arc(u)+32*u*u, 7*u+i, fade(u), ()=>{
          oval(0,0,2.6,4.6,'#52241b',white,.9);
          oval(-.8,-1, .7,1.3,'#ffa98e');
        });
      }
      break;
    case 'Pineapple':
      if (second) return slices('#f39919','#ffde46');
      move(0,0,6*sway,'59% 57%');
      at(59,56-46*(1-show),-.25+.1*sway,fade(t),()=>{
        stroke(-20,-5,40,0,'#24305d',3);
        for (const side of [-1,1]) {
          oval(side*13,0,11,9,'#223262',white,1.5);
          stroke(side*13-4,1,5,-5,'#73dbff',2.3);
        }
      });
      sparkle((t-.3)/.57,83,41,9,orange);
      break;
    case 'Pear':
      if (second) return bite(74,68,'#e0c62d');
      move(0,0,7*sway,'49% 87%');
      at(20,31-15*lift,.4*sway,fade(t),()=>{
        for (let i=0;i<6;i++) {oval(7,0,6,3.7,white,'#f4b435',.8); pen.rotate(PI/3);}
        oval(0,0,5,5,orange);
      });
      at(-55*lift,-9*lift,0,1,()=>butterfly(t,false));
      break;
    case 'Mango': return second ? bowl('#ffd64b') : juice('#ffba22');
    case 'Peach': return second ? smile(46,52,1.16) : bite(80,50,'#ff9565');
    case 'Cherries':
      if (second) return bowl('#c32242');
      smile(28,66,.72);
      smile(64,68,.72);
      break;
    case 'Lemon': return second ? smile(46,49,.94) : juice('#ffdd33');
    case 'Coconut':
      if (!second) return sprout(47,42);
      move(0,2*lift);
      at(62,59+2*lift,0,fade(t),()=>{
        stroke(0,0,12,-40,white,5);
        stroke(0,0,12,-40,'#ee548e',3);
        stroke(12,-40,13,-4,'#ee548e',3);
        stroke(-7,1,-14,-28,'#92652f',2);
        at(-21,-28,-.42+.13*sway,1,()=>{
          for (let i=0;i<6;i++) {
            pen.beginPath(); pen.moveTo(0,0); pen.arc(0,0,22,PI+i*PI/6,PI+(i+1)*PI/6);
            path(i%2?'#f86176':'#ffd337',white,.7);
          }
        });
      });
      break;
    case 'Avocado': return second ? sprout(47,48) : smile(45,53,.75);
    case 'Kiwi': return second ? slices('#8c672d','#a8d637') : juice('#a4cf42');
    case 'Blueberries': return second ? bowl('#394b92') : popsicle('#8b8cdd','#5660b3');
    case 'Dragon fruit':
      if (!second) return slices('#f23d86',white);
      toy.style.transform = 'translateY('+(-6*lift)+'%) scale('+(1-.31*show)+')';
      for (const side of [-1,1]) at(50+side*24,43-6*lift,side*.35*sin(4*tau*t),show,()=>{
        pen.scale(side,1);
        pen.beginPath(); pen.moveTo(0,12);
        pen.quadraticCurveTo(6,-20,29,-21);
        pen.quadraticCurveTo(23,-11,30,-5);
        pen.quadraticCurveTo(20,-8,20,3);
        pen.quadraticCurveTo(10,0,8,12);
        pen.closePath(); path('#f873a9','#ab2458',1.3);
        stroke(3,6,21,-23,'#ab2458',1);
      });
      break;
  }
}
