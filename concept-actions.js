// In the second scene, turn the actual cutout into part of a toy.
const shapeSounds = {
  Circle: ['sounds/clock.mp3'], Square: ['sounds/treasure.mp3'], Triangle: ['sounds/shore.mp3'],
  Rectangle: ['effects/bus.mp3'], Star: ['effects/game-fly.mp3'], Heart: ['sounds/flutter.mp3'],
  Oval: ['sounds/chick.mp3'], Diamond: ['effects/game-fly.mp3'], Crescent: ['sounds/sleep.mp3'],
  Semicircle: ['sounds/splash2.mp3'], Pentagon: ['sounds/door.mp3'], Hexagon: ['sounds/flutter.mp3']
};

// Some WebKit versions cannot measure SVG elements inside <defs>. Keep the
// pencil moving under the cutout if its actual outline is unavailable.
function pencilTrail(shape) {
  if (shape?.getTotalLength && shape.getPointAtLength) {
    try {
      const length = shape.getTotalLength();
      if (Number.isFinite(length) && length > 0) {
        const points = Array.from({length:161}, (_,i) => {
          const p = shape.getPointAtLength(i*length/160);
          return [p.x/1.2, p.y/1.2];
        });
        if (points.every(([x,y]) => Number.isFinite(x) && Number.isFinite(y)) &&
            points.some(([x,y]) => x !== points[0][0] || y !== points[0][1])) return points;
      }
    } catch { /* The shape is painted but has no measurable geometry. */ }
  }
  return Array.from({length:161}, (_,i) => [9+82*i/160, 94+4*Math.sin(Math.PI*i/160)]);
}

