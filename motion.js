// Shared drawing tools in 100 × 100 picture coordinates. The extra margin
// lets a ball or a flight trail clear the silhouette without changing its hit area.
function motionTools(pen, toy, accent) {
  const {sin, cos, PI} = Math;
  const tau = 2 * PI;
  const clamp = v => Math.max(0, Math.min(1, v));
  const arc = v => 4 * clamp(v) * (1 - clamp(v));
  const fade = u => clamp(u * 6) * clamp(4 * (1 - u));
  const white = '#fffefa';
  const blue = '#369be8';
  const orange = '#ff9e29';

  function at(x, y, angle, opacity, draw) {
    if (opacity <= 0) return;
    pen.save();
    pen.translate(x, y);
    pen.rotate(angle);
    pen.globalAlpha *= clamp(opacity);
    draw();
    pen.restore();
  }

  function path(fill, stroke, width = 1) {
    if (fill) {
      pen.fillStyle = fill;
      pen.fill();
    }
    if (stroke) {
      pen.strokeStyle = stroke;
      pen.lineWidth = width;
      pen.stroke();
    }
  }

  function oval(x, y, rx, ry, color, stroke, width) {
    pen.beginPath();
    pen.ellipse(x, y, rx, ry, 0, 0, tau);
    path(color, stroke, width);
  }

  function stroke(x, y, dx, dy, color, width = 1) {
    pen.beginPath();
    pen.moveTo(x, y);
    pen.lineTo(x + dx, y + dy);
    path(null, color, width);
  }

  function move(x, y, angle = 0, pivot = '50% 74%') {
    if (!toy) return;
    toy.style.transformOrigin = pivot;
    toy.style.transform = 'translate(' + x + '%, ' + y + '%) rotate(' + angle + 'deg)';
  }

  // Draw outgoing arcs on the side of the sound source.
  function call(u, x, y, direction, color) {
    at(x, y, direction, fade(u), () => {
      for (let i = 0; i < 2; i++) {
        pen.beginPath();
        pen.arc(0, 0, 5 + 6*u + 5*i, -.66, .66);
        path(null, white, 4.1);
        path(null, color, 2.5);
      }
    });
  }

  function leaves(t, side) {
    for (let i = 0; i < 3; i++) {
      const u = (t - .11*i) / .75;
      at(50 + side*(42 + 7*sin(tau*u + i*2)), 8 + 74*u, i + 1.8*u, fade(u), () => {
        pen.beginPath();
        pen.moveTo(-6, 0);
        pen.quadraticCurveTo(0, -7, 6, 0);
        pen.quadraticCurveTo(0, 7, -6, 0);
        path(i === 1 ? '#57b878' : '#94c344', white, .8);
        stroke(-5, 0, 8, 0, '#488636', .65);
      });
    }
  }

  function butterfly(t, high) {
    // The wings turn around the abdomen, slowing as they open at the paw.
    const x = 98 - 14*sin(PI*t) + 4*sin(tau*t);
    const y = 10 + (high ? 14 : 29)*sin(PI*t) + 3*cos(5*PI*t);
    at(x, y, .55 - 1.2*t, fade(t), () => {
      for (const side of [-1, 1]) {
        const reach = side * (7 + 4*cos(6*tau*t));
        pen.beginPath();
        pen.moveTo(0, 1);
        pen.bezierCurveTo(reach, -15, 1.5*reach, -3, .63*reach, 1);
        pen.bezierCurveTo(1.2*reach, 7, .17*reach, 10, 0, 2);
        path('#59d1fa', '#276cb2', .86);
        oval(.65*reach, -3.6, 1.3, 1.4, white);
        oval(.43*reach, 3.4, 1, 1, '#3578b6');
        stroke(0, -2, 2.2*side, -3.5, '#30547a', .7);
      }
      oval(0, 1, 1.1, 4.2, '#30547a');
    });
  }

  function ball(t) {
    // Decreasing heights and contact intervals after each bounce.
    const y = 85 - 36*arc(t/.49) - 16*arc((t-.49)/.32) - 5*arc((t-.81)/.19);
    at(74 + 24*t, y, 4*t, fade(t), () => {
      const gradient = pen.createRadialGradient(-3, -3, 1, 0, 0, 9);
      gradient.addColorStop(0, '#ff8c60');
      gradient.addColorStop(1, '#e73c37');
      oval(0, 0, 8.2, 8.2, gradient, white, 1);
      pen.beginPath();
      pen.moveTo(-7, -3);
      pen.quadraticCurveTo(0, 5, 7, -3);
      path(null, '#ffe78d', 2);
      oval(-3, -4.5, 1.5, 1, white);
    });
  }

  function bubbles(t, waterline) {
    for (let i = 0; i < 3; i++) {
      const u = (t - .12*i)/.72;
      at(50, waterline + 3*i, 0, .78*fade(u), () => {
        pen.beginPath();
        pen.ellipse(0, 0, 16 + 32*u, 2 + 3*u, 0, .1, PI-.1);
        path(null, white, 2.7);
        path(null, '#49b9e4', 1.3);
      });
    }
    for (const dir of [-1, 1]) {
      for (let i = 0; i < 3; i++) {
        const u = (t - .09*i - (dir > 0 ? .05 : 0))/.72;
        const x = 50 + dir*(28 + (21 + 10*i)*u);
        at(x, waterline - (22-5*i)*arc(u), dir*(u-.48)*1.5, fade(u), () => {
          oval(0, 0, 2.1 - i*.27, 3.1 - i*.47, '#50c5f1', white, .85);
          oval(-.6, -.75, .5, .8, white);
        });
      }
    }
  }

  function puffs(t, x, y, dx, dy, color = white) {
    for (let i = 0; i < 4; i++) {
      const u = (t - i*.13)/.6;
      at(x + dx*u, y + dy*u + 2*sin(8*u), .3*i, .86*fade(u), () => {
        const r = 2 + 5*u;
        oval(0, 0, r, r, color);
        oval(.88*r, .22*r, .68*r, .68*r, color);
        oval(-.95*r, .22*r, .65*r, .65*r, color);
      });
    }
  }

  function sleep(t) {
    // A rising dream bubble with a crescent moon.
    const x = 16 + 7*sin(t*PI);
    const y = 26 - 16*t;
    at(x, y, -.1 - .25*t, fade(t), () => {
      oval(-8, 21, 1.7, 1.7, white);
      oval(-3, 16, 3.1, 3.1, '#a6cff9', white, 1.3);
      oval(0, 0, 12, 12, '#779bdc', white, 1.6);
      pen.beginPath();
      pen.arc(0, 0, 8.1, -.27, 1.45*PI);
      pen.bezierCurveTo(-4, -1, 2, 3, 7.8, -2);
      path('#ffe986');
      stroke(4,-6,0,4,white,1.25);
      stroke(2,-4,4,0,white,1.25);
    });
  }

  function chimes(t) {
    for (const side of [-1, 1]) {
      const u = (t - (side === 1 ? .13 : 0))/.85;
      at(50 + side * (38 + 10*u), 58 - 48*u, side * (.35*cos(5*u)), fade(u), () => {
        const color = side === -1 ? '#597ae2' : '#eb6a91';
        stroke(3, 3, 0, -13, white, 4.6);
        stroke(3, -10, 5, 1.8, white, 4.6);
        oval(0, 4, 4.4, 3.6, color, white, 2.1);
        stroke(3, 3, 0, -13, color, 2.5);
        stroke(3, -10, 5, 1.8, color, 2.9);
      });
      for (let i = 0; i < 3; i++) {
        const life = (u-.08*i)/.72;
        at(50 + side * (26 + 22*life), 50 - (22-7*i)*arc(life) + 28*life, 0, fade(life), () => {
          oval(0, 0, 2, 2, i === 1 ? accent : '#ffbf24', white, .75);
        });
      }
    }
  }

  function heart(color = '#ff6583') {
    pen.beginPath();
    pen.moveTo(0,8);
    pen.bezierCurveTo(-19,-5, -4,-13, 0,-5);
    pen.bezierCurveTo(4,-13, 19,-5, 0,8);
    path(color, white, 1.4);
  }

  function sparkle(u, x, y, radius, color) {
    at(x, y, .65*(u-.5), fade(u), () => {
      const r = radius*arc(u);
      pen.beginPath();
      pen.moveTo(0,-r);
      for (let i=0; i<4; i++) {
        pen.quadraticCurveTo(.16*r, -.16*r, r, 0);
        pen.rotate(PI/2);
      }
      path(white, color, 1.2);
    });
  }

  return {pen, at, path, oval, stroke, move, arc, clamp, fade, sparkle, bubbles, call,
    heart, chimes, butterfly, leaves, sleep, puffs, ball, white, blue, orange, tau, toy, accent};
}

