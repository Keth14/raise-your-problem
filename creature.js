'use strict';
/* Biscuit in 3D. His body shows how you have been raising him. */
const Pet = (() => {
  const T = THREE, PI = Math.PI, R = (a, b) => a + Math.random() * (b - a), V = (x, y, z) => new T.Vector3(x, y, z);
  const cv = document.getElementById('pet3d'), host = cv.parentElement, none = { set() {}, act() {} };
  let renderer; try { renderer = new T.WebGLRenderer({ canvas: cv, antialias: true }); } catch (e) { return none; }
  renderer.outputEncoding = T.sRGBEncoding; renderer.toneMapping = T.ACESFilmicToneMapping; renderer.toneMappingExposure = .9;
  renderer.shadowMap.enabled = true; renderer.shadowMap.type = T.PCFSoftShadowMap;
  const scene = new T.Scene(), camera = new T.PerspectiveCamera(34, 1.4, .1, 30);
  const M = (color, o = {}) => new T.MeshStandardMaterial(Object.assign({ color, roughness: .75 }, o));
  const tex = (w, h, fn) => { const c = document.createElement('canvas'); c.width = w; c.height = h; fn(c.getContext('2d'), w, h); const t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; return t; };
  const add = (geo, mat, x = 0, y = 0, z = 0, p = scene) => { const m = new T.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; p.add(m); return m; };
  const ball = (r, sx = 1, sy = 1, sz = 1) => new T.SphereGeometry(r, 40, 30).scale(sx, sy, sz);

  /* ---------- the flat he is slowly ruining ---------- */
  scene.background = new T.Color('#2b2436');
  add(new T.PlaneGeometry(10, 6), M('#ffffff', { map: tex(512, 512, c => { c.fillStyle = '#6a5478'; c.fillRect(0, 0, 512, 512); for (let x = 0; x < 512; x += 40) { c.fillStyle = '#ffffff0c'; c.fillRect(x, 0, 16, 512); } }) }), 0, 2.4, -1.5);
  add(new T.PlaneGeometry(10, 6), M('#ffffff', { map: tex(512, 512, c => { for (let x = 0; x < 512; x += 56) { c.fillStyle = `hsl(265,14%,${R(20, 27)}%)`; c.fillRect(x, 0, 54, 512); c.fillStyle = '#0006'; c.fillRect(x + 54, 0, 2, 512); } }), roughness: .55 }), 0, 0, 1).rotation.x = -PI / 2;
  add(new T.CircleGeometry(1.05, 64), M('#ffffff', { map: tex(256, 256, c => { ['#c96f96', '#f0d9c4', '#8d6fb0', '#f0d9c4', '#c96f96'].forEach((col, i) => { c.fillStyle = col; c.beginPath(); c.arc(128, 128, 127 - i * 24, 0, 7); c.fill(); }); }), roughness: 1 }), 0, .008, 0).rotation.x = -PI / 2;
  const sky = document.createElement('canvas'); sky.width = 256; sky.height = 192; const sc = sky.getContext('2d'), skyTex = new T.CanvasTexture(sky); skyTex.encoding = T.sRGBEncoding;
  add(new T.PlaneGeometry(1.35, 1), new T.MeshBasicMaterial({ map: skyTex, toneMapped: false }), 0, 1.65, -1.48);
  const frame = M('#3b2f44'); for (const [w, h, x, y] of [[1.47, .08, 0, 2.17], [1.47, .1, 0, 1.13], [.08, 1.05, -.69, 1.65], [.08, 1.05, .69, 1.65], [.04, 1.05, 0, 1.65], [1.35, .04, 0, 1.68]]) add(new T.BoxGeometry(w, h, .08), frame, x, y, -1.45);
  function paintSky(hour) {
    const night = hour >= 20 || hour < 6, warm = !night && (hour < 9 || hour >= 17), g = sc.createLinearGradient(0, 0, 0, 192);
    g.addColorStop(0, night ? '#0d1230' : warm ? '#6a548c' : '#7fb8e0'); g.addColorStop(1, night ? '#293459' : warm ? '#f7a878' : '#e8f3f2'); sc.fillStyle = g; sc.fillRect(0, 0, 256, 192);
    if (night) for (let i = 0; i < 40; i++) { sc.fillStyle = '#fff'; sc.fillRect((i * 97) % 256, (i * 53) % 110, 1.5, 1.5); }
    sc.fillStyle = night ? '#f4efd8' : '#fff0b7'; sc.beginPath(); sc.arc(190, night ? 45 : warm ? 115 : 40, 18, 0, 7); sc.fill();
    for (let i = 0; i < 9; i++) { const h = 30 + (i * 37) % 55; sc.fillStyle = '#2c2a44'; sc.fillRect(i * 29, 192 - h, 25, h); if (night || warm) { sc.fillStyle = '#ffd98a'; for (let y = 192 - h + 8; y < 185; y += 14) sc.fillRect(i * 29 + 6 + (y % 2) * 8, y, 4, 5); } }
    skyTex.needsUpdate = true; hemi.intensity = night ? .45 : .65; key.intensity = night ? .45 : .75; key.color.set(night ? '#b4c0ff' : warm ? '#ffc7a0' : '#fff2e0'); lamp.intensity = night ? 1.1 : .35;
  }
  // picture frame and potted cactus, which suffer when chaos is high
  const art = new T.Group(); art.position.set(-1.28, 1.75, -1.44); scene.add(art);
  add(new T.BoxGeometry(.52, .66, .04), M('#d9a95c', { metalness: .4 }), 0, 0, 0, art); add(new T.PlaneGeometry(.42, .56), M('#ffffff', { map: tex(128, 160, c => { c.fillStyle = '#f0e6d8'; c.fillRect(0, 0, 128, 160); c.fillStyle = '#b9a2f4'; c.beginPath(); c.arc(64, 96, 38, 0, 7); c.fill(); c.fillStyle = '#28202e'; c.beginPath(); c.arc(52, 88, 6, 0, 7); c.arc(76, 88, 6, 0, 7); c.fill(); }) }), 0, 0, .022, art);
  add(new T.CylinderGeometry(.16, .12, .28, 24), M('#c0684a'), 1.25, .14, -.8); add(new T.CapsuleGeometry(.09, .36, 8, 20), M('#4f8a57'), 1.25, .52, -.8); add(new T.CapsuleGeometry(.045, .12, 8, 14), M('#4f8a57'), 1.37, .55, -.8).rotation.z = -.9;
  const mess = new T.Group(); scene.add(mess);
  for (let i = 0; i < 16; i++) { const m = add(new T.PlaneGeometry(.14, .18), M(['#f2eee6', '#f2eee6', '#ff8fbd', '#d5f477'][i % 4], { side: T.DoubleSide }), R(-1.3, 1.3), .02 + i * .001, R(-.7, .9), mess); m.rotation.set(-PI / 2, 0, R(0, 6)); if (Math.abs(m.position.x) < .5) m.position.x += m.position.x < 0 ? -.55 : .55; }
  const hemi = new T.HemisphereLight('#e8e0ff', '#4a2f40', .65), key = new T.DirectionalLight('#fff2e0', .75), lamp = new T.PointLight('#ffb070', .4, 4, 1.6);
  key.position.set(-1.6, 3, 2.2); key.castShadow = true; key.shadow.mapSize.set(1024, 1024); key.shadow.bias = -.001; Object.assign(key.shadow.camera, { left: -2.5, right: 2.5, top: 2.5, bottom: -1 }); lamp.position.set(1.4, 1.3, .3); scene.add(hemi, key, lamp);

  /* ---------- Biscuit ---------- */
  const noise = 'float h31(vec3 p){p=fract(p*.3183099+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}\n', furColor = { value: new T.Color('#8259e6') };
  function furMats(len) {
    const N = 18;
    return Array.from({ length: N + 1 }, (_, i) => { const h = i / N, m = M('#ffffff', { roughness: 1 }); m.onBeforeCompile = s => {
      s.uniforms.uH = { value: h }; s.uniforms.uLen = { value: len }; s.uniforms.uFur = furColor;
      s.vertexShader = 'uniform float uH, uLen; varying vec3 vO;\n' + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\nvO = position; transformed += normal * uH * uLen; transformed.y -= uH * uH * uLen * .5;');
      s.fragmentShader = 'uniform float uH; uniform vec3 uFur; varying vec3 vO;\n' + noise + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\nif (uH > 0. && h31(floor(vO * 130.)) < uH * .9) discard;\ndiffuseColor.rgb *= uFur * mix(.42, .95, uH);');
    }; m.customProgramCacheKey = () => 'fur'; return m; });
  }
  const longFur = furMats(.085), shortFur = furMats(.045);
  function furry(geo, mats, x, y, z, parent) { const g = new T.Group(); g.position.set(x, y, z); mats.forEach((m, i) => { const s = new T.Mesh(geo, m); s.castShadow = i === 0 || i === 9; s.receiveShadow = true; g.add(s); }); parent.add(g); return g; }
  const pet = new T.Group(); scene.add(pet);
  const body = new T.Group(); pet.add(body);
  furry(ball(.46, 1.04, 1, .92), longFur, 0, .56, 0, body);
  const ears = [-1, 1].map(s => { const g = new T.Group(); g.position.set(s * .28, .9, -.02); body.add(g); furry(new T.ConeGeometry(.13, .34, 24, 6).translate(0, .17, 0), shortFur, 0, 0, 0, g); g.rotation.z = -s * .5; return g; });
  const eyes = [-1, 1].map(s => { const g = new T.Group(); g.position.set(s * .17, .68, .46); body.add(g); add(ball(.115, 1, 1.05, .6), M('#fbf7f0', { roughness: .2 }), 0, 0, 0, g); const p = new T.Group(); g.add(p); add(ball(.064, 1, 1, .5), M('#171019', { roughness: .08 }), 0, 0, .065, p); add(ball(.019), new T.MeshBasicMaterial({ color: '#fff' }), .022, .026, .1, p);
    const lid = add(new T.SphereGeometry(.124, 32, 16, 0, PI * 2, 0, PI / 2).scale(1, 1.05, .66), M('#7a62c4'), 0, 0, .003, g); lid.castShadow = false; return { g, p, lid, s }; });
  const dark = M('#3a1430', { roughness: .4 });
  const mouthG = new T.Group(); mouthG.position.set(0, .45, .485); body.add(mouthG);
  const smile = add(new T.TorusGeometry(.085, .014, 10, 30, PI), dark, 0, .02, 0, mouthG); smile.rotation.z = PI;
  const open = add(ball(.085, 1.15, 1, .35), dark, 0, -.01, -.005, mouthG), fangs = [-1, 1].map(s => add(new T.ConeGeometry(.018, .06, 10), M('#fff'), s * .045, -.02, .03, mouthG)); fangs.forEach(f => { f.rotation.x = PI; });
  for (const s of [-1, 1]) add(new T.CircleGeometry(.065, 24), new T.MeshBasicMaterial({ color: '#ff6f9a', transparent: true, opacity: .4, depthWrite: false }), s * .31, .53, .435, body).rotation.y = s * .65;
  const arms = [-1, 1].map(s => { const g = new T.Group(); g.position.set(s * .45, .55, .08); body.add(g); furry(new T.CapsuleGeometry(.075, .15, 10, 24), shortFur, s * .04, -.1, 0, g); g.rotation.z = s * .4; return g; });
  const feet = [-1, 1].map(s => furry(ball(.13, 1, .62, 1.25), shortFur, s * .23, .085, .24, pet));
  // what your upbringing does to him
  const gold = M('#ffcf4a', { metalness: .8, roughness: .25 });
  const crown = new T.Group(); body.add(crown); crown.position.set(0, 1.07, 0); add(new T.CylinderGeometry(.16, .15, .08, 24, 1, true), M('#ffcf4a', { metalness: .8, roughness: .25, side: T.DoubleSide }), 0, 0, 0, crown); for (let i = 0; i < 7; i++) { const a = i / 7 * PI * 2; add(new T.ConeGeometry(.035, .11, 12), gold, Math.cos(a) * .155, .085, Math.sin(a) * .155, crown); add(ball(.018), M('#e0456b', { roughness: .1 }), Math.cos(a) * .158, 0, Math.sin(a) * .158, crown); }
  const glasses = new T.Group(); body.add(glasses); const rim = M('#1d1a24', { roughness: .3 }); for (const s of [-1, 1]) add(new T.TorusGeometry(.13, .012, 10, 36), rim, s * .17, .68, .545, glasses); add(new T.BoxGeometry(.09, .016, .016), rim, 0, .7, .55, glasses);
  const horns = [-1, 1].map(s => { const h = add(new T.ConeGeometry(.055, .22, 16), M('#3a2b33', { roughness: .35 }), s * .13, 1.07, .12, body); h.rotation.z = -s * .35; return h; });
  const bow = new T.Group(); body.add(bow); bow.position.set(.28, .98, .2); const red = M('#ff4f7b', { roughness: .4 }); for (const s of [-1, 1]) add(new T.ConeGeometry(.08, .15, 20), red, s * .08, 0, 0, bow).rotation.z = s * PI / 2; add(ball(.042), red, 0, 0, 0, bow);

  /* ---------- props for each thing you do ---------- */
  const berry = new T.Group(); scene.add(berry); add(new T.ConeGeometry(.09, .17, 24).rotateX(PI), M('#e23b52', { roughness: .35 }), 0, 0, 0, berry); add(ball(.09, 1, .65, 1), M('#e23b52', { roughness: .35 }), 0, .075, 0, berry); add(new T.ConeGeometry(.085, .05, 6), M('#4f8a3a'), 0, .14, 0, berry);
  const toy = new T.Group(); scene.add(toy); add(ball(.14), M('#ffb26b', { roughness: .4 }), 0, 0, 0, toy); add(new T.TorusGeometry(.141, .02, 10, 40), M('#9cbcff'), 0, 0, 0, toy);
  const gift = new T.Group(); scene.add(gift); add(new T.BoxGeometry(.3, .24, .3), M('#9cbcff'), 0, .12, 0, gift); add(new T.BoxGeometry(.06, .245, .31), red, 0, .12, 0, gift); const giftLid = new T.Group(); gift.add(giftLid); add(new T.BoxGeometry(.34, .06, .34), M('#9cbcff'), 0, .27, 0, giftLid); add(new T.TorusGeometry(.05, .016, 8, 20), red, 0, .33, 0, giftLid);
  const heartShape = new T.Shape(); heartShape.moveTo(0, -.06); heartShape.bezierCurveTo(.1, .01, .06, .09, 0, .045); heartShape.bezierCurveTo(-.06, .09, -.1, .01, 0, -.06);
  const hearts = Array.from({ length: 8 }, () => { const m = add(new T.ShapeGeometry(heartShape), new T.MeshBasicMaterial({ color: '#ff7aa8', side: T.DoubleSide, transparent: true })); m.visible = false; return m; });

  /* ---------- behaviour ---------- */
  let st = null, cur = '', at = 9, blink = 2, lastHour = -1; const look = { x: 0, y: 0 }, target = new T.Color('#8259e6'), DUR = { feed: 2.2, play: 2.6, cuddle: 2.4, train: 2.4, ignore: 3, gift: 2.8 };
  addEventListener('pointermove', e => { const r = cv.getBoundingClientRect(); look.x = Math.max(-1, Math.min(1, (e.clientX - r.left - r.width / 2) / r.width * 2)); look.y = Math.max(-1, Math.min(1, (e.clientY - r.top - r.height / 2) / r.height * 2)); });
  const ease = (a, b, k) => a + (b - a) * k;
  function step(t, dt) {
    if (!st) return;
    const x = st.stats, tr = st.traits, k = Math.min(1, dt * 8); at += dt; blink -= dt; if (blink < -.12) blink = R(2, 5);
    const d = DUR[cur] || 1, on = at < d, p = on ? at / d : 1, u = on ? Math.min(1, Math.sin(p * PI) * 1.8) : 0, type = on ? cur : '';
    const asleep = x.energy < 15 && !on, feral = x.chaos > 75, sad = x.loneliness > 70 || x.hunger > 75;
    target.set(feral ? '#e0404e' : x.ego > 80 ? '#e8901f' : x.trust > 75 ? '#2fae79' : sad ? '#466bd6' : '#8259e6'); furColor.value.lerp(target, Math.min(1, dt * 2));
    eyes.forEach(e => e.lid.material.color.copy(furColor.value).multiplyScalar(.82));
    crown.visible = tr.spoiled >= 4; glasses.visible = tr.discipline >= 4; horns.forEach(h => { h.visible = feral || tr.neglect >= 5; }); bow.visible = tr.cling >= 4;
    mess.children.forEach((m, i) => { m.visible = i < (x.chaos - 30) / 5; }); art.rotation.z = ease(art.rotation.z, x.chaos > 50 ? .28 : 0, k);
    const breathe = Math.sin(t * (asleep ? 1.1 : 2.2));
    const squish = type === 'cuddle' ? Math.sin(at * 7) * .09 * u : type === 'train' ? -.08 * u : 0;
    const full = 1 + Math.max(0, 40 - x.hunger) / 320;
    body.scale.set(full * (1 - breathe * .008 + squish), 1 + breathe * .016 - squish, full * (1 + squish * .5));
    pet.position.y = type === 'play' ? Math.abs(Math.sin(at * 6)) * .3 * u : feral && !on ? Math.abs(Math.sin(t * 9)) * .03 : 0;
    pet.rotation.y = ease(pet.rotation.y, type === 'ignore' ? (p < .75 ? PI : 0) : type === 'train' ? .35 * u : look.x * .2, Math.min(1, dt * 5));
    body.rotation.x = ease(body.rotation.x, type === 'train' ? .22 * u : asleep ? .12 : look.y * .05, k);
    body.rotation.z = ease(body.rotation.z, type === 'cuddle' ? Math.sin(at * 3.5) * .16 * u : 0, k);
    const happy = type === 'cuddle' || type === 'play' || (type === 'gift' && p > .45) || (type === 'feed' && p > .5);
    const lidBase = asleep || blink < 0 || type === 'cuddle' ? 1 : type === 'train' ? .55 : feral ? .42 : x.boredom > 70 || x.ego > 80 ? .5 : .06;
    eyes.forEach(e => { e.lid.rotation.x = ease(e.lid.rotation.x, -PI / 2 + lidBase * PI / 2 + (1 - lidBase) * -.25, Math.min(1, dt * 25)); e.lid.rotation.z = ease(e.lid.rotation.z, feral || type === 'train' ? e.s * -.38 : sad ? e.s * .3 : 0, k); e.p.position.x = ease(e.p.position.x, look.x * .028, k); e.p.position.y = ease(e.p.position.y, -look.y * .024 + (type === 'train' ? -.02 : 0), k); e.g.scale.setScalar(tr.cling >= 4 ? 1.08 : 1); });
    const chomp = type === 'feed' && p > .45 ? Math.abs(Math.sin(at * 13)) : 0, gape = (type === 'feed' && p <= .45) || type === 'play' || (type === 'gift' && p > .45 && p < .8) || x.hunger > 75;
    open.visible = gape || chomp > .4; fangs.forEach(f => { f.visible = open.visible; }); smile.visible = !open.visible;
    const frown = !happy && (sad || feral || type === 'train' || type === 'ignore' || x.trust < 25); smile.rotation.z = frown ? 0 : PI; smile.position.y = frown ? -.05 : .02;
    ears.forEach((e, i) => { const s = i ? 1 : -1; e.rotation.z = ease(e.rotation.z, -s * (type === 'train' || sad || asleep ? 1.35 : happy ? .25 : .5) + Math.sin(t * 2 + i * 2) * .03, k); });
    arms.forEach((a, i) => { const s = i ? 1 : -1; let z = s * .4, ax = 0; if (type === 'play') { z = s * (.4 + 2 * u); ax = Math.sin(at * 12 + i * PI) * .5; } if (type === 'cuddle') { z = s * (.4 + u); ax = -1.1 * u; } if (type === 'train') { z = s * (.4 - .7 * u); ax = -1.2 * u; } if (type === 'gift') ax = -1.2 * u; a.rotation.z = ease(a.rotation.z, z, k); a.rotation.x = ease(a.rotation.x, ax, k); });
    berry.visible = type === 'feed' && p < .48; if (berry.visible) { const q = p / .48; berry.position.set(.9 - .9 * q, 1.5 + Math.sin(q * PI) * .35 - q * 1.05, .2 + q * .45); berry.rotation.z = q * 5; }
    toy.visible = type === 'play'; if (toy.visible) { toy.position.set(Math.sin(p * PI * 3) * .95, .15 + Math.abs(Math.sin(p * PI * 7)) * .55, .65); toy.rotation.set(at * 6, at * 4, 0); }
    gift.visible = type === 'gift'; if (gift.visible) { gift.position.set(.7, 0, .55); gift.scale.setScalar(Math.min(1, p * 8)); giftLid.position.y = p > .4 ? Math.sin(Math.min(1, (p - .4) * 2) * PI / 2) * .42 : 0; giftLid.rotation.z = p > .4 ? -.5 : 0; }
    hearts.forEach((h, i) => { const q = (at * .7 + i / 8) % 1; h.visible = (type === 'cuddle' || (type === 'gift' && p > .45)) ; h.position.set(Math.sin(i * 2.4) * .65, .5 + q * 1, .5); h.material.opacity = Math.sin(q * PI); });
    if (st.hour !== lastHour) { lastHour = st.hour; paintSky(st.hour); }
    renderer.render(scene, camera);
  }
  function fit() { const w = host.clientWidth, h = host.clientHeight; if (!w || !h) return; renderer.setPixelRatio(Math.min(devicePixelRatio || 1, 2)); renderer.setSize(w, h, false); camera.aspect = w / h; camera.fov = Math.atan(Math.max(.34, .42 / camera.aspect)) * 360 / PI; camera.updateProjectionMatrix(); camera.position.set(0, 1.35, 3.6); camera.lookAt(0, .78, 0); }
  new ResizeObserver(fit).observe(host); fit();
  let last = performance.now(); renderer.setAnimationLoop(now => { const dt = Math.min(.05, (now - last) / 1000); last = now; step(now / 1000, dt); });
  return { set(state) { st = state; }, act(k) { cur = k; at = 0; } };
})();
