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

  /* ---- Meniu mobil ---- */
  const menuBtn = document.querySelector('.menu-btn');
  if (menuBtn) {
    menuBtn.addEventListener('click', () => {
      const open = document.body.classList.toggle('nav-open');
      menuBtn.setAttribute('aria-expanded', String(open));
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
      entries.forEach(e => {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    reveals.forEach(el => io.observe(el));
  } else {
    reveals.forEach(el => el.classList.add('in'));
  }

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
    const show = i => {
      idx = (i + list.length) % list.length;
      const a = list[idx];
      img.src = a.getAttribute('href');
      img.alt = a.querySelector('img')?.alt || '';
      cap.textContent = a.dataset.caption || img.alt;
    };
    const close = () => {
      lb.classList.remove('open'); lb.setAttribute('aria-hidden', 'true'); img.removeAttribute('src');
      if (lastFocus) lastFocus.focus();
    };
    document.addEventListener('click', e => {
      const a = e.target.closest('a[data-photo]');
      if (!a) return;
      e.preventDefault();
      lastFocus = a; list = photoLinks(); show(list.indexOf(a));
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

  /* ---- Filtre lucrări ---- */
  const filters = document.querySelectorAll('.filter');
  if (filters.length) {
    const works = document.querySelectorAll('[data-cat]');
    const apply = cat => {
      filters.forEach(f => f.setAttribute('aria-pressed', String(f.dataset.filter === cat)));
      works.forEach(w => {
        w.hidden = !(cat === 'toate' || w.dataset.cat.split(' ').includes(cat));
      });
    };
    filters.forEach(f => f.addEventListener('click', () => {
      apply(f.dataset.filter);
      history.replaceState(null, '', f.dataset.filter === 'toate' ? location.pathname : '#' + f.dataset.filter);
    }));
    const fromHash = location.hash.slice(1);
    if (fromHash && [...filters].some(f => f.dataset.filter === fromHash)) apply(fromHash);
  }

  /* ---- Formular cerere ofertă → WhatsApp sau email ---- */
  const form = document.getElementById('quote-form');
  if (form) {
    // Preselectează serviciul din link (contact.html?serviciu=lumini)
    const pre = new URLSearchParams(location.search).get('serviciu');
    if (pre) {
      const box = form.querySelector(`input[name="servicii"][value="${CSS.escape(pre)}"]`);
      if (box) box.checked = true;
    }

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
