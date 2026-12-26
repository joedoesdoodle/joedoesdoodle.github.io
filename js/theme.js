// Chargé dans le <head>. Crème = thème de base ; rouge = choisi avec le bouton.
// Chaque choix est daté : le plus récent gagne, même après un retour en arrière.
(() => {
  const root = document.documentElement;
  const local = location.protocol === 'file:';
  const params = new URLSearchParams(location.search);
  const KEY = 'joe-mode';
  const parse = value => {
    const [mode, time] = (value || '').split('-');
    return { mode: mode === 'red' ? 'red' : 'cream', time: Number(time) || 0 };
  };
  const stored = () => {
    try { return localStorage.getItem(KEY); } catch (e) { return null; }
  };
  const store = () => {
    try { localStorage.setItem(KEY, current.mode + '-' + current.time); } catch (e) {}
  };

  let current = parse(stored());
  if (local) {
    const fromLink = parse(params.get('mode'));
    if (fromLink.time > current.time) current = fromLink;
  }

  // En local, le choix est aussi écrit dans l’adresse et dans les liens internes,
  // car certains navigateurs ne partagent pas la mémoire entre les fichiers
  const carry = address => {
    const url = new URL(address, location.href);
    url.searchParams.set('mode', current.mode + '-' + current.time);
    if (root.classList.contains('force-motion')) url.searchParams.set('animations', 'on');
    return url.href;
  };
  const apply = () => {
    root.dataset.theme = current.mode === 'red' ? 'red' : '';
    store();
    if (!local) return;
    document.querySelectorAll('a[href]').forEach(link => {
      if (link.protocol === 'file:' && !link.getAttribute('href').startsWith('#')) link.href = carry(link.href);
    });
    try { history.replaceState(history.state, '', carry(location.href)); } catch (e) {}
  };

  // Aperçu des animations : ?animations=on ou ?animations=off
  try {
    if (params.has('animations')) localStorage.setItem('motion', params.get('animations'));
    if ((params.get('animations') || localStorage.getItem('motion')) === 'on') root.classList.add('force-motion');
  } catch (e) {
    if (params.get('animations') === 'on') root.classList.add('force-motion');
  }

  window.saveTheme = mode => {
    current = { mode: mode === 'red' ? 'red' : 'cream', time: Date.now() };
    apply();
  };
  // Retour arrière ou changement dans un autre onglet
  const refresh = () => {
    const saved = parse(stored());
    if (saved.time > current.time) current = saved;
    apply();
  };
  apply();
  document.addEventListener('DOMContentLoaded', apply);
  addEventListener('pageshow', refresh);
  addEventListener('storage', refresh);
})();