function shapeAction(word, turn, t, tools) {
  const {pen, at, path, oval, stroke, sparkle, arc, fade, clamp, white, blue, orange, tau, toy} = tools;
  const {sin, cos, PI} = Math;
  const ink = '#344476', gold = '#ffcc37', coral = '#f55b69';
  const lift = sin(t*PI), sway = lift*sin(t*tau);
  const show = fade(t);

  if (turn === 2) {
    // Follow the SVG itself so the tracing pencil also rounds curved edges
    // and follows the inner arc of the crescent. Sample once per tap.
    tools.outline ??= pencilTrail(toy.querySelector('defs g > *'));
    const u = clamp((t-.04)/.80);
    const tip = Math.floor(160*u);
    at(0, 0, 0, show, () => {
      pen.beginPath();
      for (let i=0; i<=tip; i++) pen.lineTo(...tools.outline[i]);
      path(null, ink, 4.7);
      path(null, '#ffef86', 2.9);
      const [x,y] = tools.outline[tip];
      const angle = Math.atan2(50-x,y-50);
      at(x,y,angle,1,() => {
        // Rest the eraser toward the middle to keep it on the card.
        stroke(0,-9,0,-17,ink,10);
        stroke(0,-9,0,-17,orange,7.6);
        stroke(-1.6,-8,0,-15,gold,2);
        stroke(0,-25,0,-2,coral,7.6);
        stroke(-3.8,-22,7.6,0,white,2.7);
        pen.beginPath();
        pen.moveTo(-4.5,-8); pen.lineTo(0,0); pen.lineTo(4.5,-8); pen.closePath();
        path('#ffe2b3', ink, 1.3);
        stroke(0,0,0,-2,ink,2.5);
      });
    });
    for (let i=0; i<3; i++) sparkle((t-.72-.05*i)/.18, 30+i*20, i===1?34:53, 10, orange);
    return;
  }

  // Keep the painted additions aligned with the cutout as it tilts and travels.
  function dress(x, y, angle, size, draw) {
    const scale = 1 - (1-size)*show;
    toy.style.transformOrigin = '50% 50%';
    toy.style.transform = 'translate('+x+'%,'+y+'%) rotate('+angle+'rad) scale('+scale+')';
    at(50+x,50+y,angle,show,()=>{
      pen.scale(scale,scale);
      draw();
    });
  }
  function panel(x,y,w,h,r,fill,border=white) {
    pen.beginPath();
    if (pen.roundRect) pen.roundRect(x,y,w,h,r);
    else pen.rect(x,y,w,h);
    path(fill,border,1.6);
  }
  function bow(x,y) {
    for (const side of [-1,1]) {
      at(x+side*8,y-2,.43*side,1,()=>oval(0,0,9,5,coral,white,1.6));
    }
    oval(x,y,5,5,gold,white,1.2);
  }
  switch (word) {
    case 'Circle':
      dress(0,0,.07*sway,1,()=>{
        oval(0,-1,35,35,'#fff9dd',white,2);
        for (let i=0;i<12;i++) at(0,-1,i*tau/12,1,()=>stroke(0,-30,0,4,ink,2.4));
        at(0,-1,-1.2+t*.6,1,()=>stroke(0,0,0,-15,ink,4.6));
        at(0,-1,t*tau,1,()=>stroke(0,0,0,-24,coral,3.3));
        oval(0,-1,4,4,gold,ink,1.3);
      });
      break;
    case 'Square':
      dress(0,9*lift-.6*arc(t/.3),.16*sway,.9,()=>{
        panel(-37,-7,74,12,2,gold);
        panel(-6,-38,12,74,1,gold);
        const top = -35-11*arc((t-.35)/.45);
        panel(-41,top-4,82,12,4,'#378bf4');
        bow(0,top-6);
      });
      sparkle((t-.34)/.51,25,20,9,orange);
      sparkle((t-.45)/.52,76,13,10,orange);
      break;
    case 'Triangle':
      dress(10*sway,-8*lift+2*sin(2*tau*t),.13*sin(2*tau*t),.79,()=>{
        stroke(0,-42,0,81,white,3.6);
        pen.beginPath();
        pen.moveTo(0,-44); pen.lineTo(22,-38); pen.lineTo(0,-31);
        path(coral,white,1.6);
        pen.beginPath();
        pen.moveTo(-55,39); pen.lineTo(55,39); pen.lineTo(37,58); pen.lineTo(-33,58); pen.closePath();
        path(orange,white,2);
        for (const x of [-24,0,24]) oval(x,48,4,4,blue,white,1.4);
      });
      for (let i=0;i<4;i++) at(12+26*i,90+2*sin(tau*2*t+i),0,show,()=>{
        pen.beginPath(); pen.arc(0,-9,14,.37,PI-.37); path(null,blue,3.6);
      });
      break;
    case 'Rectangle':
      dress(12*sway,-2*lift+sin(4*tau*t),0,.88,()=>{
        for (let i=0;i<4;i++) panel(-40+21*i,-21,16,22,3,'#b9eeff');
        stroke(-43,9,86,0,gold,4);
        for (const side of [-1,1]) at(side*27,25,tau*2*t,1,()=>{
          oval(0,0,11,11,ink,white,1.6);
          oval(0,0,5,5,white);
          stroke(-2,0,4,0,'#869acb',2.6);
        });
        oval(43,13,3,4,white);
      });
      break;
    case 'Star': {
      const x = 50-21*sway, y = 50-11*lift;
      dress(x-50,y-50,.42*sway,.68,()=>{});
      for (let i=0;i<3;i++) {
        pen.beginPath();
        pen.moveTo(x-23+i*4,y+3+i*6);
        pen.quadraticCurveTo(x-38,55+i*7,x-61,76+i*9);
        at(0,0,0,show,()=>path(null,[coral,gold,blue][i],5));
        sparkle((t-.15*i)/.7, 6+50*t+13*i, 84-15*i, 7,orange);
      }
      break;
    }
    case 'Heart':
      dress(0,-8*lift,.14*sway,.72,()=>{
        for (const side of [-1,1]) at(34*side,1,side*(sin(tau*3*t)*.45-.27),1,()=>{
          pen.scale(side,1);
          pen.beginPath(); pen.moveTo(0,-6);
          pen.quadraticCurveTo(14,-7,37,-27);
          pen.quadraticCurveTo(39,-13,26,-8);
          pen.quadraticCurveTo(33,0,19,4);
          pen.quadraticCurveTo(18,13,3,10); pen.closePath();
          path(white,'#83bded',1.8);
        });
      });
      break;
    case 'Oval':
      dress(0,9*lift,.22*sin(tau*3*t)*lift,.8,()=>{
        at(0,6-32*arc((t-.12)/.83),0,1,()=>{
          oval(0,0,26,25,gold,white,2);
          for (const side of [-1,1]) {
            oval(11*side,-2,3,4,ink);
            oval(16*side,5,4,2.5,'#ffad75');
          }
          oval(0,5,6,3+2*sin(tau*4*t),orange);
        });
        pen.beginPath(); pen.moveTo(-30,0);
        for (let i=1;i<7;i++) pen.lineTo(-30+i*10,i%2?10:0);
        pen.bezierCurveTo(28,57,-28,57,-30,0);
        path('#9864f4',white,2);
        for (const x of [-14,0,14]) oval(x,22,4,4,'#f5dcff');
      });
      break;
    case 'Diamond':
      dress(13*sway,-12*lift,.38*sway,.78,()=>{
        stroke(0,-46,0,89,white,2.6);
        stroke(-36,-2,72,0,white,2.6);
        pen.beginPath();
        pen.moveTo(0,43); pen.bezierCurveTo(22,55,-22,65,5,78);
        path(null,ink,2);
        for (const [x,y] of [[6,52],[-3,70]]) at(x,y,.24,1,()=>{pen.scale(.59,.59);bow(0,0);});
      });
      break;
    case 'Crescent':
      dress(4*sway,-4*lift,.16*sway,.9,()=>{
        pen.beginPath(); pen.arc(-20,-11,7,.12,PI-.12); path(null,ink,2.5);
        oval(-25,2,6,3,'#ffa2bd');
        for (const [x,y,r] of [[-18,37,11],[1,31,17],[22,36,13],[36,40,9]]) oval(x,y,r,r,white);
        oval(9,42,34,8,white);
      });
      sparkle(t,68,32,10,orange);
      sparkle((t-.17)/.83,88,15,6,orange);
      break;
    case 'Semicircle':
      dress(4*sway,-10*lift,.17*sway,1,()=>{
        stroke(0,21,0,21,ink,4);
        pen.beginPath(); pen.arc(8,42,8,0,PI); path(null,ink,4);
        for (let i=-1;i<2;i++) {
          pen.beginPath(); pen.arc(30*i,21,15,0,PI); path(i?'#ff715a':gold,white,1.3);
        }
        stroke(0,-24,0,-4,ink,3);
      });
      for (let i=0;i<12;i++) {
        const u=(t*2+i*.37)%1, x=4+8*i;
        at(x, -4+u*(31+Math.abs(x-50)*.45),.2,fade(u)*show,()=>oval(0,0,1.65,4,blue));
      }
      break;
    case 'Pentagon':
      dress(0,-3*lift,.07*sway,.94,()=>{
        for (const side of [-1,1]) stroke(0,-45,side*46,32,ink,6);
        oval(0,-18,10,10,'#b2f3ff',white,2.4);
        stroke(-9,-18,18,0,white,2); stroke(0,-27,0,18,white,2);
        panel(-13,2,26,38,2,ink);
        const w = 26-22*arc((t-.15)/.77);
        panel(-13,2,w,38,2,gold);
        oval(-13+w*.8,22,2,2,ink);
      });
      break;
    case 'Hexagon':
      dress(0,0,.08*sway,.93,()=>{
        for (let i=0;i<6;i++) at(0,-2,i*PI/3,1,()=>stroke(-18,-31,36,0,'#bdf9ce',2.6));
        at(19*sin(t*tau),-15+13*cos(tau*t),.23*sway,1,()=>{
          for (const side of [-1,1]) oval(side*6,-11,7,8+4*sin(tau*7*t),white,'#a3e3ff',1.3);
          oval(0,0,17,12,gold,ink,1.8);
          stroke(-6,-9,0,18,ink,4.5); stroke(1,-9,0,18,ink,4.5);
          oval(10,0,2,2.8,ink);
          oval(12,5,2.5,1.5,coral);
        });
      });
      break;
  }
}