// Safari can decline a large canvas under memory pressure. Retry the same
// illustration at a smaller resolution before using the lightweight response.
function actionLayer(parent, scale, className = '') {
  for (const ratio of [scale, 2]) {
    const canvas = document.createElement('canvas');
    canvas.width = 140 * ratio;
    canvas.height = 120 * ratio;
    canvas.className = className;
    canvas.setAttribute('aria-hidden','true');
    try {
      const pen = canvas.getContext('2d');
      if (pen && !pen.isContextLost?.()) {
        pen.setTransform(ratio,0,0,ratio,20*ratio,10*ratio);
        pen.lineCap = pen.lineJoin = 'round';
        parent.append(canvas);
        return {canvas,pen};
      }
    } catch { /* Retry smaller if a WebKit graphics context is unavailable. */ }
    canvas.width = canvas.height = 0;
  }
}

function simpleReaction(parent, done) {
  const badge = document.createElement('span');
  badge.className = 'tap-sparkles';
  badge.setAttribute('aria-hidden','true');
  badge.innerHTML = '<svg><use href="#glow"/></svg>'.repeat(3);
  parent.append(badge);
  const stop = () => { clearTimeout(timer); badge.remove(); };
  const timer = setTimeout(() => { stop(); done?.(); }, 1150);
  return stop;
}

