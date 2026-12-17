import * as THREE from 'three';

/* ================= данные ================= */
// views: показываем бейдж только у роликов, где цифра работает на тебя
const WORKS = [
  { id:'7649786521872092434', acc:'stoq_global', title:'Облако в ладони', tag:'POV · фэнтези-реализм', views:'4,2 млн', likes:'141,7 тыс',
    about:'Человек от первого лица идёт по сказочному миру и запускает руку в маленькое облако.' },
  { id:'7654288614364417287', acc:'stoqkids', title:'Животные в аэропорту', tag:'Детский контент', views:'479 тыс', likes:'27 тыс',
    about:'Маленький фенёк потерялся у выхода №7. Звери-пассажиры, багаж и поиски.' },
  { id:'7667987452270791954', acc:'stoqkids', title:'Милый фенёк', tag:'Детский контент · игра', views:'241 тыс', likes:'8,9 тыс',
    about:'Найди недостающий кубик: ролик-игра, который пересматривают, чтобы успеть.' },
  { id:'7665310275943337234', acc:'stoq_global', title:'Дом под камнем', tag:'Уют · природа', views:'38 тыс', likes:'1,5 тыс',
    about:'Мужчина строит простой уютный дом под огромным камнем посреди природы.' },
  { id:'7692994365425306901', acc:'stoqkids', title:'Guardian', tag:'Аниме-сериал без слов', views:null,
    about:'Серийное аниме без единого слова: всё понятно по картинке. Внутри — нативная реклама приложения STOQ.' },
  { id:'7651656688361131282', acc:'stoq_global', title:'Робот STOQ', tag:'Реклама приложения', views:'3,2 тыс',
    about:'Рекламный ролик: робот STOQ помогает людям находить потерянные вещи.' },
  { id:'7660924710070406407', acc:'stoq_global', title:'Хранители вещей', tag:'Реклама · мультфильм', views:null,
    about:'Рекламный мультфильм для приложения STOQ: у каждой потерянной вещи есть свой маленький хранитель.' },
  { id:'7650906113252068616', acc:'stoq_global', title:'Чемпионат мира', tag:'Ситуативный контент', views:'3,3 тыс',
    about:'Ролик к чемпионату мира по футболу: болельщики разных стран.' },
  { id:'7697443375946943796', acc:'stoqkids', title:'Ночной холодильник', tag:'Мем · детский контент', views:null,
    about:'Кот ночью залезает в холодильник и сам выбирает, что поесть.' },
  { id:'7701889341794176276', acc:'stoqkids', title:'Хеллоуин', tag:'Детский контент', views:null,
    about:'Животные в костюмах на Хеллоуин: посчитай, сколько их, пока не постучали.' },
];
const src  = w => `media/${w.id}.mp4`;
const loop = w => `media/${w.id}-loop.mp4`;
const post = w => `media/${w.id}.jpg`;
const ttUrl = w => `https://www.tiktok.com/@${w.acc}/video/${w.id}`;

const isTouch = matchMedia('(hover:none)').matches;
const lowPower = isTouch || innerWidth < 760;

/* ================= сетка работ ================= */
const grid = document.getElementById('grid');
WORKS.slice(1).forEach((w, i) => {
  const el = document.createElement('article');
  el.className = 'card reveal';
  el.dataset.open = i + 1;
  el.innerHTML = `
    <div class="phone">
      <img src="${post(w)}" alt="${w.title}" loading="lazy">
      <video muted loop playsinline preload="none" data-src="${loop(w)}"></video>
      ${w.views ? `<span class="views-badge">▶ ${w.views}</span>` : ''}
      <span class="num">${String(i + 2).padStart(2, '0')}</span>
      <a class="tt" href="${ttUrl(w)}" target="_blank" rel="noopener" aria-label="Открыть в TikTok"></a>
    </div>
    <div class="card-meta"><h3>${w.title}</h3></div>
    <p class="card-tag">${w.tag}</p>`;
  grid.appendChild(el);
});

