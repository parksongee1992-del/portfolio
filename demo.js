// 기능 데모: 커서가 움직이며 화면을 단계별로 보여 준다
(() => {
  // [단계, 머무는 시간(ms), 커서가 갈 곳, 누르기, 진행률(통과, 실패)]
  const DEMOS = {
    tc: [
      [0, 1900, '.t-up', 1, 0, 0], [0, 1700, null, 0, 0, 0], [0, 2500, '.t-gen', 1, 0, 0],
      [1, 3000, null, 0, 0, 0],
      [2, 1600, '.t-assign', 1, 0, 0], [2, 3000, '.t-r5', 1, 0, 0], [2, 1800, null, 0, 0, 0],
      [3, 1500, '.t-res', 1, 0, 0], [3, 1500, '.t-pass', 1, 0, 0], [3, 900, null, 0, 20, 0], [3, 1200, null, 0, 80, 0], [3, 2300, '.t-tab', 1, 80, 20],
      [4, 3400, '.t-re', 1, 80, 20], [4, 5000, null, 0, 100, 0]
    ],
    work: [
      [0, 1900, '.w-title', 1], [0, 2900, '.w-add', 1],
      [1, 2900, '.w-n1', 1],
      [2, 2300, '.w-n2', 1], [2, 2600, '.w-rep', 1],
      [3, 3800, '.w-fix', 1], [3, 2300, '.w-home', 1],
      [4, 5000, null, 0]
    ],
    p01: [
      [0, 2000, '.a-f', 1], [0, 2100, '.a-p2 .xb', 1], [1, 2200, '.jstep:not(.off) .s-nx', 1], [1, 1900, '.s-ty', 1], [1, 1900, '.jstep:not(.off) .s-nx', 1],
      [1, 1900, '.s-us', 1], [1, 1900, '.jstep:not(.off) .s-nx', 1], [2, 2200, '.s-rq', 1], [2, 2000, '.jstep:not(.off) .s-nx', 1],
      [3, 2000, '.s-pay', 1], [3, 1900, '.jstep:not(.off) .s-nx', 1], [3, 2400, '.jstep:not(.off) .s-nx', 1], [3, 2200, '.s-my', 1], [4, 2400, '.s-op', 1], [4, 5000, null, 0]
    ],
    care: [
      [0, 2300, '.s-p1', 1], [0, 2000, '.s-ex', 1], [0, 2400, '.dv:not(.off) .s-ln u', 1],
      [1, 1900, '.dv:not(.off) .s-pk', 1], [1, 2300, '.s-p2', 1], [1, 2200, '.dv:not(.off) .s-ln u', 1],
      [2, 1900, '.dv:not(.off) .s-pk', 1], [2, 2600, '.s-ls', 1], [2, 2200, '.s-rs', 1], [2, 2300, '.dv:not(.off) .s-ln u', 1],
      [3, 1900, '.dv:not(.off) .s-pk', 1], [3, 2500, '.s-ch', 1], [3, 5000, null, 0]
    ],
    cup: [
      [0, 2600, '.s-go', 1], [1, 2300, '.s-o2', 1], [1, 2000, '.s-pk', 1], [2, 2800, '.s-ok', 1], [3, 2800, '.s-us', 1], [4, 2300, '.s-bc', 1], [4, 5000, null, 0]
    ],
    promo: [
      [0, 2200, '.s-d2', 1], [0, 1900, '.s-m2', 1], [1, 2600, '.s-sv', 1], [2, 3000, '.s-rw', 1], [3, 2000, '.s-stp', 1], [3, 2500, '.s-cf', 1], [4, 5000, null, 0]
    ],
    aldot: [
      [0, 2800, '.s-wg', 1], [1, 2800, '.s-rm', 1], [2, 2800, '.s-rf', 1], [2, 2600, null, 0], [3, 2800, '.s-ps', 1], [4, 5000, null, 0]
    ],
    p02: [
      [0, 2600, '.s-ota', 1], [1, 2600, null, 0], [1, 2200, '.s-ck', 1], [1, 2100, '.s-up', 1], [1, 2600, null, 0],
      [2, 2200, '.s-f', 1], [2, 2600, '.s-st .ubtn', 1], [3, 2000, '.s-dy', 1], [3, 2000, '.s-tm', 1], [3, 2000, '.s-ok', 1], [3, 2400, null, 0], [4, 5000, null, 0]
    ],
    p03: [
      [0, 2400, '.k-today', 1], [1, 2400, '.k-s1', 1], [2, 2500, '.k-ans', 1], [2, 1800, null, 0],
      [3, 2400, '.kh:nth-child(4) .k-s2', 1], [3, 2000, null, 0], [4, 5000, null, 0]
    ],
    p04: [
      [0, 1900, '.g-l', 1], [0, 1900, '.g-r', 1], [1, 3000, null, 0], [2, 3200, null, 0], [3, 3000, null, 0], [4, 5000, null, 0]
    ]
  };
  document.querySelectorAll('#deck .demo').forEach(root => {
    const slide = root.closest('.slide'), app = root.querySelector('.dapp'), cursor = root.querySelector('.dcur');
    const BEATS = DEMOS[root.dataset.demo];
    const LAST = BEATS.length - 1, segs = [...slide.querySelectorAll('.dseg')], playBtn = slide.querySelector('.dplay');
    const reduce = matchMedia('(prefers-reduced-motion:reduce)');
    let b = LAST, t = 0, playing = false, moved = false, clicked = false, timer = null, prev = 0;

    const show = n => {
      b = n; t = 0; moved = clicked = false;
      root.querySelectorAll('[data-from],[data-to]').forEach(e => e.classList.toggle('off', n < +(e.dataset.from || 0) || n > +(e.dataset.to || LAST)));
      slide.querySelectorAll('[data-on]').forEach(e => e.classList.toggle('hit', n >= +e.dataset.on && n <= +(e.dataset.until || LAST)));
      slide.querySelectorAll('.dstep').forEach((e, i) => e.classList.toggle('off', i !== BEATS[n][0]));
      root.style.setProperty('--ok', (BEATS[n][4] || 0) + '%');
      root.style.setProperty('--ng', (BEATS[n][5] || 0) + '%');
      paint();
    };
    const paint = () => segs.forEach((s, i) => {
      const own = BEATS.map((x, j) => [x, j]).filter(([x]) => x[0] === i), sum = own.reduce((a, [x]) => a + x[1], 0);
      const done = own.reduce((a, [x, j]) => a + (j < b ? x[1] : j === b ? Math.min(t, x[1]) : 0), 0);
      s.firstElementChild.style.transform = 'scaleX(' + done / sum + ')';
      s.setAttribute('aria-current', BEATS[b][0] === i ? 'step' : 'false');
    });
    const aim = sel => {
      const el = app.querySelector(sel); if (!el) return;
      const a = app.getBoundingClientRect(), r = el.getBoundingClientRect(), k = a.width / app.offsetWidth || 1;
      cursor.style.transform = 'translate(' + ((r.left - a.left + r.width * .6) / k) + 'px,' + ((r.top - a.top + r.height * .55) / k) + 'px)';
    };
    const tick = () => {
      const now = performance.now(), d = Math.min(200, now - prev); prev = now;
      if (document.body.classList.contains('grid')) return;
      t += d;
      const [, dur, sel, click] = BEATS[b];
      if (sel && !moved && t > dur - 1250) { moved = true; aim(sel); }
      if (click && !clicked && t > dur - 300) {
        clicked = true; cursor.classList.remove('tap'); void cursor.offsetWidth; cursor.classList.add('tap');
        app.querySelector(sel).classList.add('press'); setTimeout(() => app.querySelectorAll('.press').forEach(e => e.classList.remove('press')), 320);
      }
      if (t >= dur) show(b === LAST ? 0 : b + 1); else paint();
    };
    const play = on => {
      playing = on; clearInterval(timer);
      root.classList.toggle('live', on || b !== LAST);
      playBtn.classList.toggle('paused', !on);
      if (on) { prev = performance.now(); timer = setInterval(tick, 40); }
    };
    const start = () => { cursor.style.transform = ''; show(0); play(true); };
    const stop = () => { play(false); show(LAST); root.classList.remove('live'); };

    playBtn.onclick = () => { if (playing) play(false); else if (b === LAST) start(); else play(true); };
    slide.querySelector('.dagain').onclick = start;
    segs.forEach((s, i) => { s.onclick = () => { show(BEATS.findIndex(x => x[0] === i)); play(true); }; });
    slide.querySelector('.dctl').addEventListener('keydown', e => { if (e.key === ' ' || e.key === 'Enter') e.stopPropagation(); });

    let on = false;
    const sync = () => { const now = slide.classList.contains('on'); if (now === on) return; on = now; if (on && !reduce.matches) start(); else stop(); };
    new MutationObserver(sync).observe(slide, { attributes: true, attributeFilter: ['class'] });
    addEventListener('beforeprint', stop);
    addEventListener('afterprint', () => { if (on && !reduce.matches) start(); });
    root.demo = { seek: n => { play(false); root.classList.add('live'); show(n); const s = BEATS[n][2]; if (s) aim(s); }, beats: LAST + 1 };
    stop(); sync();
  });
})();