// Use the first painted frame as time zero. A busy initial image decode must
// not consume the gesture before Safari can show it.
function playFrames({canvas,pen}, duration, draw, reset, done) {
  let frame, start, fallback;
  function release() {
    cancelAnimationFrame(frame);
    canvas.removeEventListener('contextlost', lost);
    canvas.width = canvas.height = 0;
    canvas.remove();
    reset();
  }
  function lost() {
    const parent = canvas.parentElement;
    release();
    if (parent) fallback = simpleReaction(parent, done);
  }
  function tick(now) {
    if (start === undefined) start = now;
    const t = Math.min(1, (now - start) / duration);
    if (pen.isContextLost?.()) return lost();
    try {
      pen.clearRect(-20,-10,140,120);
      draw(t);
    } catch (error) {
      console.warn('TinyTalk drawing:',error);
      return lost();
    }
    if (t < 1) frame = requestAnimationFrame(tick);
    else done?.();
  }
  canvas.addEventListener('contextlost',lost);
  frame = requestAnimationFrame(tick);
  return () => { if (fallback) fallback(); else release(); };
}

// Cards use one drawing layer. Living animals in Tiny World already have one,
// so those scenes put the same props in a transparent layer above the actor.
function showAction(card, word, duration, onFinish, turn = 0) {
  const picture = card.querySelector('.picture');
  const toy = picture.querySelector('.toy');
  const alternate = card.classList.contains('alternate');
  const layer = actionLayer(picture,4);
  if (!layer) return simpleReaction(picture,onFinish);
  const {canvas,pen} = layer;

  const {sin, cos, PI} = Math;
  const accent = getComputedStyle(card).getPropertyValue('--accent').trim();
  const tools = motionTools(pen, toy, accent);
  const {at, path, oval, stroke, move, arc, clamp, fade, sparkle, bubbles, call, heart,
    chimes, butterfly, leaves, sleep, puffs, ball, white, blue, orange, tau} = tools;

  function fruit(t) {
    const hop = arc(t/.62) + .24*arc((t-.62)/.32);
    const sway = sin(tau*t)*sin(PI*t);
    switch (word) {
      case 'Banana': move(0, -4*hop, 12*sway, '65% 88%'); break;
      case 'Cherries':
      case 'Grapes': move(0, 0, 12*sway, '66% 7%'); break;
      case 'Pineapple': move(0, -3*hop, -11*sway, '55% 90%'); break;
      case 'Watermelon': move(2*sway, -4*hop, 12*sway); break;
      case 'Peach': case 'Coconut': case 'Lemon':
      case 'Orange': move(8*sway, -3*hop, 16*sway, '50% 50%'); break;
      case 'Pear': move(0, -5*hop, 9*sway, '38% 87%'); break;
      case 'Apple': move(0, -9*hop, -6*sway); break;
      case 'Strawberry': move(-4*sway, -10*hop, 9*sway); break;
      default: move(2*sway, -7*hop, -8*sway, '50% 63%');
    }
    chimes(t);
  }

  // The same canvas carries both the animal and its props. If the painting
  // is still loading, move the original tile instead.
  function animal(t) {
    function pose(x, y, angle = 0, pivot = '50% 74%', joints) {
      if (puppet) {
        const [cx,cy] = pivot.split(' ').map(parseFloat);
        pen.save();
        pen.translate(cx+x,cy+y);
        pen.rotate(angle*PI/180);
        pen.translate(-cx,-cy);
        const drawn = puppet.draw(pen,t,joints);
        pen.restore();
        if (drawn) {
          toy.style.visibility = 'hidden';
          return;
        }
      }
      move(x,y,angle,pivot);
    }

    if (turn) {
      tools.pose = pose;
      if (petAction(word, turn, t, tools) || forestAction(word, turn, t, tools) ||
          farmAction(word, turn, t, tools) || seaAction(word, turn, t, tools)) return;
    }
    const lift = sin(t*PI);
    const sway = lift*sin(tau*t);
    switch (word) {
      case 'Cat':
        pose(0, -1.7*lift, 4*sway);
        butterfly(t, alternate);
        break;
      case 'Dog':
        pose(-3*sway, -7*arc(2*t) - 4*arc(2*t-1), -5*sway);
        ball(t);
        break;
      case 'Rabbit': {
        // Crouch, hop towards the child and settle before lifting one paw.
        const jump = arc((t-.06)/.26);
        const land = arc((t-.32)/.1);
        const greet = clamp((t-.31)/.13) * clamp((.93-t)/.12);
        const wave = greet * sin((t-.43)*tau*4.5);
        const x = -5*jump - 4*greet;
        const y = 4*arc(t/.06) - 8.5*jump + 2.5*land;
        oval(49+x, 91, 27-10*jump, 2.8-jump, '#93625330');
        pose(x,y,-3*jump,'50% 90%', {
          ear: -13*jump + 6*wave - 8*land,
          farEar: -12*jump + 4*wave - 5*land,
          neck: -6*greet + 3*wave + 5*land,
          paw: -105*greet + 16*wave,
          wrist: 7*greet + 4*wave,
          blink: arc((t-.66)/.07)
        });
        puffs((t-.29)/.31, 22, 89, -15, -9);
        call((t-.4)/.22, 82, 56, -.54, orange);
        call((t-.62)/.22, 82, 56, -.54, orange);
        const u = (t-.31)/.65;
        at(84, 14-2*arc(u), -.12, fade(u), () => {
          const scale = .8+.2*clamp(u*6)+.12*arc(u*4);
          pen.scale(scale,scale);
          pen.beginPath();
          pen.moveTo(-11, 8);
          pen.bezierCurveTo(-24, -1, -13, -13, 1, -13);
          pen.bezierCurveTo(24, -13, 24, 12, 1, 11);
          pen.lineTo(-4, 11);
          pen.lineTo(-14, 16);
          pen.closePath();
          path(white, '#e58949', 1.25);
          if (!showWords) return heart();
          pen.font = '600 17px Fredoka, sans-serif';
          pen.textAlign = 'center';
          pen.fillStyle = '#bb522c';
          const hello={en:'Hi!',vi:'Chào!',zh:'你好',ja:'やあ',ko:'안녕',fr:'Salut !',es:'¡Hola!'};
          pen.fillText(hello[study.code], 0, 4.5, 32);
        });
        sparkle((t-.4)/.32, 16, 33, 7, orange);
        sparkle((t-.58)/.32, 20, 16, 6, orange);
        break;
      }
      case 'Duck':
        pose(-5*sway, -3*lift, 4*sin(3*tau*t)*lift);
        bubbles(t, alternate ? 77 : 91);
        break;
      case 'Elephant':
        pose(0, -2*lift, 3*sway);
        if (alternate) {
          call(t, 11, 21, -2.35, blue);
          call(t, 89, 21, -.8, blue);
        } else {
          call(t, 10, 12, -.96, blue);
          call((t-.34)/.66, 10, 12, -.96, blue);
        }
        break;
      case 'Lion':
        pose(0, -2*lift, -3*sway);
        call(t/.7, alternate ? 50 : 87, alternate ? 28 : 37, -.35, orange);
        call((t-.37)/.63, alternate ? 50 : 87, alternate ? 28 : 37, -.35, orange);
        break;
      case 'Monkey':
        if (alternate) pose(0, -5*arc(2*t) - 4*arc(2*t-1), 5*sway);
        else pose(0, 0, 13*sway, '43% 6%');
        leaves(t, 1);
        break;
      case 'Panda':
        if (alternate) {
          pose(0, -2*lift, 1.8*sway);
          sleep(t);
        } else {
          pose(0, -1.2*lift, 3*sin(3*tau*t)*lift);
          leaves(t, -1);
        }
        break;
      case 'Fish': case 'Turtle': case 'Dolphin': case 'Crab':
      case 'Jellyfish': case 'Starfish': case 'Octopus':
        if (word === 'Dolphin') pose(-10*sway, -11*lift, -17*sway, '50% 50%');
        else if (word === 'Crab') pose(11*sway, -1.5*lift, 3*sin(6*tau*t)*lift);
        else if (word === 'Jellyfish' || word === 'Octopus') pose(3*sway, -7*arc(t*2)-5*arc(2*t-1), 6*sway);
        else pose(8*sway, -4*lift, (word === 'Starfish' ? 19 : 6)*sway, '50% 50%');
        bubbles(t, 86);
        break;
      case 'Butterfly': case 'Bird':
        pose(10*sway, -9*lift, -8*sway, '50% 50%');
        if (word === 'Bird') chimes(t);
        else leaves(t, -1);
        break;
      case 'Frog': case 'Squirrel': case 'Chick':
        pose(5*sway, -10*arc(t/.52) - 5*arc((t-.52)/.4), 5*sway);
        if (word === 'Frog') bubbles((t-.37)/.63, 91);
        else puffs(t, 19, 82, -14, -11);
        break;
      case 'Zebra': case 'Horse': case 'Dinosaur':
        pose(6*sway, -5*arc(2*t) - 3*arc(2*t-1), -4*sway);
        puffs(t, 16, 88, -13, -8, '#ffe9bd');
        break;
      case 'Giraffe': case 'Koala': case 'Goat':
        pose(0, 2*lift, 4*sway, '50% 86%');
        leaves(t, word === 'Giraffe' ? 1 : -1);
        break;
      case 'Bear': case 'Sheep': case 'Pig':
        pose(0, -4*arc(t), 6*sway, '50% 85%');
        at(13+5*sway, 44-34*t, -.27, fade(t), heart);
        at(85-4*sway, 54-36*t, .24, fade((t-.22)/.78), heart);
        break;
      case 'Rooster':
        pose(0, -2*lift, 4*sway);
        at(14, 39-22*lift, .9*t, fade(t), () => {
          oval(0,0,8,8,'#ffcd35',white,1);
          for (let i=0; i<8; i++) {
            stroke(11,0,4,0,orange,2.2);
            pen.rotate(PI/4);
          }
        });
        break;
      case 'Penguin':
        pose(4*sway, -3*lift, 8*sin(2*tau*t)*lift, '50% 90%');
        bubbles(t, 88);
        break;
      case 'Tiger': case 'Fox':
        pose(0, -2*lift, -3*sway);
        butterfly(t, true);
        break;
      case 'Cow':
        pose(0, -2*lift, 3*sway);
        call(t/.63, 92, 31, -.25, orange);
        call((t-.45)/.55, 92, 31, -.25, orange);
        break;
    }
  }

  function vehicle(t) {
    const lift = sin(PI*t);
    const drive = sin(tau*t)*lift;
    const roll = sin(5*tau*t)*lift;
    switch (word) {
      case 'Taxi': case 'Car':
        move(6*drive, -.9*roll, -2*drive);
        call(t/.46, 94, 54, -.24, orange);
        call((t-.45)/.55, 94, 54, -.24, orange);
        break;
      case 'Bus':
        move(7*lift, -.6*roll, 2*drive);
        puffs((t-.34)/.66, 89, 79, 14, -8);
        break;
      case 'Train':
        move(-8*lift, -1.5*roll, 0);
        puffs(t, 21, 15, 48, -16);
        break;
      case 'Airplane':
        move(11*drive, -9*lift, -6*drive, '50% 50%');
        puffs(t, 16, 62, -28, 12);
        break;
      case 'Sailboat': case 'Boat':
        move(5*drive, -2*lift, 7*drive, '50% 87%');
        bubbles(t, 87);
        break;
      case 'Scooter': case 'Bicycle':
        move(8*drive, -1.6*roll, -3*drive);
        call(t/.55, 68, 17, -.79, orange);
        call((t-.29)/.71, 68, 17, -.79, orange);
        break;
      case 'Tractor': case 'Bulldozer': case 'Excavator': case 'Truck':
        move(-7*lift, -1.6*roll, -2*drive);
        puffs(t, 85, 81, 19, -12, '#fddcb1');
        break;
      case 'Dump truck': case 'Motorcycle':
        move(9*lift, -1.3*roll, -3*drive);
        puffs(t, 16, 78, -23, -10);
        break;
      case 'Rocket':
        move(9*lift, -10*lift, 3*drive, '50% 50%');
        puffs(t, 21, 79, -23, 15);
        sparkle(t/.75, 24, 19, 7, orange);
        sparkle((t-.22)/.78, 85, 70, 6, blue);
        break;
      case 'Ambulance': case 'Fire truck': case 'Police car':
        move(7*drive, -.9*roll, -2*drive);
        for (const side of [-1,1]) {
          const x = 50 + 7*drive + side*16;
          const color = side > 0 ? '#f74255' : blue;
          call(t/.6, x, 18, side > 0 ? -.9 : PI+.9, color);
          call((t-.45)/.55, x, 18, side > 0 ? -.9 : PI+.9, color);
        }
        break;
      case 'Helicopter':
        move(-6*drive, -10*lift, 4*drive, '50% 44%');
        at(50-6*drive, 20-10*lift, -.08, .95*fade(t), () => {
          for (let i=0; i<2; i++) {
            pen.beginPath();
            pen.ellipse(0, 0, 45, 7, 0, t*11*PI+i*PI, t*11*PI+i*PI+1.9);
            path(null, white, 2.5);
          }
        });
        break;
    }
  }

  function colors(t) {
    const ink = card.style.getPropertyValue('--ink');
    const rim = word === 'White' ? accent : white;
    const bounce = arc(t/.44) - .32*arc((t-.44)/.32);
    toy.style.transform = 'scale(' + (1 + .12*bounce) + ')';
    for (let i=0; i<9; i++) {
      const angle = i*tau/9 + .19;
      const u = (t - .05*(i%3)) / .9;
      const d = 30 + 19*u;
      at(50+cos(angle)*d, 50+sin(angle)*d-9*arc(u)+7*u*u, angle, fade(u), () => {
        const r = (i%2 ? 3.7 : 2.6)*(1-.4*u);
        oval(0, 0, r*(1.65-u), r, ink, rim, .85);
      });
    }
  }

  function things(t) {
    const lift = sin(PI*t);
    const sway = sin(tau*t)*lift;
    const bounce = arc(t/.51)+.51*arc((t-.51)/.32)+.14*arc((t-.83)/.17);
    switch (word) {
      case 'Fan': case 'Clock': case 'Lamp': case 'Door': case 'Refrigerator': case 'Piano':
        // The layered SVGs use the same switches and moving parts as the home scene.
        break;
      case 'Ball':
        move(5*sway, -12*bounce, 18*sway, '50% 50%');
        at(54+5*sway, 85, 0, fade(t), () => {
          oval(0, 0, 28-14*bounce, 3-bounce, '#75547e38');
        });
        for (const side of [-1,1]) {
          call((t-.48)/.27, 54+side*23, 80, side > 0 ? -.3 : PI+.3, orange);
        }
        break;
      case 'Soap': case 'Toothbrush':
        if (word === 'Toothbrush') move(6*sin(4*tau*t)*lift, -3*lift, 4*sway);
        else move(4*sway, -5*lift, -8*sway);
        for (let i=0;i<6;i++) {
          const u=(t-.07*i)/.65;
          at(50+(i%2 ? 1 : -1)*(37+6*cos(6*u+i)), 64-57*u, 0, fade(u), () => {
            const r=3+i%3;
            oval(0,0,r,r,'#87def4aa',white,1);
            oval(-1,-1,.9,.9,white);
          });
        }
        break;
      case 'Umbrella':
        move(0, -3*lift, 5*sway, '50% 20%');
        // Each drop bounces outwards from the curved canopy.
        for (let i=0; i<10; i++) {
          const u = (t-.06*i)/.46;
          const side = i%2 ? -1 : 1;
          const r = 15 + (i*19)%27;
          const hit = 14+r*r/65-3*lift+side*r*.087*sway;
          const out = clamp((u-.54)/.46);
          const y = -6+(hit+6)*clamp(u/.54)**2 - 12*arc(out) + 9*out;
          at(50+side*(r+17*out), y, side*out, fade(u), () => oval(0,0,1.7,3.5,blue,white,.8));
        }
        break;
      case 'Shoes':
        move(-6*sway, -7*arc(2*t)-5*arc(2*t-1), 11*sway);
        puffs((t-.4)/.6, 82, 84, 16, -10);
        break;
      case 'Chair':
        move(0, -4*Math.abs(sway), 11*sway, '50% 89%');
        call(t/.5, 84, 80, -.3, orange);
        call((t-.5)/.5, 14, 80, PI+.3, orange);
        break;
      case 'Blanket':
        move(0,-2*lift,6*sway);
        sleep(t);
        break;
      case 'Teddy bear':
        move(0,-3*lift,8*sway);
        for (const side of [-1,1]) {
          const u = (t-(side > 0 ? .21 : 0))/.79;
          at(50+side*(34+9*u), 47-35*u, side*.24, fade(u), heart);
        }
        break;
      case 'Cup': case 'Bowl':
        move(0, 4*lift, 4*sway);
        for (let i=0; i<3; i++) {
          const u = (t-.12*i)/.76;
          at((word==='Cup' ? 43 : 50)+15*(i-1), 28-17*u, 0, fade(u), () => {
            pen.beginPath();
            pen.moveTo(0,0);
            pen.bezierCurveTo(-11,-6, 10,-10, 0,-18);
            path(null, '#82accc88', 4.5);
            path(null, white, 2.6);
          });
        }
        break;
      case 'Spoon':
        move(0, 0, 25*lift, '79% 20%');
        sparkle(t/.8, 13, 47, 9, blue);
        sparkle((t-.32)/.68, 28, 40, 6, blue);
        break;
      case 'Hat':
        move(8*sway, -10*arc(t), 14*sway, '50% 50%');
        leaves(t,-1);
        break;
      case 'Coat':
        move(0, -2*lift, 6*sway, '50% 9%');
        for (let i=0; i<4; i++) {
          const u = (t-.12*i)/.64;
          at((i%2 ? 89 : 11)+5*sin(7*u), 4+73*u, 2*u, fade(u), () => {
            for (let j=0; j<3; j++) {
              stroke(-6,0,12,0,blue,3.3);
              stroke(-6,0,12,0,white,1.8);
              pen.rotate(PI/3);
            }
          });
        }
        break;
      case 'Scissors': {
        const cut = clamp((t-.37)/.63);
        move(0, -8*arc(t/.76));
        for (const side of [-1,1]) {
          at(54+side*32*cut, 19-9*arc(cut)+35*cut*cut, side*cut, fade(t), () => {
            stroke(0,0,side*32,0,white,8);
            stroke(0,0,side*32,0,'#34bfaa',6);
          });
        }
        sparkle((t-.28)/.34, 54, 19, 11, orange);
        break;
      }
      case 'Basket': {
        // The fruit disappears behind the front rim on landing.
        const fall = clamp(t/.58);
        const dip = 5*arc((t-.51)/.36);
        move(0, dip);
        at(50, dip, 0, fade(t), () => {
          pen.beginPath();
          pen.rect(-32,-10,64,42);
          pen.clip();
          pen.translate(-21+30*fall, 3+33*fall*fall-4*arc((t-.58)/.31));
          stroke(0,-8,4,-7,'#91512d',2.5);
          oval(-4,-12,6,3,'#63b441',white,1);
          oval(0,0,12,11,'#f34b4c',white,1.3);
          oval(-5,-4,2.5,1.8,white);
        });
        break;
      }
      case 'Box':
        move(0,-5*bounce,7*sway);
        for (let i=0; i<12; i++) {
          const u = (t-.05*(i%5))/.8;
          const dx = (i%2 ? 1 : -1)*(25+3*i);
          at(50+dx*u, 29-(23+i%4*4)*arc(u)+57*u*u, i+7*u, fade(u), () => {
            stroke(-2,0,4,0,white,5);
            stroke(-2,0,4,0,[blue,'#f14d95','#2bbb8d',orange][i%4],3);
          });
        }
        break;
      case 'Book':
        // The pages open over the blue cover, then a leaf turns at the spine.
        at(50, 46, 0, fade(t), () => {
          for (const side of [-1,1]) {
            pen.beginPath();
            pen.moveTo(0,-21);
            pen.quadraticCurveTo(20*side,-31,43*side,-24);
            pen.lineTo(43*side,25);
            pen.quadraticCurveTo(20*side,18,0,28);
            pen.closePath();
            path('#fff9df', '#eab762', 1.2);
            for (let i=0; i<4; i++) stroke(8*side,-9+8*i,26*side,-3,blue,2.6);
          }
          const angle = PI*clamp((t-.17)/.66);
          pen.beginPath();
          pen.moveTo(0,-21);
          pen.quadraticCurveTo(20*cos(angle),-32-15*sin(angle),43*cos(angle),-24-9*sin(angle));
          pen.lineTo(43*cos(angle),25-9*sin(angle));
          pen.quadraticCurveTo(20*cos(angle),18-15*sin(angle),0,28);
          path('#fffdf6', '#eab762', 1.2);
          oval(21*cos(angle),-9*sin(angle),10*Math.abs(cos(angle)),10,'#ffd53d');
        });
        break;
      case 'Mirror':
        move(0,-2*lift,9*sway,'50% 50%');
        sparkle(t, 35+30*t, 63-39*t, 14, blue);
        sparkle((t-.37)/.63, 60, 68, 7, blue);
        break;
    }
  }

  function shapes(t) {
    const lift = sin(PI*t);
    const sway = sin(tau*t)*lift;
    const beat = arc(t/.36) + .77*arc((t-.42)/.37);

    // Keep the wink and smile attached to the moving cutout.
    function smile(x, y, angle) {
      move(x, y, angle, '50% 50%');
      at(50+x, 50+y, angle*PI/180, fade(t), () => {
        const ink = '#332744';
        for (const side of [-1, 1]) {
          const wink = side === 1 ? arc((t-.32)/.24) : 0;
          const height = 6 - 5*wink;
          oval(side*18, 4, 4.7, 2.6, '#ffb3b3');
          oval(side*12, -4, 4.1, height, ink, white, 1.2);
          if (wink < .8) oval(side*12-1, -4-height*.36, 1.4, 1.4*(1-wink), white);
        }
        pen.beginPath();
        pen.moveTo(-5, 4);
        pen.quadraticCurveTo(0, 10+4*lift, 5, 4);
        path(null, white, 4.3);
        path(null, ink, 2.6);
      });
    }

    switch (word) {
      case 'Circle':
        // Roll along the bottom edge, one radius of travel per radian.
        smile(11*sway, 0, 15*sway);
        break;
      case 'Oval':
        smile(4*sway, -3*beat, 25*sway);
        break;
      case 'Heart':
        toy.style.transform = 'scale(' + (1+.12*beat) + ')';
        for (const side of [-1, 1]) {
          const u = (t - (side === 1 ? .42 : 0))/.58;
          at(50+side*(25+18*u), 52-43*u, side*.32, fade(u), () => {
            heart(accent);
          });
        }
        break;
      case 'Square':
      case 'Rectangle':
        smile(0, -7*beat, (word === 'Square' ? 8 : -5)*sway);
        break;
      case 'Semicircle':
        // The flat side stays horizontal as the sun rises.
        smile(0, -7*lift, 0);
        for (let i=1; i<6; i++) {
          at(50, 71-7*lift, -i*PI/6, fade(t), () => {
            stroke(50, 0, 8+2*sin(2*tau*t+i), 0, orange, 3.4);
          });
        }
        break;
      case 'Crescent':
        move(0,-4*beat,10*sway);
        sparkle(t/.75, 73, 40, 12, orange);
        sparkle((t-.31)/.69, 88, 20, 7, orange);
        break;
      case 'Star':
        move(0, 0, 180*(1-cos(PI*t)), '50% 50%');
        sparkle(t/.56, 85, 14, 10, orange);
        sparkle((t-.2)/.56, 12, 78, 8, orange);
        sparkle((t-.44)/.56, 90, 75, 11, orange);
        break;
      default: {
        // Light up one corner at a time in the order of the notes.
        const corners = {
          Triangle: [[6,86],[50,8],[94,86]],
          Diamond: [[50,4],[87,48],[50,93],[13,48]],
          Pentagon: [[50,4],[95,37],[78,89],[22,89],[5,37]],
          Hexagon: [[27,8],[73,8],[97,48],[73,88],[27,88],[3,48]]
        }[word];
        const hop = 3*arc(t);
        move(0, -hop);
        corners.forEach(([x,y], i) => sparkle((t - i*.56/(corners.length-1))/.44, x, y-hop, 10, accent));
      }
    }
  }

  function body(t) {
    const wave = sin(2*tau*t)*sin(PI*t);
    const twice = arc(t/.42) + .7*arc((t-.47)/.45);
    switch (word) {
      case 'Hair': case 'Head':
        move(0, 4*twice, 6*twice, '50% 90%');
        break;
      case 'Eye':
        sparkle(t/.74, 54, 54, 7, blue);
        sparkle((t-.34)/.66, 43, 61, 4, blue);
        break;
      case 'Ear':
        move(2*twice, 0, 6*twice);
        call(t, 19, 48, PI, accent);
        break;
      case 'Nose':
        move(0, -4*twice);
        for (const side of [-1,1]) call(t, 50+side*34, 65, side===1 ? .32 : PI-.32, accent);
        break;
      case 'Tongue': case 'Mouth':
        at(72+18*t, 51-38*t, .32, fade(t), heart);
        break;
      case 'Teeth':
        for (let i=0;i<4;i++) sparkle((t-i*.16)/.52, 27+15*i, 51+i%2*5, 8, blue);
        break;
      case 'Chin': case 'Knee': case 'Elbow':
        move(0, -3*twice, 3*wave);
        if (word === 'Chin') sparkle(t, 43, 46, 8, accent);
        if (word === 'Knee') sparkle(t, 23, 43, 8, accent);
        if (word === 'Elbow') sparkle(t, 52, 78, 8, accent);
        break;
      case 'Finger': case 'Hand':
        move(0, -3*arc(t), 16*wave, '52% 89%');
        break;
      case 'Arm':
        move(0, -4*arc(t), -10*arc(t), '29% 74%');
        sparkle(t, 77, 52, 8, orange);
        break;
      case 'Toes': case 'Leg': case 'Foot':
        move(0, -8*twice, -8*twice, '77% 69%');
        for (const delay of [.31,.73]) call((t-delay)/.27, 22, 71, 2.56, accent);
        break;
    }
  }

  const topic = card.dataset.topic || card.parentElement.dataset.topic;
  const render = {animals: animal, fruits: fruit, vehicles: vehicle, things, colors, shapes, body}[topic];
  const extra = turn && {fruits: fruitAction, vehicles: vehicleAction, things: thingAction,
    colors: colorAction, shapes: shapeAction, body: bodyAction}[topic];
  const showWords = !card.closest('.pictures-only, .no-words');
  const animalName = word === 'Cat' && alternate ? 'kitten' : card.dataset.word;
  const puppet = topic === 'animals' && prepareCardAnimal(toy, animalName, canvas);
  if ((!turn || word === 'Fan' || word === 'Lamp') && toy.querySelector('.house-toy')) {
    toy.classList.add('on','acting');
  }
  return playFrames(layer, duration, t => {
    if (extra) extra(word, turn, t, tools);
    else render(t);
  }, () => {
    if (puppet) puppet.close();
    toy.classList.remove('on','acting');
    for (const property of ['visibility','transform','transform-origin','clip-path','opacity']) {
      toy.style.removeProperty(property);
    }
  }, onFinish);
}
