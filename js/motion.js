// Animations du site. Réglages faciles à modifier ci-dessous.
(() => {
  const GRAVITY = 0.075; // défilement : plus petit = plus « lunaire » (0.05 à 0.15)
  // Aperçu malgré le réglage système : ouvrir index.html?animations=on (off pour annuler)
  const calm =
    !document.documentElement.classList.contains('force-motion') &&
    matchMedia('(prefers-reduced-motion: reduce)').matches;
  const mouse = matchMedia('(hover: hover) and (pointer: fine)').matches;
  const make = (tag, className, html = '') => {
    const el = document.createElement(tag);
    el.className = className;
    el.innerHTML = html;
    return el;
  };

  // 1. Défilement amorti (souris et pavé tactile ; le tactile des téléphones reste natif)
  const lenis = !calm && mouse && window.Lenis ? new Lenis({ autoRaf: true, lerp: GRAVITY }) : null;
  document.querySelectorAll('textarea').forEach(el => el.setAttribute('data-lenis-prevent', ''));

  // 2. Mode clair / sombre
  const root = document.documentElement;
  const theme = make('button', 'theme-toggle', '<span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 1.5v2M12 20.5v2M1.5 12h2M20.5 12h2M4.6 4.6 6 6M18 18l1.4 1.4M4.6 19.4 6 18M18 6l1.4-1.4" stroke="#111" stroke-width="2.2" stroke-linecap="round"/><circle cx="12" cy="12" r="6.5" fill="#fff" stroke="#111" stroke-width="1.6"/><path d="M12 5.5a6.5 6.5 0 0 1 0 13z" fill="#111"/></svg></span>');
  theme.type = 'button';
  const label = () => {
    theme.title = root.dataset.theme === 'red' ? 'Switch to light mode' : 'Switch to red mode';
    theme.setAttribute('aria-label', theme.title);
  };
  theme.addEventListener('click', () => {
    window.saveTheme(root.dataset.theme === 'red' ? 'light' : 'red');
    label();
  });
  label();
  document.querySelector('.social-links').append(theme);

  // 3. Bouton « Back to top »
  const top = make('button', 'to-top', '<i aria-hidden="true"></i>Back to top');
  top.type = 'button';
  top.addEventListener('click', () =>
    lenis ? lenis.scrollTo(0, { duration: 1.4 }) : window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' })
  );
  document.querySelector('.site-footer')?.append(top);

  // Découpe un texte en mots sans perdre le gras ni les liens
  const split = (el, wrap) => {
    let index = 0;
    const walk = node =>
      [...node.childNodes].forEach(child => {
        if (child.nodeType === 1) return walk(child);
        if (child.nodeType !== 3) return;
        const parts = child.textContent.split(/([ \n\t]+)/);
        child.replaceWith(...parts.map(part => (part.trim() ? wrap(part, index++) : part)));
      });
    walk(el);
  };

  // 4. Titres et blocs qui montent à l’apparition
  if (!calm && 'IntersectionObserver' in window) {
    const titles = document.querySelectorAll('.intro h1, .work h2, .detail-main h1, .empty-page h1, .request-main h1');
    titles.forEach(title => {
      title.classList.add('rv-words');
      split(title, (word, i) => {
        const outer = make('span', 'w', '<span></span>');
        outer.firstChild.textContent = word;
        outer.style.setProperty('--i', i);
        return outer;
      });
    });
    const blocks = document.querySelectorAll(
      '.about-copy p, .intro p, .hero-media, .caption, .work-card, .story-card, .portrait-wrap, .contact-kicker, .contact-email, .call-label, .phone-link, .contact-note, .request-intro, .contact-form, .media-placeholder, .flip-viewer'
    );
    blocks.forEach(block => {
      block.classList.add('rv');
      block.style.setProperty('--i', [...block.parentNode.children].indexOf(block) % 4);
    });
    const observer = new IntersectionObserver(
      entries =>
        entries.forEach(entry => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add('in');
          observer.unobserve(entry.target);
        }),
      { threshold: 0.05 }
    );
    [...titles, ...blocks].forEach(el => observer.observe(el));
  }

  // 5. Texte qui s’éclaire au fil du défilement + barre de progression
  const texts = calm
    ? []
    : [...document.querySelectorAll('.storyboard-copy, .about-copy')].map(el => {
        el.querySelectorAll('p').forEach(p =>
          split(p, word => {
            const span = make('span', 'dim');
            span.textContent = word;
            return span;
          })
        );
        return { el, words: el.querySelectorAll('.dim') };
      });
  const bar = make('div', 'progress', '<i></i>');
  bar.setAttribute('aria-hidden', 'true');
  document.body.append(bar);

  let waiting = false;
  const update = () => {
    waiting = false;
    const max = root.scrollHeight - innerHeight;
    bar.hidden = max < 40;
    bar.firstChild.style.transform = `scaleY(${max > 0 ? Math.min(scrollY / max, 1) : 0})`;
    texts.forEach(({ el, words }) => {
      const box = el.getBoundingClientRect();
      const ratio = scrollY >= max - 4 ? 1 : (innerHeight * 0.95 - box.top) / (box.height + innerHeight * 0.15);
      const lit = Math.round(words.length * Math.max(0, Math.min(ratio, 1)));
      words.forEach((word, i) => word.classList.toggle('on', i < lit));
    });
  };
  const request = () => {
    if (!waiting) requestAnimationFrame(update);
    waiting = true;
  };
  addEventListener('scroll', request, { passive: true });
  addEventListener('resize', request);
  addEventListener('load', request);
  update();

  // 6. Lettres qui roulent au survol des liens
  if (!calm && mouse) {
    document.querySelectorAll('.site-header nav a, .site-footer a, .back-link').forEach(link => {
      const text = link.textContent.trim();
      const roll = make('span', 'roll');
      roll.setAttribute('aria-hidden', 'true');
      [...text].forEach((char, i) => {
        const letter = make('span', '');
        letter.textContent = char === ' ' ? '\u00a0' : char;
        letter.style.setProperty('--i', i);
        roll.append(letter);
      });
      link.setAttribute('aria-label', text);
      link.replaceChildren(roll);
    });
  }
})();
