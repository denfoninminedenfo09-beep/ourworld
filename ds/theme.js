/* OUR WORLD DS 2.0 — Theme Provider, этап 1: включение и отключение токенов.
   Не читает и не меняет старые настройки темы, шрифта и акцента. */
(() => {
  let link = null;
  window.owDS = {
    apply(on) {
      const root = document.documentElement;
      if (on) {
        if (!link) {
          link = document.createElement('link');
          link.rel = 'stylesheet';
          link.href = '/ds/tokens.css?v=1';
          document.head.appendChild(link);
        } else link.disabled = false;
        root.dataset.ds = '2';
      } else {
        delete root.dataset.ds;
        if (link) link.disabled = true;
      }
    }
  };
  window.owDS.apply(window.owDsWanted === true);
})();