function playCard(card, on) {
  const v = card.querySelector('video');
  if (on) {
    if (!v.src) v.src = v.dataset.src;
    v.play().then(() => card.classList.add('playing')).catch(() => {});
  } else {
    v.pause(); card.classList.remove('playing');
  }
}
document.querySelectorAll('.card').forEach(card => {
  if (!isTouch) {
    card.addEventListener('mouseenter', () => playCard(card, true));
    card.addEventListener('mouseleave', () => playCard(card, false));
  }
});
// на телефоне ролик играет, когда карточка в центре экрана
if (isTouch) {
  const io = new IntersectionObserver(es => es.forEach(e => playCard(e.target, e.isIntersecting)),
    { rootMargin: '-35% 0px -35% 0px' });
  document.querySelectorAll('.card').forEach(c => io.observe(c));
}

/* ================= лайтбокс ================= */
const lb = document.getElementById('lightbox'), lbV = document.getElementById('lbVideo');
function openWork(i) {
  const w = WORKS[i];
  lbV.src = src(w); lbV.poster = post(w); lbV.muted = false;
  document.getElementById('lbTT').href = ttUrl(w);
  document.getElementById('lbTitle').textContent = w.title;
  document.getElementById('lbMeta').innerHTML =
    `${w.tag}${w.views ? `<br>${w.views} просмотров${w.likes ? ' · ' + w.likes + ' лайков' : ''}` : ''}<br><br>${w.about}`;
  lb.classList.add('open');
  lbV.play().catch(() => {});
}
function closeWork() { lb.classList.remove('open'); lbV.pause(); }
document.addEventListener('click', e => {
  if (e.target.closest('.tt')) return;
  const t = e.target.closest('[data-open]');
  if (t) openWork(+t.dataset.open);
});
document.getElementById('lbClose').onclick = closeWork;
lb.addEventListener('click', e => { if (e.target === lb) closeWork(); });
addEventListener('keydown', e => { if (e.key === 'Escape') closeWork(); });

/* ================= курсор ================= */
const cur = document.getElementById('cursor');
let mx = innerWidth / 2, my = innerHeight / 2, cx = mx, cy = my;
addEventListener('pointermove', e => {
  mx = e.clientX; my = e.clientY;
  cur.classList.toggle('big', !!e.target.closest('.card, .feat-phone') && !e.target.closest('.tt'));
});

/* ================= появление ================= */
const rio = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); rio.unobserve(e.target); }
}), { threshold: .15 });
document.querySelectorAll('.reveal').forEach(el => rio.observe(el));

// счётчики
const cio = new IntersectionObserver(es => es.forEach(e => {
  if (!e.isIntersecting) return;
  cio.unobserve(e.target);
  const b = e.target, to = +b.dataset.count, dec = +(b.dataset.dec || 0), t0 = performance.now();
  const step = t => {
    const p = Math.min(1, (t - t0) / 1800), k = 1 - Math.pow(1 - p, 4);
    b.textContent = (to * k).toFixed(dec).replace('.', ',');
    if (p < 1) requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}), { threshold: .6 });
document.querySelectorAll('[data-count]').forEach(b => cio.observe(b));

// манифест: слова загораются по мере прокрутки
const man = document.getElementById('manifest');
man.innerHTML = man.textContent.split(' ').map(w => `<span>${w}</span>`).join(' ');
const manWords = [...man.children];

/* ================= 3D-мир ================= */
const canvas = document.getElementById('world');
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: !lowPower, powerPreference: 'high-performance' });
} catch (e) { renderer = null; }

const scene = new THREE.Scene();
scene.background = new THREE.Color(0x050505);
const camera = new THREE.PerspectiveCamera(60, innerWidth / innerHeight, .1, 80);

const videos = [];
const textures = WORKS.map(w => {
  const v = document.createElement('video');
  Object.assign(v, { src: loop(w), muted: true, loop: true, playsInline: true, crossOrigin: 'anonymous', preload: 'auto' });
  v.setAttribute('playsinline', ''); v.setAttribute('muted', '');
  videos.push(v);
  const t = new THREE.VideoTexture(v);
  t.colorSpace = THREE.SRGBColorSpace;
  t.minFilter = THREE.LinearFilter;
  return t;
});
// пока видео грузится (медленный интернет), на экранах стоят обложки
const texLoader = new THREE.TextureLoader();
const posters = WORKS.map(w => {
  const t = texLoader.load(post(w), () => { postersReady++; onPoster(); }, undefined, () => { postersReady++; onPoster(); });
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
});
let postersReady = 0, onPoster = () => {};
videos.forEach((v, k) => v.addEventListener('playing', () => {
  panels.forEach(m => { if (m.userData.tex === k) m.material.uniforms.map.value = textures[k]; });
}, { once: true }));

