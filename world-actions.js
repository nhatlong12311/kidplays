// Reuse lessons for the same paintings. Other objects, such as an erupting
// volcano or a window at night, depend on the state of the whole landscape.
function worldReaction(place, name, word, turn) {
  function lesson(render, sounds) {
    return {frame:(t,tools)=>render(word,turn,t,tools), sound:sounds?.[word]?.[turn-1]};
  }
  if (lessonBank.animals.includes(word)) {
    // Keep the live animal recordings (including alternate calls) and
    // mouth synchronization. The kitten can also nap and play with yarn.
    if (name==='kitten') return lesson(petAction, animalSounds);
    if (place==='ocean' || name==='bird' || name==='butterfly') return lesson(seaAction);
    return lesson(farmAction);
  }
  if (lessonBank.vehicles.includes(word)) {
    // There is already one working signal in the street. No second light
    // on top of a car that could contradict the current stop/go instruction.
    if (turn===1 && (name==='car' || name==='police-car')) return lesson(cityLights);
    return lesson(vehicleAction, vehicleSounds);
  }
  if (lessonBank.fruits.includes(word)) return lesson(fruitAction, fruitSounds);
  // The checkout basket has its own receipt and count in the supermarket.
  if (place==='home' && lessonBank.things.includes(word)) return lesson(thingAction, thingSounds);
  const render = place==='dinosaurs' ? prehistoricAction : sceneryAction;
  return {frame:(t,tools)=>render(name,turn,t,tools)};
}

function cityLights(word, turn, t, {pen, at, path, oval, stroke, move, arc, fade, sparkle, white, blue, orange, tau}) {
  const sway=Math.sin(tau*t)*arc(t);
  if (word==='Police car') {
    // A pair of moving searchlights sweeps up from the light bar.
    for (const side of [-1,1]) {
      const color=side<0?'#ff5360':blue;
      at(47+5*side,28,side*(.62+.35*sway),fade(t),()=>{
        pen.beginPath();
        pen.moveTo(0,0);pen.lineTo(-10,-31);pen.lineTo(10,-31);pen.closePath();
        path(color+'a8');
        oval(0,-31,10,3,color,white,1.1);
        stroke(0,0,0,-31,white,1.6);
      });
    }
  } else {
    move(0,-1.5*arc(t),0);
    for (const [x,y] of [[65,51],[92,48]]) {
      const beam=arc(t/.47)+arc((t-.49)/.5);
      at(x,y,0,fade(t),()=>{
        pen.beginPath(); pen.moveTo(0,0); pen.lineTo(24*beam,-6);
        pen.lineTo(24*beam,11); pen.closePath(); path('#fff78daa');
        oval(0,0,4,4,'#fff698',white,1);
      });
      sparkle((t-(x===65?.06:.29))/.67,x,y,10,orange);
    }
  }
}

// The painted hit area stays in place, including for small animals that
// come forward to greet the child. Only one extra scene runs at a time.
function playWorldReaction(button, reaction, life, done) {
  const toy=button.firstElementChild;
  const canvas=document.createElement('canvas');
  canvas.className='world-action';
  canvas.setAttribute('aria-hidden','true');
  canvas.width=420; canvas.height=360;
  const pen=canvas.getContext('2d');
  if (!pen) return;
  pen.setTransform(3,0,0,3,60,30);
  pen.lineCap=pen.lineJoin='round';
  const tools=motionTools(pen,toy,'#ed6d88');
  tools.button=button;
  tools.board=button.parentElement;
  const growth=Math.min(.48,Math.max(0,18/parseFloat(button.style.width)-1));
  let frame, weight;
  tools.pose=(x,y,angle,pivot,joints={})=>{
    tools.move(x,y,angle,pivot);
    life.gesture(button,joints,weight);
  };
  // Cancel any remaining travel on the painting, keeping its moving parts.
  for (const a of toy?.getAnimations()||[]) if (!a.animationName) a.cancel();
  button.classList.add('performing');
  button.append(canvas);
  const start=performance.now();
  function stop() {
    cancelAnimationFrame(frame);
    canvas.width=canvas.height=0;
    canvas.remove();
    button.classList.remove('performing');
    life.gesture(button,null);
    if (!toy) return;
    toy.classList.remove('acting');
    for (const property of ['transform','transform-origin','clip-path','scale']) toy.style.removeProperty(property);
  }
  function tick(now) {
    const t=tools.clamp((now-start)/2000);
    if (t>=1) return done();
    weight=tools.fade(t);
    pen.clearRect(-20,-10,140,120);
    reaction.frame(t,tools);
    if (growth && toy) {
      // Both layers expand about the same pivot, in their own coordinates.
      const pivot=toy.style.transformOrigin || '50% 50%';
      const [x,y]=pivot.split(' ').map(parseFloat);
      canvas.style.transformOrigin=((20+x)/1.4)+'% '+((10+y)/1.2)+'%';
      canvas.style.scale=toy.style.scale=String(1+growth*weight);
    }
    frame=requestAnimationFrame(tick);
  }
  frame=requestAnimationFrame(tick);
  return stop;
}
