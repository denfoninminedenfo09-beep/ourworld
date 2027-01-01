/* OUR WORLD DS 2.0 — Theme Provider, этап 2.
   Старые настройки темы, шрифта и акцента не читает и не меняет. */
(() => {
  const V = '2', KEY = 'ow-ds2-theme';
  const THEMES = [['milk', 'Молочная'], ['stone', 'Серый камень'], ['wood', 'Тёплое дерево']];
  const root = document.documentElement;
  let links = [], observer = null, oldColor = null;

  const saved = () => {
    try { const t = localStorage.getItem(KEY); if (THEMES.some(x => x[0] === t)) return t; } catch (e) {}
    return 'milk';
  };
  const meta = () => document.querySelector('meta[name=theme-color]');

  function systemBar() {
    const m = meta(), color = getComputedStyle(root).getPropertyValue('--ds-bg').trim();
    if (!m || !color || m.content === color) return;
    oldColor = m.content;
    m.content = color;
  }
  function picker() {
    const head = document.querySelector('.lab-h');
    if (!head || head.querySelector('.ds-themes')) return;
    const box = document.createElement('div');
    box.className = 'ds-themes';
    THEMES.forEach(([id, name]) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = name;
      b.setAttribute('aria-pressed', String(id === saved()));
      b.onclick = () => {
        try { localStorage.setItem(KEY, id); } catch (e) {}
        root.dataset.dsTheme = id;
        box.querySelectorAll('button').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        systemBar();
      };
      box.appendChild(b);
    });
    head.appendChild(box);
  }
  function refresh() { picker(); systemBar(); }

  window.owDS = {
    apply(on) {
      if (on) {
        if (!links.length) links = ['tokens', 'themes'].map(name => {
          const l = document.createElement('link');
          l.rel = 'stylesheet';
          l.href = `/ds/${name}.css?v=${V}`;
          l.onload = refresh;
          document.head.appendChild(l);
          return l;
        });
        links.forEach(l => l.disabled = false);
        root.dataset.ds = '2';
        root.dataset.dsTheme = saved();
        if (!observer) {
          observer = new MutationObserver(refresh);
          observer.observe(document.body, { childList: true, subtree: true });
          if (meta()) observer.observe(meta(), { attributes: true });
        }
        refresh();
      } else {
        if (observer) { observer.disconnect(); observer = null; }
        delete root.dataset.ds;
        delete root.dataset.dsTheme;
        links.forEach(l => l.disabled = true);
        document.querySelectorAll('.ds-themes').forEach(e => e.remove());
        if (meta() && oldColor) meta().content = oldColor;
        oldColor = null;
      }
    }
  };
  window.owDS.apply(window.owDsWanted === true);
})();
