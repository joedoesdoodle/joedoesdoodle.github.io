// Chargé dans le <head> : applique le thème avant l’affichage et le conserve d’une page à l’autre
(() => {
  const root = document.documentElement;
  const params = new URLSearchParams(location.search);
  const read = key => {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  };
  const write = (key, value) => {
    try { localStorage.setItem(key, value); } catch (e) {}
  };
  const apply = theme => { root.dataset.theme = theme === 'red' ? 'red' : ''; };

  if (params.has('theme')) write('joe-theme', params.get('theme'));
  apply(params.get('theme') ?? read('joe-theme'));

  // Aperçu des animations : ?animations=on ou ?animations=off
  if (params.has('animations')) write('motion', params.get('animations'));
  if ((params.get('animations') ?? read('motion')) === 'on') root.classList.add('force-motion');

  window.saveTheme = theme => {
    apply(theme);
    write('joe-theme', theme);
    const url = new URL(location.href);
    if (url.searchParams.has('theme')) {
      url.searchParams.set('theme', theme);
      history.replaceState(null, '', url);
    }
  };

  // Retour arrière du navigateur, ou changement fait dans un autre onglet
  const refresh = () => { if (read('joe-theme') !== null) apply(read('joe-theme')); };
  addEventListener('pageshow', refresh);
  addEventListener('storage', refresh);

  // En local (file://), certains navigateurs ne partagent pas la mémoire entre fichiers :
  // le choix est alors transmis dans le lien
  if (location.protocol !== 'file:') return;
  document.addEventListener('click', event => {
    const link = event.target.closest('a[href]');
    if (!link || link.getAttribute('href').startsWith('#')) return;
    const url = new URL(link.href);
    if (url.protocol !== 'file:') return;
    url.searchParams.set('theme', root.dataset.theme === 'red' ? 'red' : 'light');
    if (root.classList.contains('force-motion')) url.searchParams.set('animations', 'on');
    link.href = url.href;
  });
})();
