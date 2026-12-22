// Coordinates follow the mouths and paws in the 3 × 3 learn-animals painting.
function forestAction(word, turn, t, tools) {
  const {pen, at, path, oval, stroke, pose, arc, clamp, fade, sparkle, call, heart,
    chimes, leaves, sleep, ball, white, blue, orange, tau} = tools;
  const {sin, cos, PI} = Math;
  const lift = sin(PI*t), sway = lift*sin(tau*t);
  const bite = arc((t-.35)/.18) + arc((t-.56)/.18);

  function nibble(x, y, angle) {
    const eaten = clamp((t-.35)/.18) + clamp((t-.56)/.18);
    const reach = 1 - clamp(t/.35);
    pose(0, 1.6*bite, 2*bite, x+'% '+y+'%');
    at(x+20*reach, y+1.6*bite+10*reach, angle+.12*bite, fade(t/.86), () => {
      stroke(0, 0, 24-9*eaten, 0, '#547531', 1.6);
      for (let i=0; i<4; i++) {
        const offset = 7+6*i-9*eaten;
        const side = i%2 ? 1 : -1;
        at(offset, 4*side, side*.78, clamp(offset/4), () => {
          oval(0, 0, 7, 3.3, i%2 ? '#78bb3a' : '#41a570', white, .8);
          stroke(-5, 0, 7, 0, '#3c7c40', .8);
        });
      }
    });
    at(x+20, y-9*arc(t), .23, fade((t-.68)/.32), heart);
  }

  function nap(eyes, fur) {
    const angle = -5*lift+2*sway;
    pose(0, 4*lift, angle, '50% 85%');
    at(50, 85+4*lift, angle*PI/180, fade(t), () => {
      for (const [x, y] of eyes) at(x-50, y-85, -.15, 1, () => {
        oval(0, 0, 3.2, 3.3, fur);
        pen.beginPath();
        pen.moveTo(-2.5, -.6);
        pen.quadraticCurveTo(0, 2.2, 2.5, -.6);
        path(null, '#5d3828', 1.2);
      });
    });
    sleep(t);
  }

  switch (word) {
    case 'Tiger':
      if (turn === 1) {
        const roar = arc(t/.46) + arc((t-.47)/.46);
        pose(0, -4*roar, -2*roar, '68% 56%');
        at(68, 56-2*roar, 0, roar, () => {
          oval(0, 0, 5, 4*roar, '#67362e', white, .7);
          oval(0, 1.5*roar, 3.2, 1.7*roar, '#ff8881');
        });
        for (const delay of [0,.47]) call((t-delay)/.53, 81, 55, -.14, orange);
      } else {
        pose(5*arc(t/.36), -3*arc((t-.21)/.42), 3*sway);
        at(20, 24, 0, 1, () => {
          pen.scale(.8, .8);
          ball(t);
        });
      }
      break;
    case 'Giraffe':
      if (turn === 1) nibble(64, 25, -.27);
      else {
        // The balloon rebounds when the giraffe nudges it with its nose.
        const nudge = arc(t/.63), float = arc((t-.32)/.68);
        pose(0, 0, 6*nudge, '50% 90%');
        at(92-8*nudge+4*float, 32-10*nudge-20*float, .22*sway, fade(t), () => {
          stroke(0, 12, -4*sway, 18, '#bb6883', 1);
          oval(0, 0, 10, 12, '#fb6587', white, 1.3);
          oval(-4, -5, 2, 3, '#ffd3de');
          oval(0, 12, 2, 1.6, '#c13965');
        });
        sparkle((t-.3)/.3, 71, 30, 6, orange);
      }
      break;
    case 'Zebra':
      if (turn === 1) {
        // Sniff a daisy, then sneeze the petals into the air.
        const sniff = arc(t/.62), sneeze = arc((t-.47)/.26);
        pose(0, 4*sniff-4*sneeze, 5*sniff-6*sneeze, '50% 75%');
        at(87, 55, 0, fade(t), () => {
          stroke(0, 1, 4, 21, '#589d45', 2);
          for (let i=0; i<6; i++) {
            const u = clamp((t-.52-i*.02)/.38);
            const a = i*tau/6;
            at(6*cos(a)+10*u*cos(a), 6*sin(a)-27*u, a+5*u, 1-u, () =>
              oval(0, 0, 5, 3.2, white, '#f4ad45', .8));
          }
          oval(0, 0, 4.5, 4.5, '#ffbf1c', white, .7);
        });
      } else {
        pose(4*sway, -5*Math.abs(sin(3*tau*t))*lift, 6*lift*sin(3*tau*t));
        chimes(t);
      }
      break;
    case 'Bear':
      if (turn === 1) {
        const reach = arc(t/.75);
        pose(0, 2*bite, 4*reach, '73% 48%');
        at(85-10*reach, 80-21*reach, -.4*reach+.21*bite, fade(t), () => {
          oval(0, 2, 12, 11, '#ac532d', white, 1.4);
          oval(0, -6, 11, 4.6, '#f59227', '#863d20', 1.2);
          oval(0, -7, 9.5, 3.5, '#ffcc32');
          stroke(-4, -6, 0, 9, '#ffcc32', 4.3);
          stroke(4, -6, 0, 4, '#ffcc32', 3);
          stroke(-5, -8, 4, 0, white, 1.4);
        });
        sparkle((t-.4)/.49, 89, 42, 7, orange);
      } else {
        nap([[63.5,33],[77.5,31]], '#aa724b');
      }
      break;
    case 'Fox':
      if (turn === 1) {
        pose(-6*sway, -8*arc(t/.61)-4*arc((t-.61)/.39), -6*sway);
        leaves(t, 1);
        leaves(t, -1);
      } else {
        pose(0, -2*lift, 7*sway);
        for (let i=0; i<3; i++) {
          const a = tau*(t+i/3);
          at(50+40*sin(a), 42+30*cos(a), .4*sin(a), fade(t), () => {
            oval(0, 0, 8, 8, '#ffda4355');
            oval(0, 0, 4, 4, '#ffd321', white, 1);
            for (const side of [-1,1]) oval(4*side, -4, 3, 2+sin(13*a), white, '#77b7df', .7);
          });
        }
      }
      break;
    case 'Koala':
      if (turn === 1) nibble(54, 45, .7);
      else {
        nap([[43.5,36],[61,33]], '#b8aaa4');
        at(81, 58-30*t, .2, fade(t), heart);
      }
      break;
    case 'Penguin':
      if (turn === 1) {
        const u = clamp(t/.62);
        pose(0, 0, 4*arc((t-.53)/.33), '74% 9%');
        at(94-20*u, 75-66*u-23*arc(u), 1.25*u, fade(t/.7), () => {
          pen.beginPath();
          pen.moveTo(5, 0); pen.lineTo(12, -5); pen.lineTo(12, 5); pen.closePath();
          path(blue, white, 1);
          oval(0, 0, 8, 5, '#48c6e5', white, 1.2);
          oval(-4, -1, 1.4, 1.4, '#244567');
        });
        at(85, 34-10*lift, .2, fade((t-.62)/.38), heart);
      } else {
        pose(9*sway, -2*lift, -8*sway, '50% 90%');
        for (let i=0; i<8; i++) {
          const u = (t-i*.053)/.62;
          at(9+(i*37)%83+6*sin(tau*u), 85*u, 2*u, fade(u), () => {
            for (let j=0; j<3; j++) {
              stroke(-4, 0, 8, 0, '#6accf5', 1.5);
              pen.rotate(PI/3);
            }
            oval(0, 0, 1.5, 1.5, white);
          });
        }
      }
      break;
    case 'Squirrel':
      if (turn === 1) {
        const fall = clamp(t/.42);
        pose(-4*arc((t-.4)/.5), 0, -5*arc((t-.4)/.5));
        at(87, 13+69*fall*fall-13*arc((t-.42)/.3), 2*fall-1.7, fade(t), () => {
          oval(0, 1, 7.4, 9, '#de8940', white, 1.2);
          stroke(0, -8, 2, -5, '#764021', 2.5);
          oval(0, -5, 9, 4.8, '#814023', white, .9);
          stroke(-4, -6, 3, -1, '#c5834b', 1.6);
        });
        sparkle((t-.42)/.36, 95, 69, 6, orange);
      } else {
        pose(0, 1.8*bite, 3*bite, '76% 57%');
        for (let i=0; i<6; i++) {
          const u = (t-.36-.21*(i%2)-.02*i)/.26;
          at(77+(10+3*i)*u, 49-6*arc(u)+21*u*u, 5*u, fade(u), () =>
            oval(0, 0, 1.9, 1.5, '#edaf58', '#b96e31', .6));
        }
        at(86, 29-9*t, .24, fade((t-.6)/.4), heart);
      }
      break;
    case 'Frog':
      if (turn === 1) {
        const u = clamp(t/.52), back = clamp((t-.52)/.16);
        const x = 70+(22-7*sin(2*tau*u))*(1-back);
        const y = 37-(23-8*cos(tau*u))*(1-back);
        pose(0, -3*arc((t-.68)/.32));
        if (t > .41 && t < .68) {
          const out = clamp((t-.41)/.11);
          stroke(70, 37, (x-70)*out, (y-37)*out, '#f66887', 3.6);
        }
        at(x, y, -.25, fade(t/.71), () => {
          for (const side of [-1,1]) oval(4*side, -4, 3, 4+2*sin(22*tau*t), white, blue, .8);
          oval(0, 0, 4.7, 3.6, '#354263', white, 1);
        });
      } else {
        const croak = arc(t/.43)+arc((t-.48)/.43);
        pose(0, -2*croak);
        at(60, 47+croak, -.19, croak, () => {
          oval(0, 0, 12+3*croak, 6+4*croak, '#fff1a8', '#d9b658', .8);
          oval(6, -3, 3, 1.7, white);
        });
        chimes(t);
      }
      break;
    default: return false;
  }
  return true;
}
