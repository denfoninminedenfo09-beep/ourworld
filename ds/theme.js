/* OUR WORLD DS 2.0 — Theme Provider, этапы 2–3.
   Старые настройки темы, шрифта и акцента не читает и не меняет. */
(() => {
  const V = '12', KEY = 'ow-ds2-theme';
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
  const DEMO = `
    <div class="ds-row"><button type="button" class="ds-btn" data-close><i data-lucide="arrow-left"></i>Назад</button><h2>UI Kit</h2></div>
    <section class="ds-card"><h2>Кнопки</h2><div class="ds-row">
      <button type="button" class="ds-btn ds-btn-primary"><i data-lucide="check"></i>Главная</button>
      <button type="button" class="ds-btn">Обычная</button>
      <button type="button" class="ds-btn ds-btn-ghost">Текстовая</button>
      <button type="button" class="ds-btn" disabled>Недоступна</button></div></section>
    <section class="ds-card"><h2>Вкладки и фильтры</h2>
      <div class="ds-row" role="tablist"><button type="button" role="tab" class="ds-tab" aria-selected="true">Все</button><button type="button" role="tab" class="ds-tab" aria-selected="false">Новые</button></div>
      <div class="ds-row" style="margin-top:12px"><button type="button" class="ds-chip" aria-pressed="true">Фото</button><button type="button" class="ds-chip" aria-pressed="false">Видео</button><span class="ds-badge">3 новых</span></div></section>
    <section class="ds-card"><h2>Поля</h2>
      <label class="ds-field">Имя<input type="text" placeholder="Как тебя зовут?"></label>
      <label class="ds-field">Сообщение<textarea rows="2"></textarea></label>
      <label class="ds-field">Раздел<select><option>Дом</option><option>Город</option></select></label>
      <label class="ds-switch">Уведомления<input type="checkbox" role="switch" checked></label></section>
    <section class="ds-card"><h2>Список и прогресс</h2>
      <div class="ds-item"><i data-lucide="house"></i><span>Дом</span><i data-lucide="chevron-right"></i></div>
      <div class="ds-item"><i data-lucide="gift"></i><span>Подарки</span><span class="ds-badge" style="flex:none">скоро</span></div>
      <div class="ds-segment"><button type="button" class="ds-tab" aria-selected="true">День</button><button type="button" class="ds-tab" aria-selected="false">Неделя</button></div><div class="ds-row"><span class="ds-avatar"></span><span class="ds-spinner"></span></div><div class="ds-skeleton"></div><div class="ds-empty">Здесь пока пусто</div>
      <progress class="ds-progress" max="100" value="60" aria-label="Пример прогресса"></progress></section>`;

  const closeDemo = () => document.querySelector('.ds-screen')?.remove();
  function openDemo() {
    closeDemo();
    const screen = document.createElement('div');
    screen.className = 'ds-screen';
    screen.setAttribute('role', 'dialog');
    screen.setAttribute('aria-label', 'UI Kit');
    screen.innerHTML = DEMO;
    screen.onclick = e => {
      const b = e.target.closest('button');
      if (!b) return;
      if (b.hasAttribute('data-close')) return closeDemo();
      if (b.classList.contains('ds-tab')) b.parentElement.querySelectorAll('.ds-tab').forEach(x => x.setAttribute('aria-selected', String(x === b)));
      if (b.classList.contains('ds-chip')) b.setAttribute('aria-pressed', String(b.getAttribute('aria-pressed') !== 'true'));
    };
    document.body.appendChild(screen);
    window.lucide?.createIcons();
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
        box.querySelectorAll('[aria-pressed]').forEach(x => x.setAttribute('aria-pressed', String(x === b)));
        systemBar();
      };
      box.appendChild(b);
    });
    const kit = document.createElement('button');
    kit.type = 'button';
    kit.textContent = 'Открыть UI Kit';
    kit.onclick = openDemo;
    box.appendChild(kit);
    head.appendChild(box);
  }
  function refresh() { picker(); window.owDSHome?.sync(); systemBar(); }
  function loadHome() {
    if (document.getElementById('ow-ds-home')) return refresh();
    const s = document.createElement('script');
    s.id = 'ow-ds-home';
    s.src = `/ds/home.js?v=${V}`;
    s.onerror = () => s.remove();
    document.head.appendChild(s);
  }

  window.owDS = {
    apply(on) {
      if (on) {
        if (!links.length) links = ['tokens', 'themes', 'components', 'home'].map(name => {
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
          let queued = 0;
          observer = new MutationObserver(() => { if (!queued) queued = setTimeout(() => { queued = 0; if (document.documentElement.dataset.ds) { picker(); window.owDSHome?.sync(); } }, 120); });
          observer.observe(document.body, { childList: true, subtree: true });
          new MutationObserver(() => root.dataset.ds && systemBar()).observe(root, { attributes: true, attributeFilter: ['data-theme'] });
          
        }
        loadHome();
      } else {
        if (observer) { observer.disconnect(); observer = null; }
        closeDemo();
        window.owDSHome?.remove();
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
