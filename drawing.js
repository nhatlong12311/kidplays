(() => {
  const lessons = document.querySelector('#lessons');
  const studio = document.querySelector('#drawing');
  const open = document.querySelector('#open-drawing');
  const close = document.querySelector('#close-drawing');
  const paper = document.querySelector('#paper');
  let ctx;
  const pens = document.querySelector('#pens');
  const sizes = studio.querySelectorAll('[data-size]');
  const eraser = document.querySelector('#eraser');
  const undo = document.querySelector('#undo');
  const clear = document.querySelector('#clear-paper');

  // Strokes live in memory while the page is open. A clear is itself undoable.
  const strokes = [];
  let selected, width = 14, active = null, scale = 1;
  let bounds;

  function choose(tool) {
    if (selected) selected.setAttribute('aria-pressed', 'false');
    selected = tool;
    selected.setAttribute('aria-pressed', 'true');
    paper.classList.toggle('erasing', tool === eraser);
  }

  for (const [name, ink] of Object.entries(paints)) {
    // The white paper doubles as white ink through the eraser.
    if (name === 'White') continue;
    const pen = document.createElement('button');
    pen.type = 'button';
    pen.className = 'pen';
    pen.dataset.color = ink;
    pen.dataset.inkName = name;
    pen.setAttribute('aria-pressed', 'false');
    pen.style.setProperty('--ink', ink);
    pen.innerHTML = `<svg viewBox="0 0 50 100" aria-hidden="true">
      <path d="M8 33L22 4Q25-2 28 4L42 33V98H8Z" fill="currentColor"/>
      <path d="M8 33L18.8 10.5Q25 14 31.2 10.5L42 33L32 30L25 34L17 30Z" fill="#ffdeab"/>
      <path d="M8 33L18.8 10.5L17 30Z" fill="#fff2cc"/>
      <path d="M31.2 10.5L42 33L32 30Z" fill="#cd854c" opacity=".55"/>
      <path d="M8 33L17 30V98H8Z" fill="white" opacity=".26"/>
      <path d="M32 30L42 33V98H32Z" fill="#281324" opacity=".19"/>
      <path d="M19 33L23 35V96H19Z" fill="white" opacity=".14"/>
      <path d="M8 81h34M8 88h34" stroke="#fff" stroke-width="3" opacity=".58"/>
      <g class="chosen"><circle cx="25" cy="55" r="12" fill="white"/>
        <path d="m19 55 4 4 8-9" stroke="#2878cf" stroke-width="4" fill="none" stroke-linecap="round" stroke-linejoin="round"/>
      </g>
    </svg>`;
    pen.addEventListener('click', () => {
      choose(pen);
      const cue=study.word('colors',name);
      speak(pen, cue.text, {voice:cue.src,lang:cue.lang});
    });
    pens.append(pen);
  }
  choose(pens.firstElementChild);

  eraser.addEventListener('click', () => {
    stopAudio();
    choose(eraser);
  });
  for (const size of sizes) {
    size.style.setProperty('--dot', size.dataset.size + 'px');
    size.addEventListener('click', () => {
      width = Number(size.dataset.size);
      for (const button of sizes) button.setAttribute('aria-pressed', button === size);
    });
  }

  function controls() {
    undo.disabled = strokes.length === 0;
    clear.disabled = !strokes.length || strokes[strokes.length - 1].clear;
  }

  function ink(stroke) {
    ctx.globalCompositeOperation = stroke.erase ? 'destination-out' : 'source-over';
    ctx.strokeStyle = ctx.fillStyle = stroke.color;
    ctx.lineCap = ctx.lineJoin = 'round';
    ctx.lineWidth = stroke.width;
  }

  function dot(point) {
    ctx.beginPath();
    ctx.arc(point.x, point.y, ctx.lineWidth / 2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Interpolate through the middle of each pair of samples. Only the last
  // segment needs painting while the pencil is moving.
  function segment(points, i, end = false) {
    const a = points[Math.max(0, i-2)];
    const b = points[i-1];
    const c = end ? b : points[i];
    ctx.beginPath();
    ctx.moveTo((a.x+b.x)/2, (a.y+b.y)/2);
    ctx.quadraticCurveTo(b.x, b.y, (b.x+c.x)/2, (b.y+c.y)/2);
    ctx.stroke();
  }

  function repaint() {
    if (studio.hidden) return;
    bounds = paper.getBoundingClientRect();
    if (!bounds.width || !bounds.height) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    paper.width = Math.round(bounds.width * dpr);
    paper.height = Math.round(bounds.height * dpr);

    ctx = paper.getContext('2d');
    if (!ctx) return;

    let start = strokes.length;
    while (start && !strokes[start-1].clear) start--;
    const visible = strokes.slice(start);
    // Fit the ink after rotation, keeping circles round and the margins usable.
    let halfW = 1, halfH = 1;
    for (const stroke of visible) {
      if (stroke.erase) continue;
      for (const p of stroke.points) {
        halfW = Math.max(halfW, Math.abs(p.x) + stroke.width/2);
        halfH = Math.max(halfH, Math.abs(p.y) + stroke.width/2);
      }
    }
    scale = Math.min(1, bounds.width/(2*halfW), bounds.height/(2*halfH));
    ctx.setTransform(dpr*scale, 0, 0, dpr*scale, paper.width/2, paper.height/2);
    for (const stroke of visible) {
      ink(stroke);
      const points = stroke.points;
      dot(points[0]);
      for (let i=1; i<points.length; i++) segment(points,i);
      if (points.length > 1) segment(points,points.length,true);
    }
    controls();
  }

  function point(e) {
    return {
      x: (e.clientX - bounds.left - bounds.width/2)/scale,
      y: (e.clientY - bounds.top - bounds.height/2)/scale
    };
  }

  function finish() {
    if (!active) return;
    const {release, points} = active;
    if (points.length > 1) segment(points,points.length,true);
    active = null;
    release();
    controls();
  }

  paper.addEventListener('pointerdown', event => {
    if (event.button !== 0 || !event.isPrimary) return;
    if (active && event.pointerType !== 'pen') return;
    finish();
    event.preventDefault();
    if (!ctx) repaint();
    if (!ctx) return;
    const release = holdPointer(event,finish,move,end);
    bounds = paper.getBoundingClientRect();
    const erase = selected === eraser;
    active = {
      release, color: selected.dataset.color || '#fff', erase,
      width: (erase ? width + 32 : width)/scale, points: [point(event)]
    };
    strokes.push(active);
    ink(active);
    dot(active.points[0]);
  });

  function sample(event) {
    const p = point(event);
    const pts = active.points;
    const last = pts[pts.length-1];
    if (Math.hypot(p.x-last.x,p.y-last.y)*scale < .6) return;
    pts.push(p);
    segment(pts,pts.length-1);
  }

  function move(event) {
    for (const e of event.getCoalescedEvents?.() || []) sample(e);
    sample(event);
  }
  function end(event) {
    sample(event);
    finish();
  }
  paper.addEventListener('contextmenu', event => event.preventDefault());
  undo.addEventListener('click', () => {
    finish();
    strokes.pop();
    repaint();
  });
  clear.addEventListener('click', () => {
    finish();
    strokes.push({clear:true});
    repaint();
  });

  new ResizeObserver(() => {
    if (!studio.hidden) {
      const next = paper.getBoundingClientRect();
      if (bounds && bounds.width===next.width && bounds.height===next.height) return;
      finish();
      repaint();
    }
  }).observe(paper);
  open.addEventListener('click', () => {
    const fromPark=startView.enter(leaveDrawing);
    close.setAttribute('aria-label',fromPark?'Trang chủ':'Quay lại học');
    stopAudio();
    message.hidden = true;
    lessons.hidden = true;
    studio.hidden = false;
    for (const pen of pens.children) {
      const cue = study.word('colors',pen.dataset.inkName);
      pen.lang = study.code;
      pen.setAttribute('aria-label',cue.text);
      warmUp(cue.src);
    }
    repaint();
    close.focus({preventScroll:true});
  });
  function back() {
    if (!studio.hidden) screens.back();
  }
  // A touch right after rotation can end without the usual synthesized click.
  // The touch target stays where the finger started, even after a drag away.
  close.addEventListener('touchend', event => {
    event.preventDefault();
    if (event.touches.length || event.changedTouches.length!==1) return;
    const touch=event.changedTouches[0];
    if (close.contains(document.elementFromPoint(touch.clientX,touch.clientY))) back();
  }, {passive:false});
  close.addEventListener('click', back);
  function leaveDrawing() {
    stopAudio();
    finish();
    studio.hidden = true;
    // Keep the stroke data but free the large Retina backing store.
    paper.width = paper.height = 0;
    ctx = null;
    lessons.hidden = false;
    open.focus({preventScroll:true});
  }
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && !studio.hidden) close.click();
  });
})();
