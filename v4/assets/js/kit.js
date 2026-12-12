(() => {
  const kit = document.getElementById('interior');
  const scene = kit.querySelector('.kit-scene');
  const products = [...kit.querySelectorAll('[data-product]')];
  const colors = [...kit.querySelectorAll('.kit-colors button')];
  const reset = kit.querySelector('.kit-reset');
  const compare = kit.querySelector('.kit-compare');
  const quote = kit.querySelector('.kit-foot a');
  const en = document.documentElement.lang === 'en';
  const originalLabel = compare.querySelector('span').textContent;
  const intro = scene.getAttribute('aria-label');
  const audio = kit.querySelector('audio');
  const play = kit.querySelector('.kit-play');
  const playLabel = play.getAttribute('aria-label');
  const audioLabel = kit.querySelector('.kit-track span');
  const factoryLabel = audioLabel.textContent;
  const note = kit.querySelector('.kit-note');
  const tip = note.textContent;
  const clock = kit.querySelector('time');
  const wave = kit.querySelector('.kit-wave');
  const glow = scene.querySelector('.led-glow');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const motionOn = () => !reduced.matches && !document.body.classList.contains('motion-paused');
  const ledNames = ['blue','teal','purple','pink','red','amber'];
  const selected = new Set();
  let color = 0;
  let original = false;
  const installed = key => !original && selected.has(key);
  const title = key => products.find(b => b.dataset.product === key).querySelector('strong').textContent;

  // One uninterrupted audio source. Only the two audio products change its EQ.
  let context, highPass, lowPass, clarity, bass, volume, lastProfile;
  let analyser, spectrum, frame, lastSample = 0;
  function tune() {
    const speakers = installed('difuzoare');
    const sub = installed('subwoofer');
    audioLabel.textContent = [
      speakers && (en ? 'Speakers' : 'Difuzoare'),
      sub && 'Subwoofer'
    ].filter(Boolean).join(' + ') || factoryLabel;
    if (!volume) return;
    const profile = Number(speakers) * 2 + Number(sub);
    if (profile === lastProfile) return;
    lastProfile = profile;
    const now = context.currentTime;
    highPass.frequency.setTargetAtTime(sub ? 33 : speakers ? 92 : 165, now, .045);
    lowPass.frequency.setTargetAtTime(speakers ? 17500 : 4350, now, .045);
    clarity.gain.setTargetAtTime(speakers ? 2 : -1.5, now, .045);
    bass.gain.setTargetAtTime(sub ? 4.5 : 0, now, .045);
    volume.gain.setTargetAtTime(sub ? .52 : .66, now, .045);
  }
  function connect() {
    const Audio = window.AudioContext || window.webkitAudioContext;
    context = new Audio();
    function eq(type,hz) {
      const node = context.createBiquadFilter();
      node.type = type;
      node.frequency.value = hz;
      node.Q.value = type === 'peaking' ? .85 : -3;
      return node;
    }
    highPass = eq('highpass',165);
    lowPass = eq('lowpass',4350);
    clarity = eq('peaking',2900);
    bass = eq('lowshelf',105);
    volume = context.createGain();
    volume.gain.value = 0;
    // Read the track before EQ so audio upgrades never change the interior.
    analyser = context.createAnalyser();
    analyser.fftSize = 1024;
    analyser.smoothingTimeConstant = .58;
    analyser.maxDecibels = -18;
    spectrum = new Uint8Array(analyser.frequencyBinCount);
    context.createMediaElementSource(audio).connect(analyser).connect(highPass).connect(lowPass)
      .connect(clarity).connect(bass).connect(volume).connect(context.destination);
    tune();
  }

  function render() {
    const count = selected.size;
    original = original && count > 0;
    products.forEach(b => b.setAttribute('aria-pressed',String(selected.has(b.dataset.product))));
    colors.forEach((b,i) => b.setAttribute('aria-pressed',String(selected.has('lumini') && color === i)));
    reset.disabled = compare.disabled = !count;
    compare.setAttribute('aria-pressed',String(original));
    compare.querySelector('span').textContent = original
      ? (en ? 'Back to my setup' : 'Revino la selecție') : originalLabel;
    const visible = ['navigatie','ceasuri','lumini'].filter(installed);
    for (const key of ['navigatie','ceasuri','lumini']) scene.classList.toggle('has-'+key,installed(key));
    scene.style.setProperty('--led',colors[color].style.getPropertyValue('--shade'));
    scene.setAttribute('aria-label', visible.length ? visible.map(title).join(', ') +
      (installed('lumini') ? ' · '+colors[color].title : '') : intro);
    kit.querySelector('.kit-count').textContent = count + ' ' + (en
      ? count === 1 ? 'product' : 'products' : count === 1 ? 'produs' : 'produse');
    const params = new URLSearchParams();
    for (const key of ['navigatie','ceasuri','lumini']) {
      if (selected.has(key)) params.append('serviciu', key);
    }
    const audioKit = ['difuzoare','subwoofer'].filter(key => selected.has(key));
    if (audioKit.length) params.append('serviciu','audio');
    audioKit.forEach(key => params.append('kit',key));
    if (selected.has('lumini')) params.set('culoare',ledNames[color]);
    if (!installed('lumini')) glow.style.removeProperty('opacity');
    quote.href = 'contact.html' + (count ? '?'+params : '') + '#oferta';
    tune();
  }
  products.forEach(b => b.addEventListener('click',() => {
    original = false;
    const key = b.dataset.product;
    if (selected.has(key)) selected.delete(key);
    else selected.add(key);
    render();
  }));
  colors.forEach((b,i) => b.addEventListener('click',() => {
    original = false;
    color = i;
    selected.add('lumini');
    render();
  }));
  compare.addEventListener('click',() => {
    original = !original;
    render();
  });
  reset.addEventListener('click',() => {
    selected.clear();
    color = 0;
    render();
  });

  // Amplitudes of the recorded 20-second instrumental, in playback order.
  const bars = [62,32,19,41,37,52,37,32,57,39,25,12,55,29,55,20,54,62,33,20,37,37,51,36,32,55,42,27,14,56,32,52,24,54,63,32,19,41,37,52,37,32,57,39,25,12,55,29,55,20,54,62,32,20,37,37,51,36,32,55,42,26,15,56,32,52,24,54].map(value => {
    const bar = document.createElement('i');
    bar.style.height = value/63*100+'%';
    wave.append(bar);
    return bar;
  });
  function progress() {
    clock.textContent = '0:'+String(Math.floor(audio.currentTime)).padStart(2,'0');
    bars.forEach((bar,i) => bar.classList.toggle('lit',i < audio.currentTime/20*bars.length));
  }
  // The permanent LED line stays lit. Only the soft glow follows bass energy.
  function animateMusic(now) {
    frame = requestAnimationFrame(animateMusic);
    if (now - lastSample < 33) return;
    lastSample = now;
    analyser.getByteFrequencyData(spectrum);
    if (installed('lumini')) {
      const bassEnd = Math.max(2, Math.round(150 * analyser.fftSize / context.sampleRate));
      let peak = 0;
      for (let i = 1; i <= bassEnd; i++) peak = Math.max(peak, spectrum[i]);
      glow.style.opacity = .24 + .76 * (peak / 255) ** 4;
    }
    bars.forEach((bar,i) => {
      const bin = Math.min(spectrum.length - 1, Math.round(2 ** (i * 8 / bars.length)));
      const level = spectrum[bin] / 255;
      bar.style.transform = 'scaleY(' + (.48 + .68 * level * level) + ')';
    });
  }
  function syncMotion() {
    cancelAnimationFrame(frame);
    if (!audio.paused && analyser && motionOn()) {
      frame = requestAnimationFrame(animateMusic);
    } else {
      glow.style.removeProperty('opacity');
      bars.forEach(bar => bar.style.removeProperty('transform'));
    }
  }
  reduced.addEventListener('change', syncMotion);
  document.querySelector('.motion-toggle').addEventListener('click', syncMotion);

  function state() {
    syncMotion();
    const active = !audio.paused;
    play.classList.toggle('playing',active);
    play.title = active ? (en ? 'Pause music' : 'Pauză') : playLabel;
    play.setAttribute('aria-label',play.title);
    progress();
  }
  play.addEventListener('click',async () => {
    if (!audio.paused) return audio.pause();
    note.textContent = tip;
    try {
      if (!context) connect();
      await Promise.all([context.resume(),audio.play()]);
    } catch (error) {
      if (error.name === 'AbortError') return;
      audio.pause();
      state();
      note.textContent = en ? 'Cannot play this demo in this browser.' : 'Demo-ul audio nu poate fi redat în acest browser.';
    }
  });
  audio.addEventListener('timeupdate',progress);
  ['play','pause','ended'].forEach(event => audio.addEventListener(event,state));
  document.addEventListener('visibilitychange',() => {
    if (document.hidden) audio.pause();
  });
  window.addEventListener('pagehide',() => audio.pause());
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) audio.pause();
    }).observe(kit);
  }
  kit.hidden = false;
  render();
})();
