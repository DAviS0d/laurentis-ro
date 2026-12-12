(() => {
  const fine = matchMedia('(hover: hover) and (pointer: fine) and (min-width: 760px)');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const contrast = matchMedia('(forced-colors: active)');
  const paused = () => reduced.matches || contrast.matches || document.body.classList.contains('motion-paused');

  // A precise centre and a damped outer dial, using the artwork's blue ink.
  const cursor = document.createElement('div');
  cursor.className = 'dial';
  cursor.setAttribute('aria-hidden', 'true');
  cursor.innerHTML = '<div class="dial-bezel"><div class="dial-face"><i></i><i></i><i></i><i></i><i></i></div></div><div class="dial-point"></div>';
  document.body.append(cursor);
  const bezel = cursor.firstElementChild, point = cursor.lastElementChild;
  let x = 0, y = 0, sx = 0, sy = 0, frame = 0, last = 0, active = false;
  function hide() {
    active = false;
    document.body.classList.remove('using-dial');
    cursor.classList.remove('down');
    cancelAnimationFrame(frame);
    frame = 0;
  }
  function follow(now) {
    const ease = 1 - Math.exp(-Math.max(1, now - last) / 58);
    last = now;
    sx += (x - sx) * ease;
    sy += (y - sy) * ease;
    bezel.style.transform = 'translate3d('+sx+'px,'+sy+'px,0)';
    frame = Math.abs(x-sx) + Math.abs(y-sy) > .25 ? requestAnimationFrame(follow) : 0;
  }
  function over(el) {
    if (!el || el.closest('input, textarea, select, option, iframe, [contenteditable], [disabled], .field, video, audio')) {
      hide();
      return;
    }
    const link = el.closest('a,button,summary,[role="button"],label');
    const mode = !link ? 'idle' : link.matches('[data-photo]') ? 'zoom'
      : link.matches('[data-video]') ? 'video'
      : link.matches('.driver') ? 'sound' : 'link';
    if (cursor.dataset.mode !== mode) cursor.dataset.mode = mode;
  }
  function move(e) {
    if (!fine.matches || paused() || e.pointerType !== 'mouse') {
      if (active) hide();
      return;
    }
    x = e.clientX;
    y = e.clientY;
    if (!active) {
      sx = x;
      sy = y;
      last = performance.now();
      active = true;
      document.body.classList.add('using-dial');
    }
    over(e.target);
    if (!active) return;
    point.style.transform = 'translate3d('+x+'px,'+y+'px,0)';
    if (!frame) frame = requestAnimationFrame(follow);
  }
  window.addEventListener('pointermove', move, {passive:true});
  document.addEventListener('pointerover', e => { if (active) over(e.target); });
  document.addEventListener('pointerdown', e => {
    if (e.pointerType !== 'mouse') hide();
    else if (active) cursor.classList.add('down');
  });
  document.addEventListener('pointerup', () => cursor.classList.remove('down'));
  document.documentElement.addEventListener('pointerleave', hide);
  window.addEventListener('blur', hide);
  window.addEventListener('pagehide', hide);
  window.addEventListener('pointercancel', hide);
  window.addEventListener('keydown', e => { if (e.key === 'Tab' || e.key === 'Escape') hide(); });
  fine.addEventListener('change', hide);
  document.querySelectorAll('.btn').forEach(button => {
    button.addEventListener('pointerenter', e => {
      if (!fine.matches || paused()) return;
      const r = button.getBoundingClientRect();
      button.style.setProperty('--fill-x', e.clientX - r.left + 'px');
      button.style.setProperty('--fill-y', e.clientY - r.top + 'px');
    });
  });

  // One dot field, drawn only while the driver is in view.
  const field = document.querySelector('.pressure');
  const ctx = field?.getContext('2d');
  let drawId = 0, visible = false, previous = 0, phase = 0, impulse = -5000;
  let width = 0, height = 0, bend = 0, target = 0;
  function paint(now) {
    drawId = 0;
    if (!visible || document.hidden || !ctx) return;
    const play = !paused();
    if (play) drawId = requestAnimationFrame(paint);
    if (play && now - previous < 32) return;
    phase += Math.min(60, now - previous) * .00072;
    previous = now;
    bend += (target - bend) * .09;
    ctx.clearRect(0,0,width,height);
    const step = width > 500 ? 8 : 6;
    const count = width > 500 ? 17 : 13;
    ctx.fillStyle = '#184bfa';
    const pulse = play ? Math.max(0, 1 - (now - impulse) / 1500) : 0;
    const t = play ? phase : 0;
    for (let col=0; col<width; col+=step) {
      const u = col/width;
      const envelope = Math.min(1, u*8, (1-u)*7);
      const wave = Math.sin(9*u - t) * .075 + Math.cos(16*u - t*1.3) * .028;
      const spread = .07 + .086 * Math.cos(7*u+t*.62);
      const ripple = pulse * .082 * Math.sin(24*u + 7*t);
      const mid = .53 - .22*(u-.5) + wave + ripple + (play ? bend*.08 : 0);
      ctx.globalAlpha = envelope * (.48 + .16*pulse);
      ctx.beginPath();
      for (let row=0;row<count;row++) {
        const v = 2*row/(count-1)-1;
        const dy = v*spread + .035*Math.sin(u*11+v*2.7-t);
        const radius = (width > 500 ? 1.15 : .93) * (1-.36*Math.abs(v));
        const py = (mid+dy)*height;
        ctx.moveTo(col+radius,py);
        ctx.arc(col,py,radius,0,Math.PI*2);
      }
      ctx.fill();
    }
  }
  function refresh() {
    if (paused()) hide();
    cancelAnimationFrame(drawId);
    drawId = 0;
    if (ctx && visible && !document.hidden) drawId = requestAnimationFrame(paint);
  }
  if (ctx) {
    const resize = () => {
      width = field.clientWidth;
      height = field.clientHeight;
      const scale = Math.min(2,window.devicePixelRatio || 1);
      field.width = Math.round(width * scale);
      field.height = Math.round(height * scale);
      ctx.setTransform(scale,0,0,scale,0,0);
      refresh();
    };
    const driver = document.querySelector('.driver');
    driver.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || paused()) return;
      const r = driver.getBoundingClientRect();
      target = 2 * (e.clientY-r.top) / r.height - 1;
    });
    driver.addEventListener('pointerleave', () => {target = 0;});
    driver.addEventListener('click', () => {impulse = performance.now();});
    if ('IntersectionObserver' in window) {
      new IntersectionObserver(([entry]) => {
        visible = entry.isIntersecting;
        refresh();
      }).observe(field);
    } else visible = true;
    resize();
    window.addEventListener('resize',resize);
  }
  document.querySelector('.motion-toggle')?.addEventListener('click',refresh);
  reduced.addEventListener('change',refresh);
  contrast.addEventListener('change',refresh);
  document.addEventListener('visibilitychange',refresh);
})();
