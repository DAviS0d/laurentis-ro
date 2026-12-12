(() => {
  const section = document.querySelector('.listen');
  const field = section.querySelector('.listen-field');
  const presets = [...section.querySelectorAll('.listen-presets button')];
  const axes = [...section.querySelectorAll('.listen-axis input')];
  const sources = [...field.querySelectorAll('.source')];
  const audio = section.querySelector('audio');
  const play = section.querySelector('.listen-play');
  const note = section.querySelector('.listen-info');
  const normalNote = note.textContent;
  const time = section.querySelector('.listen-meta span');
  const wave = section.querySelector('.listen-wave');
  const en = document.documentElement.lang === 'en';
  const playLabel = play.getAttribute('aria-label');
  const Context = window.AudioContext || window.webkitAudioContext;
  let ctx, pan, filter, echo, gain;

  // The stereo example uses balance and a darker, reflected sound at the rear.
  function connect() {
    ctx = new Context();
    pan = ctx.createStereoPanner();
    filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.Q.value = -3;
    echo = ctx.createGain();
    gain = ctx.createGain();
    gain.gain.value = .62;
    const delay = ctx.createDelay(.1);
    delay.delayTime.value = .034;
    const source = ctx.createMediaElementSource(audio);
    source.connect(filter).connect(pan).connect(gain).connect(ctx.destination);
    filter.connect(delay).connect(echo).connect(pan);
    update();
  }

  function update() {
    const [x,y] = axes.map(a => Number(a.value));
    field.style.setProperty('--x', (x+100)/2+'%');
    field.style.setProperty('--y', (y+100)/2+'%');
    axes.forEach(input => {
      const amount = Number(input.value);
      const side = input.parentElement.querySelectorAll('span')[amount > 0 ? 1 : 0];
      const text = amount ? Math.abs(amount)+'% '+side.textContent : presets[0].textContent;
      input.previousElementSibling.textContent = text;
      input.setAttribute('aria-valuetext',text);
      input.style.setProperty('--start', 50+Math.min(0,amount/2)+'%');
      input.style.setProperty('--end', 50+Math.max(0,amount/2)+'%');
    });
    presets.forEach(button => button.setAttribute('aria-pressed',
      String(x === +button.dataset.x && y === +button.dataset.y)));
    sources.forEach((source, i) => {
      const leftRight = (100 + (i % 2 ? x : -x)) / 200;
      const frontBack = (100 + (i < 2 ? -y : y)) / 200;
      source.style.setProperty('--signal', .16+.84*Math.sqrt(leftRight*frontBack));
    });
    if (gain && ctx) {
      const rear = (y+100)/200;
      pan.pan.setTargetAtTime(x/100, ctx.currentTime, .02);
      filter.frequency.setTargetAtTime(17500 * Math.pow(.064, rear*rear), ctx.currentTime, .035);
      echo.gain.setTargetAtTime(.32*rear*rear, ctx.currentTime, .035);
      gain.gain.setTargetAtTime(.68-.19*rear, ctx.currentTime, .035);
    }
  }

  presets.forEach(button => button.addEventListener('click', () => {
    axes[0].value = button.dataset.x;
    axes[1].value = button.dataset.y;
    update();
  }));
  axes.forEach(input => input.addEventListener('input',update));
  function drag(event) {
    const box = field.getBoundingClientRect();
    axes[0].value = Math.round(200*(event.clientX-box.left)/box.width-100);
    axes[1].value = Math.round(200*(event.clientY-box.top)/box.height-100);
    update();
  }
  field.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.button !== 0) return;
    field.setPointerCapture(event.pointerId);
    drag(event);
  });
  field.addEventListener('pointermove', event => {
    if (field.hasPointerCapture(event.pointerId)) drag(event);
  });

  // RMS amplitudes from the 20-second loop.
  const bars = [62,32,19,41,37,52,37,32,57,39,25,12,55,29,55,20,54,62,33,20,37,37,51,36,32,55,42,27,14,56,32,52,24,54,63,32,19,41,37,52,37,32,57,39,25,12,55,29,55,20,54,62,32,20,37,37,51,36,32,55,42,26,15,56,32,52,24,54].map(value => {
    const bar = document.createElement('i');
    bar.style.height = value/63*100+'%';
    wave.append(bar);
    return bar;
  });
  function progress() {
    const position = audio.ended ? 0 : audio.currentTime;
    time.textContent = '0:'+String(Math.floor(position)).padStart(2,'0')+' / 0:20';
    bars.forEach((bar,i) => bar.classList.toggle('lit',i < position/20*bars.length));
  }
  function state() {
    const active = !audio.paused && !audio.ended;
    section.classList.toggle('is-playing',active);
    play.classList.toggle('playing',active);
    play.title = active ? (en ? 'Pause music' : 'Pauză') : playLabel;
    play.setAttribute('aria-label',play.title);
    progress();
  }
  play.addEventListener('click',async () => {
    if (!audio.paused) return audio.pause();
    note.textContent = normalNote;
    try {
      if (!ctx) connect();
      await Promise.all([ctx.resume(),audio.play()]);
    } catch {
      audio.pause();
      state();
      note.textContent = en ? 'Cannot play audio. Try again in another browser.' : 'Sunetul nu a pornit. Încearcă din alt browser.';
    }
  });
  audio.addEventListener('timeupdate',progress);
  ['play','pause','ended'].forEach(event => audio.addEventListener(event,state));
  document.addEventListener('visibilitychange',() => {
    if (document.hidden) audio.pause();
  });
  window.addEventListener('pagehide',() => audio.pause());
  if (!Context || !Context.prototype.createStereoPanner) return;
  section.hidden = false;
  update();
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) audio.pause();
    }).observe(section);
  }
})();
