/* OUR WORLD: персонаж-модель. Модели «Athletic Man / Woman» — vinish.dev, CC BY 4.0. Одежда надевается кодом. */
// одна загрузка и одна подгонка одежды на модель, дальше только копии
const owModels = {};
async function owTemplate(T, sex) {
  const [{ GLTFLoader }, { clone }] = await Promise.all([import('https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/loaders/GLTFLoader.js'), import('https://cdn.jsdelivr.net/npm/three@0.180.0/examples/jsm/utils/SkeletonUtils.js')]);
  const gltf = await new GLTFLoader().loadAsync('/proto/' + sex + '-athletic.glb?v=2'), model = gltf.scene; model.updateMatrixWorld(true);
  const bones = {}, meshes = []; model.traverse(o => { if (o.isBone) bones[o.name] = o; if (o.isSkinnedMesh) meshes.push(o); });
  const hipY = bones.Hips.getWorldPosition(new T.Vector3()).y, hem = hipY + .03, waist = { x: 0, z: 0 };
  for (const m of meshes) {
    const name = m.userData.kind = m.material.name, base = name.startsWith('Base');
    if (!base && !name.startsWith('Skin')) continue;
    const g = m.geometry = m.geometry.clone(), P = g.attributes.position, N = g.attributes.normal, J = g.attributes.skinIndex, W = g.attributes.skinWeight, reg = new Uint8Array(P.count);
    for (let i = 0; i < P.count; i++) {
      let best = 0; for (let k = 1; k < 4; k++) if (W.getComponent(i, k) > W.getComponent(i, best)) best = k;
      const bone = m.skeleton.bones[J.getComponent(i, best)].name, y = P.getY(i), arm = /Shoulder|Arm$|Hand/.test(bone);
      // 0 кожа, 1 куртка, 2 брюки, 3 под ботинком
      const q = !base && /Head|Neck|Hand/.test(bone) ? 0 : /Shoulder|Arm$/.test(bone) ? 1 : y < .2 ? 3 : y < hem ? 2 : 1; reg[i] = q;
      const push = q === 1 ? .024 : q === 2 ? .016 : 0; P.setXYZ(i, P.getX(i) + N.getX(i) * push, y + N.getY(i) * push, P.getZ(i) + N.getZ(i) * push);
      if (!arm && Math.abs(y - hem) < .035) { waist.x = Math.max(waist.x, Math.abs(P.getX(i))); waist.z = Math.max(waist.z, Math.abs(P.getZ(i))); }
    }
    const idx = g.index, parts = [[], [], []];
    for (let t = 0; t < idx.count; t += 3) { const v = [idx.getX(t), idx.getX(t + 1), idx.getX(t + 2)], c = [0, 0, 0, 0]; v.forEach(q => c[reg[q]]++); const q = c.indexOf(Math.max(...c)); if (q < 3) parts[q].push(...v); }
    g.setIndex(parts.flat()); g.clearGroups(); let at = 0; parts.forEach((p, i) => { if (p.length) g.addGroup(at, p.length, i); at += p.length; });
  }
  return { model, clone, animations: gltf.animations, waist, hem };
}
window.owReal = async (T, a, npc) => {
  const sex = a.bottom === 'skirt' || ['long', 'ponytail', 'bun'].includes(a.hairStyle) ? 'woman' : 'man';
  const tpl = await (owModels[sex] ||= owTemplate(T, sex));
  const root = new T.Group(), model = tpl.clone(tpl.model); root.add(model); root.updateMatrixWorld(true);
  const bones = {}, meshes = []; model.traverse(o => { if (o.isBone) bones[o.name] = o; if (o.isSkinnedMesh) meshes.push(o); });
  const noise = document.createElement('canvas'); noise.width = noise.height = 128; const n = noise.getContext('2d'); n.fillStyle = '#e6e6e6'; n.fillRect(0, 0, 128, 128);
  for (let i = 0; i < 2600; i++) { n.fillStyle = Math.random() > .5 ? '#ffffff' : '#c4c4c4'; n.fillRect(Math.random() * 128, Math.random() * 128, 2, 2); }
  const fabric = new T.CanvasTexture(noise); fabric.wrapS = fabric.wrapT = T.RepeatWrapping; fabric.repeat.set(9, 9); fabric.colorSpace = T.SRGBColorSpace;
  const cloth = (c, rough = .85) => new T.MeshStandardMaterial({ color: c, map: fabric, roughness: rough, side: T.DoubleSide });
  const jacket = cloth(a.top, .7), pants = cloth(a.pants, .95), boots = cloth(a.boots, .6);
  for (const m of meshes) {
    m.castShadow = !npc; m.receiveShadow = true; m.frustumCulled = false;
    const kind = m.userData.kind || '';
    if (npc && /Lash|Gum|Teeth/.test(kind)) m.visible = false;
    if (/Hair|Skin/.test(kind)) { m.material = m.material.clone(); m.material.color.set(kind.startsWith('Hair') ? a.hair : a.skin); }
    if (kind.startsWith('Skin')) m.material = [m.material, jacket, pants];
    if (kind.startsWith('Base')) m.material = [jacket, jacket, pants];
  }
  // ботинки, воротник, длинные волосы
  const put = (geo, mt, x, y, z, bone) => { const o = new T.Mesh(geo, mt); o.position.set(x, y, z); o.castShadow = !npc; root.add(o); root.updateMatrixWorld(true); bone.attach(o); return o; };
  const at = b => b.getWorldPosition(new T.Vector3());
  for (const side of ['Left', 'Right']) { const f = at(bones[side + 'Foot']);
    put(new T.CylinderGeometry(.075, .07, .2, 16), boots, f.x, .17, f.z, bones[side + 'Leg']);
    put(new T.CapsuleGeometry(.062, .13, 6, 14).rotateX(Math.PI / 2), boots, f.x, .064, f.z + .07, bones[side + 'Foot']);
    put(new T.BoxGeometry(.135, .028, .27), new T.MeshStandardMaterial({ color: '#f2efe8' }), f.x, .016, f.z + .07, bones[side + 'Foot']); }
  const neck = at(bones.Neck), head = at(bones.Head);
  put(new T.TorusGeometry(.075, .028, 10, 24).rotateX(Math.PI / 2), jacket, neck.x, neck.y + .015, neck.z, bones.Spine2);
  // пояс и манжеты закрывают края одежды
  put(new T.TorusGeometry(1, .06, 6, 28).rotateX(Math.PI / 2).scale(tpl.waist.x + .004, .55, tpl.waist.z + .004), cloth(a.boots, .6), 0, tpl.hem, 0, bones.Hips);
  for (const side of ['Left', 'Right']) { const h = at(bones[side + 'Hand']); put(new T.CylinderGeometry(.04, .044, .06, 14).rotateZ(Math.PI / 2), jacket, h.x, h.y, h.z, bones[side + 'ForeArm']); }
  if (a.hairStyle === 'long' || a.hairStyle === 'ponytail') put(new T.CapsuleGeometry(a.hairStyle === 'long' ? .09 : .045, .22, 6, 12), new T.MeshStandardMaterial({ color: a.hair }), head.x, head.y - .06, head.z - .08, bones.Head);
  // анимации из файла
  const mixer = new T.AnimationMixer(model), act = {};
  for (const clip of tpl.animations) { act[clip.name] = mixer.clipAction(clip); act[clip.name].play(); act[clip.name].setEffectiveWeight(clip.name === 'Idle' ? 1 : 0); }
  const limbs = [-1, 1].map(s => ({ s, arm: new T.Object3D(), elbow: new T.Object3D(), leg: new T.Object3D(), knee: new T.Object3D() }));
  const saved = [], w = { Idle: 1, Walk: 0, Run: 0, Wave: 0 };
  function update(dt, speed) {
    for (const [b, q] of saved.splice(0)) b.quaternion.copy(q);
    const waving = Math.abs(limbs[1].arm.rotation.z) > 2;
    const goal = speed > 4.6 ? 'Run' : speed > .25 ? 'Walk' : waving ? 'Wave' : 'Idle';
    for (const k in w) { w[k] += ((k === goal ? 1 : 0) - w[k]) * Math.min(1, dt * 9); act[k]?.setEffectiveWeight(w[k]); }
    act.Walk?.setEffectiveTimeScale(Math.max(.7, Math.min(2.2, speed / 1.7))); act.Run?.setEffectiveTimeScale(Math.max(.8, Math.min(1.7, speed / 4.5)));
    mixer.update(dt);
    for (const l of limbs) { for (const j of [l.arm, l.elbow, l.leg, l.knee]) j.rotation.set(0, 0, 0); l.arm.rotation.z = l.s * .1; }
  }
  // поза сидя (лавка, качели): сгибаем бёдра и колени
  function pose() {
    if (limbs[0].leg.rotation.x > -1) return;
    if (root.position.y < 0) root.position.y = -.42;
    const pq = new T.Quaternion(), right = new T.Vector3(1, 0, 0).applyQuaternion(root.quaternion);
    for (const [name, angle] of [['LeftUpLeg', -1.45], ['RightUpLeg', -1.45], ['LeftLeg', 1.45], ['RightLeg', 1.45]]) { const b = bones[name]; saved.push([b, b.quaternion.clone()]);
      root.updateMatrixWorld(true); b.parent.getWorldQuaternion(pq);
      b.quaternion.premultiply(pq.clone().invert().multiply(new T.Quaternion().setFromAxisAngle(right, angle)).multiply(pq)); }
  }
  return { root, update, limbs, pose };
};