const colorSounds = {
  Red: [null,'sounds/balloon.mp3'], Orange: [null,'sounds/flutter.mp3'], Yellow: [null,'sounds/sun.mp3'],
  Green: [null,'sounds/up.mp3'], Blue: [null,'sounds/splash.mp3'], Purple: [null,'effects/grapes.mp3'],
  Pink: [null,'effects/heart.mp3'], Brown: [null,'sounds/hug.mp3'], Black: [null,'effects/cat.mp3'],
  White: [null,'sounds/wave.mp3'], Gray: [null,'effects/elephant.mp3'], Turquoise: [null,'sounds/bubbles.mp3']
};

function colorAction(word, turn, t, tools) {
  const {pen, at, path, oval, stroke, arc, fade, clamp, sparkle, heart, white, orange, tau, toy} = tools;
  const {sin, cos, PI} = Math;
  const ink = paints[word], navy = '#243859';
  const rim = word === 'White' ? '#97bedd' : white;
  const edge = '#19254e35';
  const show = fade(t), lift = sin(PI*t), sway = lift*sin(tau*t);
  // Leave a dab of the original color next to the new painting.
  toy.style.transform = 'translate('+(-36*show)+'%,'+32*show+'%) scale('+(1-.7*show)+')';
  if (turn === 1) {
    // A loaded brush pulls three broad strokes across the card.
    const u = clamp((t-.08)/.72);
    const tip = Math.floor(u*96);
    const point = i => [51-35*cos(3*PI*i/96), 82-62*i/96+4*sin(3*PI*i/96)];
    at(0,0,0,show,()=>{
      pen.beginPath();
      for (let i=0;i<=tip;i++) pen.lineTo(...point(i));
      path(null,rim,20);
      path(null,ink,17);
      path(null,'#ffffff30',3);
      const [x,y] = point(tip);
      at(x,y,1.08*cos(3*PI*tip/96)+.27,1,()=>{
        pen.scale(1,.68+.32*clamp((y-22)/27));
        stroke(0,-16,0,-26,white,11);
        stroke(0,-16,0,-26,'#df6432',8.5);
        stroke(-1.5,-18,0,-22,orange,3.2);
        pen.beginPath();
        pen.moveTo(0,6); pen.quadraticCurveTo(-14,-1,-6,-15);
        pen.lineTo(6,-15); pen.quadraticCurveTo(10,-1,0,6);
        path(ink,navy,1.4);
        stroke(-3,-9,0,9,'#ffffffad',1.5);
        stroke(-5,-16,10,0,'#5279a8',7);
        stroke(-6,-17,12,0,'#dff6ff',2.3);
      });
    });
    sparkle((t-.64)/.36,29,29,9,orange);
    return;
  }

  // A different familiar object illustrates each color on the third tap.
  function face(x,y) {
    for (const side of [-1,1]) {
      oval(x+side*10,y,3,4,navy,white,1);
      oval(x+side*10-.6,y-1,1,1,white);
      oval(x+side*15,y+6,3.9,2.2,'#ff9c9f');
    }
    pen.beginPath(); pen.arc(x,y+4,4,.15,PI-.15);
    path(null,word==='Black'?white:navy,2);
  }
  at(53+5*sway,50-4*lift,.12*sway,show,()=>{
    const scale = .6+.4*show+.055*arc((t-.11)/.25);
    pen.scale(scale,scale);
    switch (word) {
      case 'Red':
        pen.translate(4*sin(t*tau),14-26*lift);
        pen.beginPath(); pen.moveTo(0,20); pen.bezierCurveTo(26,41,-28,44,6,61);
        path(null,navy,1.6);
        oval(0,25,5,4,ink,white,1);
        oval(0,-4,26,30,ink,white,2);
        oval(-13,-19,5,7,'#ffffff94');
        face(0,-2);
        break;
      case 'Orange':
        for (const side of [-1,1]) {
          at(0,0,0,1,()=>{
            pen.scale(side*(.76+.24*cos(tau*t*4)),1);
            pen.beginPath();
            pen.moveTo(0,-2); pen.bezierCurveTo(22,-57,65,-26,33,3);
            pen.bezierCurveTo(50,30,16,44,0,9);
            path(ink,white,2.4);
            oval(29,-15,8,8,'#ffcf63');
            oval(20,16,6,6,'#ffd589');
          });
          stroke(0,-12,side*9,-13,navy,2);
          oval(side*9,-25,3,3,navy);
        }
        oval(0,4,6,21,navy); oval(0,-9,8,8,navy);
        break;
      case 'Yellow':
        for (let i=0;i<10;i++) at(0,0,t*tau/3+i*tau/10,1,()=>stroke(0,34,0,7+3*sin(2*tau*t),ink,6));
        oval(0,0,28,28,ink,white,2);
        face(0,-2);
        break;
      case 'Green':
        stroke(0,34,0,-58*show,ink,5);
        for (const side of [-1,1]) at(0,side*10,-side*(.63+.17*sway),1,()=>{
          pen.scale(side,1);
          pen.beginPath(); pen.moveTo(0,0);
          pen.bezierCurveTo(1,-24,24,-18,43,-6);
          pen.bezierCurveTo(26,15,7,16,0,0);
          path(ink,white,2);
          stroke(2,0,29,-5,'#caff87',2.4);
        });
        oval(0,34,22,5,'#ab6b41');
        break;
      case 'Blue':
        pen.translate(0,-5*arc((t-.38)/.42));
        pen.beginPath(); pen.moveTo(0,-40);
        pen.bezierCurveTo(10,-24,29,-7,29,8);
        pen.bezierCurveTo(29,45,-29,45,-29,8);
        pen.quadraticCurveTo(-29,-8,0,-40);
        path(ink,white,2.4);
        oval(-13,-7,4,7,'#ffffffad');
        face(0,6);
        break;
      case 'Purple':
        stroke(0,-14,6,-26,'#72a239',5);
        oval(-10,-33,12,7,'#75c854');
        for (let i=0;i<3;i++) for (let j=0;j<3-i;j++){
          const x = (j-1+i*.5)*22, y = -13+20*i+3*sin(2*tau*t+j+i);
          oval(x,y,13,13,ink,white,1.4);
          oval(x-4,y-5,3,2.5,'#ffffff85');
        }
        break;
      case 'Pink': {
        const beat = 3.45+.5*arc((t-.16)/.24)+.5*arc((t-.48)/.24);
        pen.scale(beat,beat); heart(ink);
        break;
      }
      case 'Brown': case 'Black': case 'Gray':
        for (const side of [-1,1]) {
          if (word==='Black') {
            pen.beginPath(); pen.moveTo(11*side,-21);
            pen.lineTo(30*side,-36); pen.lineTo(29*side,-3); path(ink,white,2);
          } else if (word==='Gray') {
            oval(28*side,0,19+4*sin(tau*t*3),26,ink,white,2);
            oval(31*side,0,10,16,'#f7acb7');
          } else {
            oval(24*side,-21,13,13,ink,white,2);
            oval(24*side,-21,7,7,'#ecad84');
          }
        }
        oval(0,0,30,28,ink,edge,1.5);
        if (word==='Brown') oval(0,10,14,12,'#ffd399');
        if (word==='Black') for (const side of [-1,1]) {
          for (let i=-1;i<=1;i++) stroke(side*21,6+4*i,side*19,i*4,navy,1.8);
        }
        face(0,-4);
        if (word==='Gray') {
          pen.beginPath(); pen.moveTo(0,4);
          pen.quadraticCurveTo(-3,46,20,29-9*sway);
          path(null,'#6f7c8c',15); path(null,ink,12);
        }
        break;
      case 'White':
        for (let i=0;i<5;i++) {
          const u=(t*2+.19*i)%1;
          oval(-32+16*i,11+u*34,3,3,ink,rim,1);
        }
        pen.beginPath(); pen.moveTo(-28,16);
        pen.bezierCurveTo(-59,15,-43,-24,-23,-15);
        pen.bezierCurveTo(-19,-47,22,-45,24,-16);
        pen.bezierCurveTo(50,-21,52,16,26,16); pen.closePath(); path(ink,rim,2);
        face(0,-8);
        break;
      case 'Turquoise':
        pen.beginPath(); pen.moveTo(-16,0);
        pen.lineTo(-46,-17+5*sway); pen.lineTo(-46,17-5*sway); pen.closePath();
        path(ink,white,2);
        oval(3,0,31,23,ink,white,2);
        oval(19,-5,4,5,navy,white,1.4);
        oval(-5,4,10,6,'#009eaa');
        for (let i=0;i<3;i++) {
          const u=(t*1.7+i/3)%1;
          oval(39-5*sin(u*PI),1-37*u,2+3*u,2+3*u,'#c5fffa',ink,1.5);
        }
        break;
    }
  });
}
