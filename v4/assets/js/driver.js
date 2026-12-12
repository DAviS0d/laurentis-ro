(() => {
  const button = document.querySelector('.driver');
  const label = button.querySelector('.driver-caption span');
  const sign = button.querySelector('.driver-caption b');
  const toggle = document.querySelector('.motion-toggle');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const en = document.documentElement.lang === 'en';
  const unpacked = label.textContent;
  button.disabled = false;
  button.addEventListener('click', () => {
    button.closest('.intro').classList.add('touched');
    const packed = button.classList.toggle('packed');
    label.textContent = packed ? (en ? 'Separate the parts' : 'Separă componentele') : unpacked;
    sign.textContent = packed ? '−' : '+';
  });

  // Shift only the separated components. The outer button stays still.
  const finePointer = matchMedia('(hover:hover) and (pointer:fine)');
  function centerArt() {
    button.style.removeProperty('--px');
    button.style.removeProperty('--py');
  }
  button.addEventListener('pointermove', event => {
    if (!finePointer.matches || reduced.matches || event.pointerType === 'touch' ||
        button.classList.contains('packed') || document.body.classList.contains('motion-paused')) return;
    const rect = button.getBoundingClientRect();
    button.style.setProperty('--px', ((event.clientX - rect.left) / rect.width - .5) * 28 + 'px');
    button.style.setProperty('--py', ((event.clientY - rect.top) / rect.height - .5) * 22 + 'px');
  });
  button.addEventListener('pointerleave', centerArt);
  button.addEventListener('pointercancel', centerArt);
  button.addEventListener('click', centerArt);

  function updateControl() {
    centerArt();
    const paused = document.body.classList.contains('motion-paused');
    toggle.hidden = reduced.matches;
    toggle.title = paused
      ? (en ? 'Resume animations' : 'Pornește animațiile')
      : (en ? 'Pause animations' : 'Oprește animațiile');
    toggle.setAttribute('aria-label', toggle.title);
  }
  toggle.addEventListener('click', () => {
    const paused = document.body.classList.toggle('motion-paused');
    document.querySelector('.intro').classList.add('touched');
    if (!paused) {
      document.querySelectorAll('.reveal.in').forEach(el => el.classList.add('seen'));
      document.body.classList.add('motion-resumed');
    }
    try { localStorage.setItem('ls-motion-v4', paused ? 'off' : 'on'); } catch {}
    updateControl();
  });
  reduced.addEventListener('change', updateControl);
  updateControl();
})();