const vert = `
  varying vec2 vUv; varying float vDepth;
  void main(){
    vUv = uv;
    vec4 mv = modelViewMatrix * vec4(position,1.0);
    vDepth = -mv.z;
    gl_Position = projectionMatrix * mv;
  }`;
const frag = `
  uniform sampler2D map; uniform float uGlow; uniform float uFar;
  varying vec2 vUv; varying float vDepth;
  float rbox(vec2 p, vec2 b, float r){ vec2 q = abs(p)-b+r; return length(max(q,0.0))+min(max(q.x,q.y),0.0)-r; }
  void main(){
    vec2 p = (vUv-0.5)*vec2(0.5625,1.0);
    float d = rbox(p, vec2(0.28125,0.5), 0.045);
    float a = 1.0 - smoothstep(-0.002, 0.002, d);
    float edge = 1.0 - smoothstep(0.0, 0.006, abs(d));
    vec3 col = texture2D(map, vUv).rgb;
    float fog = 1.0 - smoothstep(4.0, uFar, vDepth);
    float near = smoothstep(0.4, 2.2, vDepth);
    col = col * fog * (0.75 + uGlow*0.25) + edge*0.25*fog;
    gl_FragColor = vec4(col, a*near);
    #include <colorspace_fragment>
  }`;

const PANELS = lowPower ? 26 : 44;
const SPACING = 1.35, RADIUS = lowPower ? 2.6 : 3.3, LEN = PANELS * SPACING;
const geo = new THREE.PlaneGeometry(1.0, 1.778);
const panels = [];
for (let i = 0; i < PANELS; i++) {
  const mat = new THREE.ShaderMaterial({
    uniforms: { map: { value: posters[(i * 3) % textures.length] }, uGlow: { value: 0 }, uFar: { value: 26 } },
    vertexShader: vert, fragmentShader: frag, transparent: true, side: THREE.DoubleSide, depthWrite: false,
  });
  const m = new THREE.Mesh(geo, mat);
  const ang = i * 2.399; // золотой угол: панели не стоят друг за другом
  const r = RADIUS * (0.85 + ((i * 7) % 5) * 0.08);
  m.userData = { tex: (i * 3) % textures.length, ang, r, z0: -i * SPACING, spin: (i % 2 ? 1 : -1) * (0.15 + (i % 3) * 0.05) };
  scene.add(m); panels.push(m);
}

// пыль
const dustN = lowPower ? 500 : 1400;
const dg = new THREE.BufferGeometry(), dp = new Float32Array(dustN * 3);
for (let i = 0; i < dustN; i++) {
  dp[i*3] = (Math.random() - .5) * 14; dp[i*3+1] = (Math.random() - .5) * 14; dp[i*3+2] = -Math.random() * LEN;
}
dg.setAttribute('position', new THREE.BufferAttribute(dp, 3));
const dz0 = Float32Array.from({ length: dustN }, (_, i) => dp[i*3+2]);
const dust = new THREE.Points(dg, new THREE.PointsMaterial({ color: 0xe8d9b5, size: .025, transparent: true, opacity: .55, depthWrite: false }));
scene.add(dust);

function resize() {
  if (!renderer) return;
  renderer.setPixelRatio(Math.min(devicePixelRatio, lowPower ? 1.5 : 2));
  renderer.setSize(innerWidth, innerHeight, false);
  camera.aspect = innerWidth / innerHeight;
  camera.fov = innerWidth < innerHeight ? 75 : 60;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize); resize();

/* ================= цикл ================= */
const shade = document.getElementById('shade');
const featPhone = document.querySelector('.feat-phone');
let scrollY = 0, smoothY = 0, vel = 0, travel = 0, last = performance.now();

