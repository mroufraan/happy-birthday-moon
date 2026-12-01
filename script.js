(() => {
  'use strict';

  /* ==========================================================
     ✏️  Edit me
     ========================================================== */
  // Midnight on 2 December in Mauritius (UTC+4). Add ?preview to the URL to skip the lock.
  const UNLOCK_AT = Date.parse('2026-12-02T00:00:00+04:00');
  const AGE = 26;

  const WISHES = [
    'A year full of peace, the soft kind that stays with you.',
    'Laughter that catches you by surprise, every single day.',
    'Every dream in your heart coming true, one by one, Insha Allah.',
    'Health, strength and Allah’s protection over every step you take.',
    'People around you who love you as gently as you love them.',
    'And me, right beside you, for every birthday to come, Insha Allah.',
  ];
  /* ========================================================== */

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
  const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  const reducedMotion = () => motionQuery.matches;

  const STAR_SVG =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 1.5c.9 6.1 3.3 8.6 10.5 10.5-7.2 1.9-9.6 4.4-10.5 10.5C11.1 16.4 8.7 13.9 1.5 12 8.7 10.1 11.1 7.6 12 1.5Z"/></svg>';

  /* ---------- Twinkling sky ---------- */
  (function buildSky() {
    const sky = $('.sky');
    const count = Math.min(170, Math.max(70, Math.round((window.innerWidth * window.innerHeight) / 7000)));
    const frag = document.createDocumentFragment();
    for (let i = 0; i < count; i++) {
      const s = document.createElement('span');
      const gold = Math.random() < 0.35;
      if (gold) s.className = 'g';
      s.style.left = `${(Math.random() * 100).toFixed(2)}%`;
      s.style.top = `${(Math.random() * 100).toFixed(2)}%`;
      s.style.setProperty('--s', `${Math.random() < 0.7 ? 1 : 2}px`);
      s.style.setProperty('--c', gold ? '#F1DDB4' : '#F4E9E4');
      s.style.setProperty('--o', (0.45 + Math.random() * 0.55).toFixed(2));
      s.style.setProperty('--d', `${(2.5 + Math.random() * 4.5).toFixed(2)}s`);
      s.style.setProperty('--delay', `${(-Math.random() * 7).toFixed(2)}s`);
      frag.appendChild(s);
    }
    sky.appendChild(frag);
  })();

  /* ---------- Moons: craters ---------- */
  $$('.moon').forEach((m) => {
    m.insertAdjacentHTML('afterbegin', '<span class="crater"></span>'.repeat(5));
  });

  /* ---------- Screens ---------- */
  const screens = $$('.screen');
  const screenNamed = (name) => $(`[data-screen="${name}"]`);
  let current = null;

  const steps = screens.filter((s) => s.dataset.title);
  steps.forEach((s, i) => {
    $('.topbar__name', s).textContent = `${String(i + 1).padStart(2, '0')} · ${s.dataset.title}`;
    $('.topbar__count', s).textContent = `${i + 1} / ${steps.length}`;
  });

  function go(name) {
    const to = screenNamed(name);
    if (!to || to === current) return;
    const from = current;
    if (from) {
      from.classList.remove('active');
      from.classList.add('leaving');
      from.setAttribute('aria-hidden', 'true');
      from.inert = true;
      setTimeout(() => from.classList.remove('leaving'), 420);
    }
    to.classList.remove('leaving');
    to.scrollTop = 0;
    to.inert = false;
    to.removeAttribute('aria-hidden');
    to.classList.add('active');
    current = to;
    const heading = $('[data-focus]', to);
    if (heading && from) heading.focus({ preventScroll: true });
  }

  document.addEventListener('click', (e) => {
    const t = e.target.closest('[data-go]');
    if (t) go(t.dataset.go);
  });

  /* ---------- Confetti (petals + stars) ---------- */
  function confetti(screen, count = 34) {
    if (reducedMotion()) return;
    const layer = document.createElement('div');
    layer.className = 'confetti';
    layer.setAttribute('aria-hidden', 'true');
    for (let k = 0; k < count; k++) {
      const s = document.createElement('span');
      const isStar = k % 3 === 0;
      s.className = isStar ? 'star' : 'petal';
      if (isStar) s.innerHTML = STAR_SVG;
      s.style.left = `${(Math.random() * 100).toFixed(1)}%`;
      s.style.setProperty('--size', `${(isStar ? 9 : 8) + Math.random() * 8}px`);
      s.style.setProperty('--dur', `${(2 + Math.random() * 1.6).toFixed(2)}s`);
      s.style.setProperty('--delay', `${(Math.random() * 1.1).toFixed(2)}s`);
      s.style.setProperty('--drift', `${(Math.random() * 100 - 50).toFixed(0)}px`);
      layer.appendChild(s);
    }
    screen.appendChild(layer);
    setTimeout(() => layer.remove(), 5200);
  }

  /* ---------- Lock + countdown ---------- */
  const preview = new URLSearchParams(location.search).has('preview');
  const pad = (n) => String(n).padStart(2, '0');
  let lockTimer = 0;

  function tick() {
    const left = UNLOCK_AT - Date.now();
    if (left <= 0) {
      clearInterval(lockTimer);
      $('#lockShadow').style.setProperty('--lit', 1);
      setTimeout(() => { go('intro'); confetti(screenNamed('intro')); }, 900);
      return;
    }
    const s = Math.floor(left / 1000);
    const days = Math.floor(s / 86400);
    $('#cdDaysWrap').hidden = days === 0;
    $('#cdDays').textContent = days;
    $('#cdHours').textContent = pad(Math.floor((s % 86400) / 3600));
    $('#cdMins').textContent = pad(Math.floor((s % 3600) / 60));
    $('#cdSecs').textContent = pad(s % 60);
    // Moon fills over the final 30 days.
    const lit = Math.min(1, Math.max(0.08, 1 - left / (30 * 86400000)));
    $('#lockShadow').style.setProperty('--lit', lit.toFixed(4));
  }

  if (!preview && Date.now() < UNLOCK_AT) {
    go('lock');
    tick();
    lockTimer = setInterval(tick, 1000);
  } else {
    go('intro');
  }

  /* ---------- Intro moon ---------- */
  const introMoon = $('#introMoon');
  let introBusy = false;
  introMoon.addEventListener('click', () => {
    if (introBusy) return;
    if (reducedMotion()) { go('moons'); return; }
    introBusy = true;
    introMoon.classList.add('is-tapped');
    screenNamed('intro').classList.add('is-departing');
    setTimeout(() => {
      go('moons');
      setTimeout(() => {
        introMoon.classList.remove('is-tapped');
        screenNamed('intro').classList.remove('is-departing');
        introBusy = false;
      }, 450);
    }, 900);
  });

  /* ---------- 26 moons ---------- */
  const ring = $('#ring');
  const ringNum = $('#ringNum');
  const ringLbl = $('#ringLbl');
  const moonsSub = $('#moonsSub');
  const FULL = 'M10 2a8 8 0 1 1 0 16a8 8 0 1 1 0-16Z';
  // Lit shape for a moon at a point in the lunar cycle (0 = new, 0.5 = full).
  const phasePath = (t) => {
    const k = Math.cos(t * 2 * Math.PI); // 1 new → -1 full → 1 new
    const rx = Math.abs(k) * 8;
    const waxing = t < 0.5;
    const outerSweep = waxing ? 1 : 0;
    const innerSweep = k > 0 ? (waxing ? 0 : 1) : (waxing ? 1 : 0);
    if (Math.abs(k) > 0.98) return k > 0 ? '' : FULL;
    return `M10 2A8 8 0 0 ${outerSweep} 10 18A${rx.toFixed(2)} 8 0 0 ${innerSweep} 10 2Z`;
  };
  const ringMoons = [];
  let litCount = 0;

  for (let i = 0; i < AGE; i++) {
    const outer = i % 2 === 0;
    const idx = Math.floor(i / 2);
    const perRing = Math.ceil(AGE / 2);
    const angle = (idx / perRing) * Math.PI * 2 - Math.PI / 2 + (outer ? 0 : Math.PI / perRing);
    const r = outer ? 46 : 33; // % of the ring size
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'ring__moon';
    b.style.left = `${50 + r * Math.cos(angle)}%`;
    b.style.top = `${50 + r * Math.sin(angle)}%`;
    b.style.setProperty('--m', outer ? '26px' : '21px');
    b.setAttribute('aria-label', `Year ${i + 1}`);
    b.setAttribute('aria-pressed', 'false');
    const d = phasePath((i / AGE) % 1 || 0.03);
    b.innerHTML = `<svg viewBox="0 0 20 20" aria-hidden="true"><circle class="rim" cx="10" cy="10" r="8"/><path class="lit" d="${d}"/></svg>`;
    ring.appendChild(b);
    ringMoons.push(b);
  }

  function lightMoon(b) {
    if (!b || b.classList.contains('is-lit')) return;
    b.classList.add('is-lit');
    b.setAttribute('aria-pressed', 'true');
    litCount++;
    ringNum.textContent = litCount;
    if (litCount === AGE) completeRing();
  }

  function completeRing() {
    ring.classList.add('is-complete');
    ringLbl.textContent = 'years of you';
    moonsSub.textContent = 'Twenty-six full moons. Every one of them a blessing.';
    ringMoons.forEach((b, i) => {
      setTimeout(() => $('.lit', b).setAttribute('d', FULL), reducedMotion() ? 0 : i * 45);
    });
    setTimeout(() => confetti(screenNamed('moons'), 28), 500);
  }

  // Tap one moon, or drag a finger across several.
  let dragging = false;
  const moonAt = (x, y) => {
    const el = document.elementFromPoint(x, y);
    return el ? el.closest('.ring__moon') : null;
  };
  ring.addEventListener('pointerdown', (e) => {
    dragging = true;
    lightMoon(moonAt(e.clientX, e.clientY));
  });
  ring.addEventListener('pointermove', (e) => { if (dragging) lightMoon(moonAt(e.clientX, e.clientY)); });
  window.addEventListener('pointerup', () => { dragging = false; });
  window.addEventListener('pointercancel', () => { dragging = false; });
  ring.addEventListener('click', (e) => {
    // keyboard activation (Enter/Space) arrives as a click with detail 0
    if (e.detail === 0) lightMoon(e.target.closest('.ring__moon'));
  });

  /* ---------- Bouquet of wishes ---------- */
  const FLOWERS = [
    { x: 22, y: 36 }, { x: 50, y: 14 }, { x: 78, y: 34 },
    { x: 34, y: 60 }, { x: 66, y: 58 }, { x: 50, y: 40 },
  ];
  const BASE = { x: 50, y: 100 };
  const bouquet = $('#bouquet');
  const stems = $('#stems');
  const wishCard = $('#wishCard');
  const wishNum = $('#wishNum');
  const wishText = $('#wishText');
  const wishSub = $('#wishSub');
  const opened = new Set();
  let wishTimer = 0;

  const petalSvg = () => {
    let petals = '';
    for (let p = 0; p < 5; p++) {
      petals += `<ellipse cx="28" cy="17" rx="7.5" ry="11" transform="rotate(${p * 72} 28 28)" fill="#E9C6BA" stroke="#C98E80" stroke-width=".7"/>`;
    }
    return `<svg viewBox="0 0 56 56" aria-hidden="true">
      <g class="petals">${petals}<circle cx="28" cy="28" r="5.5" fill="#C98E80"/><circle cx="28" cy="28" r="2.4" fill="#F1DDB4"/></g>
      <g class="bud">
        <path class="leaf" d="M28 40c-6-1-9-5-10-9 5 0 8 3 10 9Z"/>
        <path class="leaf" d="M28 40c6-1 9-5 10-9-5 0-8 3-10 9Z"/>
        <path d="M28 18c-6 4-7 13 0 20 7-7 6-16 0-20Z" fill="#E9C6BA" stroke="#C98E80" stroke-width=".8"/>
        <path d="M28 20c-2 5-2 11 0 17" fill="none" stroke="#C98E80" stroke-width=".7"/>
      </g>
    </svg>`;
  };

  stems.innerHTML = FLOWERS.map((f) => {
    const cx = (f.x + BASE.x) / 2 + (f.x - BASE.x) * 0.15;
    return `<path d="M${BASE.x} ${BASE.y - 6} Q${cx} ${(f.y + BASE.y) / 2} ${f.x} ${f.y}"/>`;
  }).join('');

  const flowerBtns = FLOWERS.map((f, i) => {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'flower';
    b.style.left = `${f.x}%`;
    b.style.top = `${f.y}%`;
    b.style.setProperty('--delay', `${(-i * 0.6).toFixed(1)}s`);
    b.setAttribute('aria-label', `Wish ${i + 1}`);
    b.innerHTML = petalSvg();
    b.addEventListener('click', () => openFlower(i));
    bouquet.appendChild(b);
    return b;
  });

  function updateNextFlower() {
    const next = flowerBtns.findIndex((_, i) => !opened.has(i));
    flowerBtns.forEach((b, i) => b.classList.toggle('is-next', i === next));
  }

  function openFlower(i) {
    const fresh = !opened.has(i);
    opened.add(i);
    flowerBtns[i].classList.add('is-open');
    flowerBtns[i].setAttribute('aria-label', `Wish ${i + 1}, open`);
    const apply = () => {
      wishNum.textContent = `Wish no. ${i + 1}`;
      wishText.textContent = WISHES[i];
    };
    clearTimeout(wishTimer);
    if (reducedMotion()) apply();
    else {
      wishCard.classList.add('is-swapping');
      wishTimer = setTimeout(() => { apply(); wishCard.classList.remove('is-swapping'); }, 200);
    }
    wishSub.textContent = opened.size === FLOWERS.length
      ? 'Your bouquet is in full bloom.'
      : `${opened.size} of ${FLOWERS.length} in bloom.`;
    updateNextFlower();
    if (fresh && opened.size === FLOWERS.length) setTimeout(() => confetti(screenNamed('wishes'), 26), 400);
  }
  updateNextFlower();

  /* ---------- Cake ---------- */
  const candle = $('#candle');
  candle.addEventListener('click', () => {
    if (candle.classList.contains('is-out')) return;
    candle.classList.add('is-out');
    candle.setAttribute('aria-label', 'Candle blown out');
    $('#hCake').innerHTML = 'Your wish is on its way<br>to the moon';
    $('#cakeSub').textContent = 'Happy birthday, meri jaan. May Allah grant it, Insha Allah.';
    confetti(screenNamed('cake'), 40);
    setTimeout(() => { $('#toLetter').hidden = false; }, reducedMotion() ? 0 : 900);
  });

  /* ---------- Letter ---------- */
  const phaseSvg = (kind, flip) => {
    let lit = '';
    if (kind === 'crescent') lit = '<path d="M7 1.4A5.6 5.6 0 0 1 7 12.6 3 5.6 0 0 0 7 1.4Z"/>';
    if (kind === 'half') lit = '<path d="M7 1.4A5.6 5.6 0 0 1 7 12.6Z"/>';
    if (kind === 'full') lit = '<circle cx="7" cy="7" r="5.6"/>';
    return `<svg viewBox="0 0 14 14"${flip ? ' style="transform:scaleX(-1)"' : ''}>` +
      '<circle cx="7" cy="7" r="5.6" fill="none" stroke="currentColor" stroke-width=".9"/>' +
      `<g fill="currentColor">${lit}</g></svg>`;
  };
  $('#phases').innerHTML = [
    phaseSvg('new'), phaseSvg('crescent'), phaseSvg('half'), phaseSvg('full'),
    phaseSvg('half', true), phaseSvg('crescent', true), phaseSvg('new'),
  ].join('');

  const folded = $('#folded');
  const letter = $('#letter');
  let unfolding = false;
  $('#unfold').addEventListener('click', () => {
    if (unfolding) return;
    unfolding = true;
    const done = () => {
      folded.hidden = true;
      letter.hidden = false;
      $('#backToMoon').hidden = false;
      $('.letter__inner', letter).scrollTop = 0;
      $('#letterTitle').focus({ preventScroll: true });
    };
    if (reducedMotion()) { done(); return; }
    folded.classList.add('is-opening');
    setTimeout(done, 1500);
  });
})();
