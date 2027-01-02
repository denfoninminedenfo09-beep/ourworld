/* OUR WORLD: жизнь города — жители, животные, друзья онлайн, эмоции, двери, снег, день и ночь */
window.owLife = ({ THREE: T, scene, hero, createCharacter, circles }) => {
  const $ = q => document.querySelector(q);
  const H = hero.root.position, ui = (css, html, tag = 'button') => { const e = document.createElement(tag); e.className = 'hud'; e.style.cssText = css; e.innerHTML = html; document.body.append(e); return e; };
  const panel = ui('', '<b></b><p></p><button></button>', 'div'); panel.id = 'dlg'; panel.hidden = true;
  const [who, line, next] = ['b', 'p', 'button'].map(t => panel.querySelector(t)); let pages = [];
  const page = () => { if (!pages.length) { panel.hidden = true; return; } line.textContent = pages.shift(); next.textContent = pages.length ? 'Дальше' : 'Понятно'; };
  const say = (t, name = '') => { who.textContent = name; who.hidden = !name; pages = t.match(/[^.!?]+[.!?…❤️]*/g) || [t]; panel.hidden = false; page(); };
  next.onclick = page;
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
  const person = (name, look, x, z) => { const full = { skin: '#f4c7a1', hair: '#5a3322', pants: '#39445f', boots: '#3a2a22', ...look, top: look.shirt || look.top || '#7a4a8f', scarf: look.scarf || look.shirt || '#ffd257' }, c = createCharacter(full);
    window.owReal?.(T, full, true).then(m => { for (const o of [...c.root.children]) if (!o.isSprite) c.root.remove(o); c.root.add(m.root); c.update = m.update; c.limbs = m.limbs; m.update(.05, 0); }).catch(e => console.warn(e)); c.root.position.set(x, 0, z); label(name, c.root, 2.15); scene.add(c.root); crowd.push(c.root); return c; };
  const crowd = [], still = [];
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
  for (const [n, x, z, look, text] of NPC) { still.push(person(n, look, x, z)); circles.push({ x, z, r: .3 }); things.push({ x, z, r: 2, label: 'Поговорить', go: () => say(text, n) }); }
  const walkers = [['Раиса Михайловна', { hair: '#d8d8de', hairStyle: 'bun', shirt: '#6b4a6f' }, 1.2, 36], ['Ксюша', { hair: '#e0a84a', hairStyle: 'ponytail', shirt: '#4a8fd6' }, 2.4, 36]]
    .map(([n, look, x, z]) => ({ c: person(n, look, x, z), x, z }));

  // животные
  const animals = [['Лисёнок', '#e0702a', .9, .22, 18, -20], ['Оленёнок', '#b98255', 1.4, .18, 24, 16], ['Волк', '#8b93a1', 1.15, .16, -44, -24], ['Зайчик', '#f1ece6', .65, .5, -8, 18], ['Ёжик', '#6d5543', .5, .09, 8, 18], ['Кошка', '#3d3a44', .6, .14, -7, 34], ['Белка', '#b5552a', .5, .3, 20, -45]]
    .map(([n, col, s, ears, x, z], i) => { const g = new T.Group(), ball = (r, c, px, py, pz, sx = 1, sy = 1, sz = 1) => add(new T.SphereGeometry(r, 12, 9), mat(c), px, py, pz, g).scale.set(sx, sy, sz);
      ball(.3, col, 0, .45, 0, 1, .9, 1.5); ball(.24, col, 0, .72, .45); ball(.06, '#221a1a', 0, .68, .69);
      for (const q of [-1, 1]) { ball(.035, '#111111', q * .1, .78, .66); add(new T.ConeGeometry(.08, ears + .1, 8), mat(col), q * .13, .93 + ears / 2, .42, g); for (const f of [-.25, .25]) box(.09, .35, .09, col, q * .15, .18, f, g); }
      ball(.16, i === 0 ? '#fff4e6' : col, 0, .55, -.55, 1, 1, i === 6 || i === 0 ? 2 : 1); g.scale.setScalar(s); g.position.set(x, 0, z); scene.add(g);
      const a = { g, x, z, n, i }; things.push(a.t = { x, z, r: 1.6, label: 'Погладить', go: () => say(n + ' рад тебя видеть ❤️') }); return a; });

  // лавки
  for (const [x, z, r] of window.OW_BENCHES)
    things.push({ x, z, r: 1.7, label: 'Сесть', go: () => { seat = true; H.set(x, 0, z); hero.root.rotation.y = r * Math.PI / 2; } });

  // кафе и дом внутри
  // интерьеры: новое здание = одна запись в INTERIORS (комната, дверь снаружи, обстановка)
  const solid = (x, z, r) => circles.push({ x, z, r });
  const INTERIORS = [{ title: 'Кафе «Снежинка»', cx: 200, door: [-10.6, 6], floor: '#a8754c', wall: '#e6c79a', build(cx) {
    for (let i = -4; i <= 4; i++) box(.04, .01, 9, '#7d5536', cx + i * 1.1, .06, 0);
    box(10, 1, .06, '#8a4f3a', cx, .5, -4.37);
    for (const s of [-3.2, 3.2]) { box(1.8, 1.4, .08, '#f7ead6', cx + s, 2.1, -4.36); box(1.55, 1.15, .1, '#27406b', cx + s, 2.1, -4.34); box(.08, 1.15, .12, '#f7ead6', cx + s, 2.1, -4.32); }
    box(4, 1.1, .8, '#6b3a2e', cx - 1, .55, -2.6); box(4.2, .1, .9, '#f7ead6', cx - 1, 1.15, -2.6); for (let x = -3; x <= 1; x += .6) solid(cx + x, -2.6, .45);
    for (const [k, c] of ['#f2a0b5', '#c98a3c', '#8a4b2a', '#f7e3a0'].entries()) { add(new T.CylinderGeometry(.18, .2, .18, 14), mat(c), cx - 2.4 + k * .55, 1.3, -2.55); box(2.4, .08, .35, '#6b3a2e', cx - 1, 2.6, -4.2); add(new T.CylinderGeometry(.11, .11, .28, 10), mat(c), cx - 1.8 + k * .5, 2.8, -4.2); }
    still.push(person('Бариста', { hair: '#6b3a22', hairStyle: 'bun', shirt: '#5a9a6a' }, cx - 1, -3.5));
    for (const [x, z] of [[-3, .6], [3, .6], [3, -2]]) { add(new T.CylinderGeometry(.65, .65, .08, 20), mat('#e8c9a0'), cx + x, .8, z); box(.12, .8, .12, '#5a3b26', cx + x, .4, z); add(new T.CylinderGeometry(.1, .08, .18, 12), mat('#ffffff'), cx + x + .2, .93, z); solid(cx + x, z, .6);
      for (const s of [-1, 1]) { box(.5, .1, .5, '#8a3a44', cx + x + s * .95, .5, z); box(.08, .65, .5, '#8a3a44', cx + x + s * 1.2, .85, z); box(.1, .5, .1, '#5a3b26', cx + x + s * .95, .25, z); solid(cx + x + s * .95, z, .22); }
      add(new T.SphereGeometry(.22, 10, 8), new T.MeshBasicMaterial({ color: '#ffd98a' }), cx + x, 2.7, z); }
    add(new T.CylinderGeometry(.35, .28, .6, 12), mat('#9a5a3a'), cx - 4.3, .3, 3); add(new T.ConeGeometry(.6, 1.4, 10), mat('#2f7a52'), cx - 4.3, 1.3, 3); solid(cx - 4.3, 3, .45);
  } }];
  const go = (x, z, t) => { H.set(x, 0, z); if (t) say(t); };
  for (const r of INTERIORS) { const { cx } = r; box(10, .1, 9, r.floor, cx, 0, 0); box(10, 3.2, .2, r.wall, cx, 1.6, -4.5); for (const s of [-5, 5]) box(.2, 3.2, 9, r.wall, cx + s, 1.6, 0);
    const lamp = new T.PointLight(0xffc27a, 25, 14); lamp.position.set(cx, 3, 0); scene.add(lamp); r.build(cx);
    things.push({ x: r.door[0], z: r.door[1], r: 2, label: 'Войти в кафе', go: () => go(cx, 2.8, r.title) }, { x: cx, z: 3.8, r: 1.8, label: 'Выйти', go: () => go(...r.door) }); }
  const fire = { scale: {} };
  window.OW_THINGS = things;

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

  // упражнения на площадке: выход — просто пойти
  let sport = null;
  for (const [kind, x, z, text] of [['swing', -34, -15.2, 'Покачаться'], ['swing', -31, -15.2, 'Покачаться'], ['bar', -27.2, -17, 'Подтянуться']])
    things.push({ x, z, r: 1.4, label: text, go: () => { sport = kind; H.x = x; H.z = kind === 'swing' ? -16 : z; hero.root.rotation.y = 0; } });
  // коньки
  const onIce = () => Math.abs(H.x + 30) < 5.6 && Math.abs(H.z - 13) < 6.6;
  const skate = Object.assign(ui('', '⛸'), { id: 'skate', className: 'hud emo', ariaLabel: 'Коньки' }); skate.hidden = true;
  skate.onclick = () => { window.OW_SKATE = !window.OW_SKATE; say(window.OW_SKATE ? 'Коньки надеты!' : 'Коньки сняты.'); };
  // открытие мест: те же идентификаторы и награда, что в старом мире
  const PLACES = [['square', 'Главная площадь', 0, -3, 7], ['cafe', 'Кафе', -10.5, 6, 3], ['shop', 'Магазин', 23, -5, 3.5], ['hotel', 'Отель «Снежный»', 10, -13, 3], ['workshop', 'Мастерская дяди Серёжи', 8.5, -76, 3.5], ['house', 'Мой дом', 0, 43, 4], ['ice', 'Ледяной городок', -23, 13, 4]];
  let found = null; const key = me && 'ow-places-' + me.id;
  if (sb && me) { let local = []; try { local = JSON.parse(localStorage.getItem(key)) || []; } catch (e) {}
    sb.auth.getUser().then(({ data }) => found = new Set([...local, ...(data?.user?.user_metadata?.ow_places || [])])).catch(() => found = new Set(local)); }
  async function discover(id, name) {
    found.add(id);
    const { error } = await sb.rpc('claim_place_reward', { place: id });
    say('📍 ' + name + (error ? ' — искорки начислим позже' : ' — +5 искорок ✨'), 'Открыто новое место');
    if (error) return;
    let list = []; try { list = JSON.parse(localStorage.getItem(key)) || []; } catch (e) {}
    list = [...new Set([...list, id])]; try { localStorage.setItem(key, JSON.stringify(list)); } catch (e) {}
    sb.auth.updateUser({ data: { ow_places: [...found] } });
  }

  const townsfolk = [['Лиза', { hair: '#d9a35a', hairStyle: 'long', shirt: '#d96f8f' }, [[-1.6, 8], [-1.6, 40]]], ['Максим', { hair: '#241a16', shirt: '#2b2b33' }, [[13, -2], [38, -2]]],
    ['Даша', { hair: '#6a3b24', hairStyle: 'bun', shirt: '#e8e0d0', pants: '#4a6a90' }, [[1.5, -16], [1.5, -70]]], ['Илья', { hair: '#8a5a30', shirt: '#3f6b4f' }, [[-13, -3], [-40, -3]]]]
    .map(([n, look, path], i) => ({ c: person(n, look, ...path[0]), path, t: i * 5 }));
  const puffs = []; const smoke = new T.MeshBasicMaterial({ color: '#e9edf5', transparent: true, opacity: .45, depthWrite: false });
  for (const [, x, z, w, d, h, ry] of OW_TOWN) for (let i = 0; i < 4; i++) { const o = add(new T.SphereGeometry(.22, 7, 5), smoke, 0, 0, 0); o.castShadow = false;
    const lx = w * .3, lz = -d * .2; puffs.push({ o, x: x + lx * Math.cos(ry) + lz * Math.sin(ry), z: z - lx * Math.sin(ry) + lz * Math.cos(ry), y: h + 2.4, i }); }
  const birds = [...Array(7)].map((_, i) => { const g = new T.Group(); for (const s of [-1, 1]) box(.5, .04, .16, '#2d2d38', s * .25, 0, 0, g); scene.add(g); return { g, i }; });

  act.onclick = () => near && near.go();
  return { update(dt, now) {
    const moved = Math.hypot(H.x - lx, H.z - lz) > .02; lx = H.x; lz = H.z;
    if (moved && seat) seat = false;
    if (moved && sport) { sport = null; hero.root.rotation.x = 0; }
    skate.hidden = !onIce(); if (skate.hidden) window.OW_SKATE = false;
    if (found) for (const [id, name, x, z, r] of PLACES) if (!found.has(id) && Math.hypot(H.x - x, H.z - z) < r) discover(id, name);
    if (emote && (now > emoteEnd || moved)) emote = null;
    const [l, r] = hero.limbs;
    hero.root.position.y = emote === 'dance' ? Math.abs(Math.sin(now / 160)) * .15 : seat ? -.15 : 0;
    if (emote === 'wave') { r.arm.rotation.z = 2.5 + Math.sin(now / 110) * .35; } else if (emote === 'dance') { l.arm.rotation.z = -2.2 - Math.sin(now / 200) * .5; r.arm.rotation.z = 2.2 - Math.sin(now / 200) * .5; hero.root.rotation.y += dt * 3; } else { l.arm.rotation.z = -.1; r.arm.rotation.z = .1; }
    if (seat) for (const q of hero.limbs) { q.leg.rotation.x = -1.5; q.knee.rotation.x = 1.5; }
    hero.root.rotation.x = sport === 'swing' ? Math.sin(now / 450) * .45 : 0;
    if (sport === 'swing') { hero.root.position.y = .35; for (const q of hero.limbs) { q.leg.rotation.x = -1.4; q.knee.rotation.x = .9; q.arm.rotation.x = -.9; } }
    if (sport === 'bar') { hero.root.position.y = .35 + Math.max(0, Math.sin(now / 420)) * .45; for (const q of hero.limbs) { q.arm.rotation.z = q.s * 2.95; q.arm.rotation.x = 0; q.elbow.rotation.x = -Math.max(0, Math.sin(now / 420)); } }
    if (window.OW_SKATE && moved) { for (const q of hero.limbs) { q.leg.rotation.x = Math.sin(now / 220) * .25 * q.s; q.knee.rotation.x = .25; q.arm.rotation.z = q.s * .9; } }
    for (const p of townsfolk) { p.t += dt; const [a, b] = p.path, len = Math.hypot(b[0] - a[0], b[1] - a[1]), u = (p.t * 1.3 / len) % 2, k = u < 1 ? u : 2 - u, dir = u < 1 ? 1 : -1;
      p.c.root.position.x = a[0] + (b[0] - a[0]) * k; p.c.root.position.z = a[1] + (b[1] - a[1]) * k; p.c.root.rotation.y = Math.atan2((b[0] - a[0]) * dir, (b[1] - a[1]) * dir); p.c.update(dt, 1.3); }
    for (const p of puffs) { const k = (now / 3500 + p.i / 4) % 1; p.o.position.set(p.x + k * .9, p.y + k * 2.4, p.z); p.o.scale.setScalar(.6 + k * 1.6); p.o.visible = k < .85; }
    for (const b of birds) { const t = now / 5000 + b.i * .35; b.g.position.set(Math.sin(t) * (24 + b.i), 13 + Math.sin(t * 3 + b.i) + b.i * .3, -8 + Math.cos(t) * 24); b.g.rotation.y = t + Math.PI / 2; b.g.children.forEach((w, j) => w.rotation.z = (j ? -1 : 1) * Math.sin(now / 130 + b.i) * .5); }
    for (const c of still) if (c.root.visible) c.update(dt, 0);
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
    near = things.find(t => Math.hypot(H.x - t.x, H.z - t.z) < t.r) || null; act.hidden = !near || seat || !!sport; if (near) act.textContent = near.label;
  } };
};
