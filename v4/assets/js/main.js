(() => {
  const PHONE_WA = '40745322712';
  const EMAIL = 'office@laurentis.ro';
  const EN = (document.documentElement.lang || '').toLowerCase().startsWith('en');
  const T = EN ? {
    close: 'Close', prev: 'Previous photo', next: 'Next photo',
    quoteHello: 'Hello! I would like a quote from Laurentis Sound.',
    name: 'Name', phone: 'Phone', car: 'Car', interest: 'Interested in', details: 'Details',
    quoteSubject: 'Quote request',
    testerHello: 'Hi! I would like to sign up as a tester for CarPlay / Android Auto Unlock.',
    vin: 'VIN', city: 'City', system: 'System', phoneUsed: 'Phone used', install: 'Installation',
    agree: 'I agree to test and give feedback.'
  } : {
    close: 'Închide', prev: 'Poza anterioară', next: 'Poza următoare',
    quoteHello: 'Bună ziua! Aș dori o ofertă de la Laurentis Sound.',
    name: 'Nume', phone: 'Telefon', car: 'Mașina', interest: 'Mă interesează', details: 'Detalii',
    quoteSubject: 'Cerere ofertă',
    testerHello: 'Salut! Vreau să mă înscriu ca tester pentru CarPlay / Android Auto Unlock.',
    vin: 'VIN', city: 'Oraș', system: 'Sistem', phoneUsed: 'Telefon folosit', install: 'Instalare',
    agree: 'Sunt de acord să testez și să dau feedback.'
  };

  const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)');
  try {
    document.body.classList.toggle('motion-paused', localStorage.getItem('ls-motion-v4') === 'off');
  } catch {}
  const motionEnabled = () => !reducedMotion.matches && !document.body.classList.contains('motion-paused');

  /* ---- Meniu mobil ---- */
  const menuBtn = document.querySelector('.menu-btn');
  if (menuBtn) {
    menuBtn.addEventListener('click', () => {
      const open = document.body.classList.toggle('nav-open');
      menuBtn.setAttribute('aria-expanded', String(open));
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && document.body.classList.contains('nav-open')) {
        menuBtn.click();
        menuBtn.focus();
      }
    });
    document.querySelectorAll('.nav a').forEach(a =>
      a.addEventListener('click', () => {
        document.body.classList.remove('nav-open');
        menuBtn.setAttribute('aria-expanded', 'false');
      })
    );
  }

  /* ---- Anul în footer ---- */
  document.querySelectorAll('[data-year]').forEach(el => (el.textContent = new Date().getFullYear()));

  /* ---- Apariție la scroll ---- */
  const reveals = document.querySelectorAll('.reveal');
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver(entries => {
      const counts = new Map();
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue;
        const parent = target.parentElement;
        const index = counts.get(parent) || 0;
        target.style.setProperty('--delay', Math.min(4, index) * 65 + 'ms');
        counts.set(parent, index + 1);
        target.classList.replace('awaiting', 'in');
        io.unobserve(target);
      }
    }, { rootMargin: '0px 0px -3% 0px' });
    reveals.forEach(el => {
      el.classList.add('awaiting');
      io.observe(el);
    });
  } else {
    reveals.forEach(el => el.classList.add('in'));
  }

  /* ---- Reflexie pe carduri, numai pentru pointer precis ---- */
  const fine = matchMedia('(hover: hover) and (pointer: fine)');
  document.querySelectorAll('#projects .photo').forEach(card => {
    card.addEventListener('pointermove', e => {
      if (!fine.matches || !motionEnabled()) return;
      const rect = card.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;
      const y = (e.clientY - rect.top) / rect.height;
      card.style.setProperty('--spot-x', (100 * x).toFixed(1) + '%');
      card.style.setProperty('--spot-y', (100 * y).toFixed(1) + '%');
    });
  });

  /* ---- Video YouTube în fereastră (se încarcă doar la click, fără cookie-uri) ---- */
  const modal = document.getElementById('video-modal');
  if (modal) {
    const frameHost = modal.querySelector('.modal__frame');
    let lastFocus = null;
    const close = () => {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      frameHost.innerHTML = '';
      if (lastFocus) lastFocus.focus();
    };
    document.addEventListener('click', e => {
      const trigger = e.target.closest('[data-video]');
      if (!trigger) return;
      e.preventDefault();
      lastFocus = trigger;
      const id = trigger.getAttribute('data-video');
      const title = trigger.getAttribute('data-title') || 'Video Laurentis Sound';
      frameHost.innerHTML =
        `<iframe src="https://www.youtube-nocookie.com/embed/${encodeURIComponent(id)}?autoplay=1&rel=0" title="${title.replace(/"/g, '&quot;')}" allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowfullscreen></iframe>`;
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      modal.querySelector('.modal__close').focus();
    });
    modal.addEventListener('click', e => {
      if (e.target === modal || e.target.closest('.modal__close')) close();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && modal.classList.contains('open')) close();
    });
  }

  /* ---- Galerie foto (lightbox cu săgeți / swipe) ---- */
  const photoLinks = () => [...document.querySelectorAll('a[data-photo]')].filter(a => !a.closest('[hidden]'));
  if (document.querySelector('a[data-photo]')) {
    const lb = document.createElement('div');
    lb.className = 'lightbox';
    lb.setAttribute('role', 'dialog');
    lb.setAttribute('aria-modal', 'true');
    lb.setAttribute('aria-hidden', 'true');
    lb.innerHTML = `
      <button class="lightbox__btn lightbox__close" aria-label="${T.close}"><svg><use href="#i-close"/></svg></button>
      <button class="lightbox__btn lightbox__prev" aria-label="${T.prev}"><svg><use href="#i-arrow"/></svg></button>
      <figure><img alt=""><figcaption></figcaption></figure>
      <button class="lightbox__btn lightbox__next" aria-label="${T.next}"><svg><use href="#i-arrow"/></svg></button>`;
    document.body.appendChild(lb);
    const img = lb.querySelector('img'), cap = lb.querySelector('figcaption');
    let list = [], idx = 0, lastFocus = null;
    const figure = lb.querySelector('figure');
    let slide;
    const show = i => {
      const initial = !lb.classList.contains('open');
      const offset = initial ? 0 : (i > idx ? 42 : -42);
      idx = (i + list.length) % list.length;
      const a = list[idx];
      img.src = a.getAttribute('href');
      img.alt = a.querySelector('img')?.alt || '';
      cap.textContent = a.dataset.caption || img.alt;
      slide?.cancel();
      if (motionEnabled() && figure.animate) {
        slide = figure.animate([
          { opacity: .15, transform: 'translateX(' + offset + 'px) scale(' + (initial ? .91 : .98) + ')' },
          { opacity: 1, transform: 'none' }
        ], { duration: initial ? 410 : 320, easing: 'cubic-bezier(.16,1,.3,1)' });
      }
    };
    const close = () => {
      lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); img.removeAttribute('src');
      if (lastFocus) lastFocus.focus();
    };
    document.addEventListener('click', e => {
      const a = e.target.closest('a[data-photo]');
      if (!a) return;
      e.preventDefault();
      lastFocus = a;
      const group = a.closest('.photos');
      list = group ? photoLinks().filter(link => group.contains(link)) : [a];
      show(list.indexOf(a));
      lb.classList.add('open'); lb.setAttribute('aria-hidden', 'false');
      lb.querySelector('.lightbox__close').focus();
    });
    lb.querySelector('.lightbox__prev').addEventListener('click', () => show(idx - 1));
    lb.querySelector('.lightbox__next').addEventListener('click', () => show(idx + 1));
    lb.addEventListener('click', e => { if (e.target === lb || e.target.closest('.lightbox__close')) close(); });
    document.addEventListener('keydown', e => {
      if (!lb.classList.contains('open')) return;
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowRight') show(idx + 1);
      if (e.key === 'ArrowLeft') show(idx - 1);
    });
    let x0 = null;
    lb.addEventListener('touchstart', e => (x0 = e.touches[0].clientX), { passive: true });
    lb.addEventListener('touchend', e => {
      if (x0 === null) return;
      const dx = e.changedTouches[0].clientX - x0;
      if (Math.abs(dx) > 50) show(idx + (dx < 0 ? 1 : -1));
      x0 = null;
    });
  }

  /* ---- Lucrări recente: derulare nativă, inclusiv pe ecrane tactile ---- */
  const projects = document.getElementById('projects');
  if (projects) {
    const controls = document.querySelector('.project-controls');
    const [prev, next] = controls.querySelectorAll('button');
    const rail = document.createElement('span');
    rail.className = 'photo-rail';
    rail.setAttribute('aria-hidden','true');
    controls.append(rail);
    const refresh = () => {
      rail.style.setProperty('--start', 100 * projects.scrollLeft / projects.scrollWidth + '%');
      rail.style.setProperty('--extent', 100 * projects.clientWidth / projects.scrollWidth + '%');
      prev.disabled = projects.scrollLeft < 2;
      next.disabled = projects.scrollLeft + projects.clientWidth >= projects.scrollWidth - 2;
    };
    const move = direction => {
      const [first, second] = projects.children;
      const step = second.offsetLeft - first.offsetLeft;
      projects.scrollBy({
        left: direction * step,
        behavior: motionEnabled() ? 'smooth' : 'instant'
      });
    };
    controls.hidden = false;
    prev.addEventListener('click', () => move(-1));
    next.addEventListener('click', () => move(1));
    projects.addEventListener('scroll', refresh, { passive: true });
    window.addEventListener('resize', refresh);
    refresh();
  }

  /* ---- Filtre lucrări ---- */
  const make = document.getElementById('make');
  if (make) {
    const filters = [...document.querySelectorAll('.filter')];
    const works = [...document.querySelectorAll('[data-cat]')];
    const groups = document.querySelectorAll('.photos, .works');
    const empty = document.querySelector('.empty-work');
    const makes = [...new Set(works.map(w => w.dataset.make))].sort();
    for (const name of makes) make.add(new Option(name, name));
    make.hidden = false;

    const url = new URL(location.href);
    const initial = url.hash.slice(1);
    let category = filters.some(f => f.dataset.filter === initial) ? initial : 'toate';
    if (makes.includes(url.searchParams.get('make'))) make.value = url.searchParams.get('make');
    const apply = () => {
      filters.forEach(f => f.setAttribute('aria-pressed', String(f.dataset.filter === category)));
      works.forEach(w => {
        const match = category === 'toate' || w.dataset.cat.split(' ').includes(category);
        w.hidden = !match || (make.value !== '' && w.dataset.make !== make.value);
      });
      groups.forEach(group => {
        const hidden = !group.querySelector('[data-cat]:not([hidden])');
        group.hidden = hidden;
        group.previousElementSibling.hidden = hidden;
      });
      empty.hidden = works.some(w => !w.hidden);
    };
    const update = () => {
      apply();
      // Relancează intrarea doar pentru rezultatele deja vizibile.
      if (motionEnabled()) {
        works.filter(w => !w.hidden && w.classList.contains('in')).slice(0, 10).forEach((w, i) => {
          w.animate?.([{ opacity: .4, scale: '.95' }, { opacity: 1, scale: '1' }],
            { duration: 280, delay: Math.min(i, 5) * 35, fill: 'backwards', easing: 'ease-out' });
        });
      }
      if (make.value) url.searchParams.set('make', make.value);
      else url.searchParams.delete('make');
      url.hash = category === 'toate' ? '' : category;
      history.replaceState(null, '', url);
    };
    filters.forEach(f => f.addEventListener('click', () => {
      category = f.dataset.filter;
      update();
    }));
    make.addEventListener('change', update);
    apply();
  }

  /* ---- Formular cerere ofertă → WhatsApp sau email ---- */
  const form = document.getElementById('quote-form');
  if (form) {
    // Accept both a single service link and the configurator's combined selection.
    const options = new URLSearchParams(location.search);
    const services = new Set(options.getAll('serviciu'));
    form.querySelectorAll('input[name="servicii"]').forEach(input => {
      if (services.has(input.value)) input.checked = true;
    });
    const details = [];
    const kit = options.getAll('kit');
    if (services.has('audio')) {
      if (kit.includes('difuzoare')) details.push(EN ? 'Upgraded speakers' : 'Difuzoare dedicate');
      if (kit.includes('subwoofer')) details.push('Subwoofer');
    }
    const ledIndex = ['blue','teal','purple','pink','red','amber'].indexOf(options.get('culoare'));
    if (services.has('lumini') && ledIndex >= 0) {
      const shades = EN ? ['blue','teal','purple','pink','red','amber']
        : ['albastru','turcoaz','violet','roz','roșu','chihlimbar'];
      details.push((EN ? 'LED lighting – ' : 'Lumini LED – ') + shades[ledIndex]);
    }
    const message = form.elements.namedItem('mesaj');
    if (details.length && !message.value) message.value = details.join(' · ');

    const buildMessage = () => {
      const d = new FormData(form);
      const servicii = d.getAll('servicii').map(v =>
        form.querySelector(`input[name="servicii"][value="${CSS.escape(v)}"]`).dataset.label
      );
      const lines = [
        T.quoteHello,
        '',
        `${T.name}: ${d.get('nume') || '-'}`,
        `${T.phone}: ${d.get('telefon') || '-'}`,
        `${T.car}: ${d.get('masina') || '-'}${d.get('an') ? ' (' + d.get('an') + ')' : ''}`,
        `${T.interest}: ${servicii.length ? servicii.join(', ') : '-'}`,
      ];
      if (d.get('mesaj')) lines.push('', `${T.details}: ${d.get('mesaj')}`);
      return lines.join('\n');
    };

    form.addEventListener('submit', e => {
      e.preventDefault();
      if (!form.reportValidity()) return;
      const via = e.submitter && e.submitter.value === 'email' ? 'email' : 'whatsapp';
      const msg = buildMessage();
      if (via === 'email') {
        const d = new FormData(form);
        const subject = `${T.quoteSubject} – ${d.get('masina') || 'Laurentis Sound'}`;
        location.href = `mailto:${EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(msg)}`;
      } else {
        window.open(`https://wa.me/${PHONE_WA}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener');
      }
    });
  }

  /* ---- Înscriere tester CarPlay / Android Auto Unlock → WhatsApp (numărul de pe pagina BMW) ---- */
  const tester = document.getElementById('tester-form');
  if (tester) {
    const TESTER_WA = '40750703608';
    tester.addEventListener('submit', e => {
      e.preventDefault();
      if (!tester.reportValidity()) return;
      const d = new FormData(tester);
      const v = k => (d.get(k) || '').toString().trim();
      const lines = [
        T.testerHello,
        '',
        `${T.name}: ${v('nume') || '-'}`,
        `${T.phone}: ${v('telefon') || '-'}`,
        `${T.car}: ${v('masina') || '-'}${v('an') ? ' (' + v('an') + ')' : ''}`,
        `${T.vin}: ${v('vin').toUpperCase() || '-'}`,
        `${T.city}: ${v('oras') || '-'}`,
        `${T.system}: ${v('sistem') || '-'}`,
        `${T.phoneUsed}: ${v('telefon_tip') || '-'}`,
        `${T.install}: ${v('instalare') || '-'}`,
      ];
      if (v('mesaj')) lines.push('', `${T.details}: ${v('mesaj')}`);
      lines.push('', T.agree);
      window.open(`https://wa.me/${TESTER_WA}?text=${encodeURIComponent(lines.join('\n'))}`, '_blank', 'noopener');
    });
  }
})();