function frame(now) {
  const dt = Math.min(.05, (now - last) / 1000); last = now;
  scrollY = window.scrollY;
  const prev = smoothY;
  smoothY += (scrollY - smoothY) * Math.min(1, dt * 6);
  vel = (smoothY - prev) / Math.max(dt, .001);

  // курсор
  cx += (mx - cx) * .2; cy += (my - cy) * .2;
  cur.style.transform = `translate(${cx}px,${cy}px)`;

  const vh = innerHeight;
  const heroP = Math.min(1, smoothY / vh);

  // полёт: медленно сам по себе + быстро от прокрутки
  travel += dt * 0.6;
  const camZ = -(smoothY / vh) * 6.5 - travel;

  if (renderer) {
    const nx = (cx / innerWidth - .5), ny = (cy / innerHeight - .5);
    camera.position.set(nx * .8, -ny * .6, camZ);
    camera.rotation.set(ny * .12, -nx * .18, smoothY * 0.00022 + Math.sin(now * .0002) * .04);
    const boost = Math.min(18, Math.abs(vel) * .006);
    camera.fov += ((innerWidth < innerHeight ? 75 : 60) + boost - camera.fov) * .1;
    camera.updateProjectionMatrix();

    for (const m of panels) {
      const u = m.userData;
      // бесконечный тоннель: панель, оставшаяся позади, уходит вперёд
      const rel = ((camZ + 1.5 - u.z0) % LEN + LEN) % LEN; // 0..LEN впереди камеры
      const z = camZ + 1.5 - rel;
      const a = u.ang + now * 0.00004 * u.spin * 10;
      m.position.set(Math.cos(a) * u.r, Math.sin(a) * u.r * .8, z);
      m.lookAt(0, 0, z + 2.2);
      m.material.uniforms.uGlow.value = Math.min(1, Math.abs(vel) * .002);
    }
    // пыль живёт в отрезке LEN и тоже бесконечно переносится вперёд
    const pos = dg.attributes.position.array;
    for (let i = 0; i < dustN; i++) {
      const rel = ((camZ + 1 - dz0[i]) % LEN + LEN) % LEN;
      pos[i*3+2] = camZ + 1 - rel;
    }
    dg.attributes.position.needsUpdate = true;
    renderer.render(scene, camera);
  }

  // затемнение фона после первого экрана, чтобы текст читался
  shade.style.backgroundColor = `rgba(5,5,5,${(heroP * .55).toFixed(3)})`;

  // манифест
  const r = man.getBoundingClientRect();
  const mp = Math.min(1, Math.max(0, (vh * .85 - r.top) / (r.height + vh * .35)));
  const lit = Math.floor(mp * manWords.length * 1.05);
  manWords.forEach((w, i) => w.classList.toggle('on', i < lit));

  // 3D-наклон главного ролика
  if (featPhone && !isTouch) {
    const fr = featPhone.getBoundingClientRect();
    const fx = (cx - (fr.left + fr.width / 2)) / innerWidth, fy = (cy - (fr.top + fr.height / 2)) / innerHeight;
    featPhone.style.transform = `perspective(1000px) rotateY(${fx * 18}deg) rotateX(${-fy * 14}deg)`;
  }
  requestAnimationFrame(frame);
}

/* ================= загрузка ================= */
const loadNum = document.getElementById('loadNum'), loadBar = document.getElementById('loadBar');
document.body.classList.add('loading');
let ready = 0, shown = 0;
const total = posters.length;
function setProgress() {
  const target = Math.round(ready / total * 100);
  const tick = () => {
    if (shown < target) { shown++; loadNum.textContent = shown; loadBar.style.width = shown + '%'; requestAnimationFrame(tick); }
  };
  tick();
}
onPoster = () => { ready = postersReady; setProgress(); if (ready >= total) finish(); };
onPoster();
videos.forEach(v => { v.load(); v.play().catch(() => {}); });
let finished = false;
function finish() {
  if (finished) return; finished = true;
  ready = total; setProgress();
  videos.forEach(v => v.play().catch(() => {}));
  setTimeout(() => {
    document.getElementById('loader').classList.add('done');
    document.body.classList.remove('loading');
    document.body.classList.add('ready');
    document.querySelectorAll('.hero .reveal').forEach(el => el.classList.add('in'));
  }, 500);
}
setTimeout(finish, 4000); // не держим зрителя дольше 4 секунд
// на iOS автоплей может стартовать только после касания
addEventListener('touchstart', () => videos.forEach(v => v.paused && v.play().catch(() => {})), { once: true, passive: true });

requestAnimationFrame(frame);
