/* OUR WORLD: жизнь города — жители, животные, друзья онлайн, эмоции, двери, снег, день и ночь */
window.owLife = ({ THREE: T, scene, hero, createCharacter }) => {
  const $ = q => document.querySelector(q);
  const H = hero.root.position, ui = (css, html, tag = 'button') => { const e = document.createElement(tag); e.className = 'hud'; e.style.cssText = css; e.innerHTML = html; document.body.append(e); return e; };
  const toast = ui('left:50%;transform:translateX(-50%);bottom:170px;background:#2b2050ee;border-radius:18px;padding:12px 18px;max-width:78vw;text-align:center', '', 'div'); toast.hidden = true;
  let timer; const say = t => { toast.textContent = t; toast.hidden = false; clearTimeout(timer); timer = setTimeout(() => toast.hidden = true, 4500); };
  const act = ui('', ''); act.id = 'act'; act.hidden = true;
  let emote = null, emoteEnd = 0, seat = false, near = null;
  const play = (e, sec) => { emote = e; emoteEnd = performance.now() + sec * 1000; };
  Object.assign(ui('', '👋'), { id: 'wave', className: 'hud emo', ariaLabel: 'Помахать', onclick: () => play('wave', 2.5) });
  Object.assign(ui('', '💃'), { id: 'dance', className: 'hud emo', ariaLabel: 'Танцевать', onclick: () => play('dance', 6) });
  const mat = c => new T.MeshStandardMaterial({ color: c, roughness: .8 });
  const add = (geo, m, x, y, z, p = scene) => { const o = new T.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = o.receiveShadow = true; p.add(o); return o; };
  const box = (w, h, d, c, x, y, z, p) => add(new T.BoxGeometry(w, h, d), mat(c), x, y, z, p);
  const label = (text, p, y) => { const c = document.createElement('canvas'); c.width = 384; c.height = 72; const q = c.getContext('2d'); q.font = '700 36px system-ui'; q.textAlign = 'center'; q.lineWidth = 7; q.strokeStyle = '#2b2050'; q.strokeText(text, 192, 48); q.fillStyle = '#fff'; q.fillText(text, 192, 48);
    const t = new T.CanvasTexture(c); t.colorSpace = T.SRGBColorSpace; const s = new T.Sprite(new T.SpriteMaterial({ map: t })); s.position.y = y; s.scale.set(2.2, .41, 1); p.add(s); };
  const person = (name, look, x, z) => { const c = createCharacter({ skin: '#f4c7a1', hair: '#5a3322', pants: '#39445f', boots: '#3a2a22', ...look, top: look.shirt, scarf: look.scarf || look.shirt }); c.root.position.set(x, 0, z); label(name, c.root, 2.15); scene.add(c.root); crowd.push(c.root); return c; };
  const crowd = [];
  const things = [];

  // жители
  const NPC = [
    ['Елена', 2.6, 1.3, { hair: '#8a4b2a', hairStyle: 'long', shirt: '#8c2f55', pants: '#22232a' }, 'С наступающим! Как тебе новая площадь?'],
    ['Аня', -7, 13.4, { hair: '#8b4526', hairStyle: 'long', shirt: '#c8374f', bottom: 'skirt', pants: '#7d2942' }, 'Привет! Хорошо, что ты заглянул.'],
    ['Катя', -8.5, 7.5, { hair: '#c98a3c', hairStyle: 'bun', shirt: '#e8a4b8', bottom: 'skirt', pants: '#6b4a8f' }, 'В кафе сегодня очень уютно, заходи!'],
    ['Андрей', -5, 2.8, { hair: '#2b1d14', shirt: '#2f8f6a' }, 'Видел, какая ёлка? До самого неба!'],
    ['Мира', -8, 22, { hair: '#5a2f1c', hairStyle: 'ponytail', shirt: '#3f7a8f', bottom: 'skirt', pants: '#2f4b5c' }, 'С наступающим! Праздник всё ближе.'],
    ['Дядя Серёжа', 7.5, -76, { hair: '#c9cbd0', shirt: '#7a5a44' }, 'Если что сломается, неси в мастерскую.'],
    ['Хозяин гостиницы', 10, -12, { hair: '#6b6b73', shirt: '#3b4a6b', pants: '#22283a' }, 'Добро пожаловать в «Снежный»!'],
    ['Хранитель архива', -9.5, -38, { hair: '#cfd2da', shirt: '#3f5a4a' }, 'В библиотеке хранится немало тайн.']];
  for (const [n, x, z, look, text] of NPC) { person(n, look, x, z); things.push({ x, z, r: 2, label: 'Поговорить', go: () => say(n + ': ' + text) }); }
  const walkers = [['Раиса Михайловна', { hair: '#d8d8de', hairStyle: 'bun', shirt: '#6b4a6f' }, 3, 36], ['Ксюша', { hair: '#e0a84a', hairStyle: 'ponytail', shirt: '#4a8fd6' }, 4.2, 36]]
    .map(([n, look, x, z]) => ({ c: person(n, look, x, z), x, z }));

  // животные
  const animals = [['Лисёнок', '#e0702a', .9, .22, 18, -20], ['Оленёнок', '#b98255', 1.4, .18, 24, 16], ['Волк', '#8b93a1', 1.15, .16, -40, -20], ['Зайчик', '#f1ece6', .65, .5, -8, 18], ['Ёжик', '#6d5543', .5, .09, 8, 18], ['Кошка', '#3d3a44', .6, .14, -10, 35], ['Белка', '#b5552a', .5, .3, 20, -45]]
    .map(([n, col, s, ears, x, z], i) => { const g = new T.Group(), ball = (r, c, px, py, pz, sx = 1, sy = 1, sz = 1) => add(new T.SphereGeometry(r, 12, 9), mat(c), px, py, pz, g).scale.set(sx, sy, sz);
      ball(.3, col, 0, .45, 0, 1, .9, 1.5); ball(.24, col, 0, .72, .45); ball(.06, '#221a1a', 0, .68, .69);
      for (const q of [-1, 1]) { ball(.035, '#111111', q * .1, .78, .66); add(new T.ConeGeometry(.08, ears + .1, 8), mat(col), q * .13, .93 + ears / 2, .42, g); for (const f of [-.25, .25]) box(.09, .35, .09, col, q * .15, .18, f, g); }
      ball(.16, i === 0 ? '#fff4e6' : col, 0, .55, -.55, 1, 1, i === 6 || i === 0 ? 2 : 1); g.scale.setScalar(s); g.position.set(x, 0, z); scene.add(g);
      const a = { g, x, z, n, i }; things.push(a.t = { x, z, r: 1.6, label: 'Погладить', go: () => say(n + ' рад тебя видеть ❤️') }); return a; });

  // лавки
  for (const [x, z, r] of [[-5.45, 3, 1], [5.45, 3, -1], [-5.45, 16, 1], [5.45, 16, -1], [-29.5, 19, 1], [-29.5, 23, 1], [-20.5, 19, -1], [-20.5, 23, -1]])
    things.push({ x, z, r: 1.7, label: 'Сесть', go: () => { seat = true; H.set(x, 0, z); hero.root.rotation.y = r * Math.PI / 2; } });

  // кафе и дом внутри
  const room = (cx, floor, wall) => { box(10, .1, 9, floor, cx, 0, 0); box(10, 3.2, .2, wall, cx, 1.6, -4.5); for (const q of [-5, 5]) box(.2, 3.2, 9, wall, cx + q, 1.6, 0);
    const l = new T.PointLight(0xffc27a, 25, 14); l.position.set(cx, 3, 0); scene.add(l); };
  const go = (x, z, t) => { H.set(x, 0, z); if (t) say(t); };
  room(200, '#a8754c', '#e6c79a'); room(230, '#8a5a3b', '#d9b99a');
  box(4, 1.1, .8, '#6b3a2e', 199, .55, -2.6); box(4.2, .1, .9, '#f7ead6', 199, 1.15, -2.6); person('Бариста', { hair: '#6b3a22', hairStyle: 'bun', shirt: '#5a9a6a' }, 199, -3.6);
  for (const [x, z] of [[197, .5], [203, .5], [203, -2]]) { add(new T.CylinderGeometry(.65, .65, .08, 20), mat('#e8c9a0'), x, .8, z); box(.12, .8, .12, '#5a3b26', x, .4, z); add(new T.CylinderGeometry(.1, .08, .18, 12), mat('#ffffff'), x + .2, .93, z); }
  box(3.2, .5, 1.1, '#c8374f', 227.5, .3, -3.6); box(3.2, .8, .3, '#c8374f', 227.5, .9, -4.1); box(2.2, 2, .6, '#8b8a95', 232, 1, -4.1); const fire = add(new T.ConeGeometry(.35, .8, 10), new T.MeshBasicMaterial({ color: '#ff8a2a' }), 232, .55, -3.75);
  box(2, .45, 3, '#f7f1e6', 233.6, .3, 1); box(2, .2, 2, '#6a78c8', 233.6, .6, 1.4); add(new T.CylinderGeometry(2, 2, .03, 32), mat('#a8324a'), 229, .08, -.5);
  things.push({ x: -10.8, z: 6, r: 2, label: 'Войти в кафе', go: () => go(200, 2.5, 'Кафе «Снежинка»') }, { x: 200, z: 3.6, r: 1.8, label: 'Выйти', go: () => go(-10.5, 6) },
    { x: 0, z: 26, r: 2.4, label: 'Войти домой', go: () => go(230, 2.5, 'Дом, милый дом') }, { x: 230, z: 3.6, r: 1.8, label: 'Выйти', go: () => go(0, 23.5) });

  // снег, день и ночь
  const flakes = new Float32Array(1800).map((_, i) => Math.random() * (i % 3 === 1 ? 12 : 44) - (i % 3 === 1 ? 0 : 22));
  const sg = new T.BufferGeometry(); sg.setAttribute('position', new T.BufferAttribute(flakes, 3));
  const snow = new T.Points(sg, new T.PointsMaterial({ color: '#ffffff', size: .09 })); snow.frustumCulled = false; scene.add(snow);
  const h = new Date().getHours(), night = h < 7 || h >= 19, dusk = h >= 16 && h < 19;
  const sky = night ? '#1f2a52' : dusk ? '#8a7fb5' : '#8fa8d8'; scene.background.set(sky); scene.fog.color.set(sky);
  scene.children.forEach(o => { if (o.isHemisphereLight) o.intensity = night ? .8 : 1.5; if (o.isDirectionalLight) { o.intensity = night ? .7 : 2.4; if (night) o.color.set('#a9bcff'); } });

  // друзья онлайн (Broadcast)
  const sb = window.OW_SB, me = window.OW_ME, peers = {}; let ch = null, sent = 0, lx = 0, lz = 0;
  if (sb && me && !me.hidden) {
    ch = sb.channel('ow-world2').on('broadcast', { event: 'pos' }, ({ payload: p }) => {
      if (p.id === me.id) return;
      let o = peers[p.id]; if (!o) { o = peers[p.id] = { c: person(p.n, p.look, p.x, p.z) }; say(p.n + ' гуляет в городке'); }
      Object.assign(o, { p, at: performance.now() });
    }).subscribe();
  }

  act.onclick = () => near && near.go();
  return { update(dt, now) {
    const moved = Math.hypot(H.x - lx, H.z - lz) > .02; lx = H.x; lz = H.z;
    if (moved && seat) seat = false;
    if (emote && (now > emoteEnd || moved)) emote = null;
    const [l, r] = hero.limbs;
    hero.root.position.y = emote === 'dance' ? Math.abs(Math.sin(now / 160)) * .15 : seat ? -.15 : 0;
    if (emote === 'wave') { r.arm.rotation.z = 2.5 + Math.sin(now / 110) * .35; } else if (emote === 'dance') { l.arm.rotation.z = -2.2 - Math.sin(now / 200) * .5; r.arm.rotation.z = 2.2 - Math.sin(now / 200) * .5; hero.root.rotation.y += dt * 3; } else { l.arm.rotation.z = -.1; r.arm.rotation.z = .1; }
    if (seat) for (const q of hero.limbs) { q.leg.rotation.x = -1.5; q.knee.rotation.x = 1.5; }
    walkers.forEach((w, i) => { const z = w.z + Math.sin(now / 7000) * 8; w.c.root.rotation.y = Math.cos(now / 7000) > 0 ? 0 : Math.PI; w.c.root.position.z = z; w.c.update(dt, Math.abs(Math.cos(now / 7000)) * 1.1); });
    for (const a of animals) { const t = now / 4000 + a.i * 2, x = a.x + Math.sin(t) * 2.5, z = a.z + Math.cos(t * .7) * 2.5; a.g.rotation.y = Math.atan2(x - a.g.position.x, z - a.g.position.z); a.g.position.set(x, Math.abs(Math.sin(now / 180 + a.i)) * .05, z); a.t.x = x; a.t.z = z; }
    for (const [id, o] of Object.entries(peers)) { const g = o.c.root, p = o.p, k = Math.min(1, dt * 10); g.position.x += (p.x - g.position.x) * k; g.position.z += (p.z - g.position.z) * k; g.rotation.y = p.r; o.c.update(dt, now - o.at < 300 ? p.v : 0);
      if (p.e === 'wave' || p.e === 'dance') o.c.limbs[1].arm.rotation.z = 2.5 + Math.sin(now / 110) * .35; else o.c.limbs[1].arm.rotation.z = .1;
      if (now - o.at > 7000) { scene.remove(g); delete peers[id]; } }
    if (ch && now - sent > (moved ? 120 : emote ? 400 : 2500)) { sent = now; ch.send({ type: 'broadcast', event: 'pos', payload: { id: me.id, n: me.name, look: me.look, x: H.x, z: H.z, r: hero.root.rotation.y, v: moved ? ($('#run')?.classList.contains('on') ? 8.5 : 4.2) : 0, e: emote } }); }
    for (const g of [...crowd, ...animals.map(a => a.g)]) g.visible = Math.hypot(g.position.x - H.x, g.position.z - H.z) < 24;
    for (let i = 1; i < flakes.length; i += 3) flakes[i] = (flakes[i] - dt * 1.3 + 12) % 12;
    sg.attributes.position.needsUpdate = true; snow.position.set(H.x, 0, H.z); snow.visible = H.x < 150;
    fire.scale.y = 1 + Math.sin(now / 90) * .15;
    near = things.find(t => Math.hypot(H.x - t.x, H.z - t.z) < t.r) || null; act.hidden = !near || seat; if (near) act.textContent = near.label;
  } };
};
