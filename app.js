(() => {
  const deck = document.getElementById('deck');
  const slides = [...deck.querySelectorAll(':scope > .slide')];
  const thumbs = document.getElementById('thumbs');
  const cur = document.getElementById('cur');
  document.getElementById('tot').textContent = slides.length;
  let idx = 0;

  // thumbnails: scaled clones of each slide
  slides.forEach((s, i) => {
    const b = document.createElement('button');
    b.className = 'thumb';
    b.innerHTML = '<div class="mini"></div><div class="cap"><i>' + String(i + 1).padStart(2, '0') + '</i>' + '<span class="t"></span></div>';
    const c = s.cloneNode(true); c.inert = true;
    c.classList.add('on');
    c.removeAttribute('id');
    b.firstChild.appendChild(c);
    b.onclick = () => { go(i); if (innerWidth <= 900) document.body.classList.remove('sideopen'); };
    thumbs.appendChild(b);
  });
  const fitThumbs = () => thumbs.querySelectorAll('.mini').forEach(m => {
    m.firstChild.style.transform = 'scale(' + m.clientWidth / 1600 + ')';
  });

  // 확대 / 축소: 50%, 75%, 쪽 맞춤, 폭 맞춤, 125%, 150%, 200% (쪽 맞춤 기준)
  const ZL = { ko: ['50%', '75%', '쪽 맞춤', '폭 맞춤', '125%', '150%', '200%'], en: ['50%', '75%', 'Fit page', 'Fit width', '125%', '150%', '200%'] };
  const FIT = 2;
  let zoom = FIT, k = 1;
  const pan = { x: 0, y: 0 };
  const st = document.getElementById('stage');
  const isFs = () => !!document.fullscreenElement;
  const area = () => {
    if (isFs()) return { pad: 0, w: innerWidth, h: innerHeight };
    const pad = innerWidth <= 900 ? 16 : 56;
    return { pad, w: st.clientWidth - pad * 2, h: st.clientHeight - 110 };
  };
  const scaleOf = z => {
    const a = area(), page = Math.min(a.w / 1600, a.h / 900), width = a.w / 1600;
    return [page * .5, page * .75, page, width, width * 1.25, width * 1.5, width * 2][z];
  };
  const clampPan = () => {
    const a = area(), mx = Math.max(0, (1600 * k - a.w) / 2) + Math.max(0, (a.w - 1600 * k) / 2) * (hand ? 1 : 0),
      my = Math.max(0, (900 * k - a.h) / 2 + (isFs() ? 0 : 40)) + Math.max(0, (a.h - 900 * k) / 2) * (hand ? 1 : 0);
    pan.x = Math.max(-mx, Math.min(mx, pan.x));
    pan.y = Math.max(-my, Math.min(my, pan.y));
  };
  function fit() {
    fitThumbs();
    if (document.body.classList.contains('grid')) return;
    k = scaleOf(zoom);
    clampPan();
    B.classList.toggle('zoomed', zoom > FIT);
    deck.style.transform = 'translate(-50%,-50%) translate(' + pan.x + 'px,' + pan.y + 'px) scale(' + k + ')';
    document.getElementById('zOut').disabled = zoom <= 0;
    document.getElementById('zIn').disabled = zoom >= ZL.ko.length - 1;
  }
  const toTop = () => { const a = area(); pan.x = 0; pan.y = Math.max(0, (900 * k - a.h) / 2 + (isFs() ? 0 : 40)); };
  function setZoom(z) {
    zoom = Math.max(0, Math.min(ZL.ko.length - 1, z));
    document.getElementById('zl').textContent = ZL[lang][zoom];
    k = scaleOf(zoom);
    if (zoom > FIT && !hand) setHand(true);
    if (zoom <= FIT && hand && !handPinned) setHand(false);
    toTop();
    fit();
  }
  // 손 도구: 드래그로 화면 이동
  let hand = false, handPinned = false, drag = null;
  function setHand(on, pinned) {
    hand = on;
    if (pinned !== undefined) handPinned = on && pinned;
    B.classList.toggle('hand', on);
    document.getElementById('tHand').classList.toggle('on', on);
  }
  st.addEventListener('pointerdown', e => {
    if (!hand || B.classList.contains('grid') || e.button !== 0) return;
    drag = { x: e.clientX, y: e.clientY, px: pan.x, py: pan.y, moved: false };
    st.setPointerCapture(e.pointerId);
    B.classList.add('dragging');
  });
  st.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (Math.abs(dx) + Math.abs(dy) > 3) drag.moved = true;
    pan.x = drag.px + dx; pan.y = drag.py + dy;
    fit();
  });
  const endDrag = () => { if (!drag) return; const m = drag.moved; drag = null; B.classList.remove('dragging'); if (m) { st.addEventListener('click', ev => { ev.stopPropagation(); ev.preventDefault(); }, { capture: true, once: true }); } };
  st.addEventListener('pointerup', endDrag);
  st.addEventListener('pointercancel', endDrag);
  st.addEventListener('dblclick', () => { if (hand) { toTop(); pan.y = 0; fit(); } });
  // 휠: Ctrl/⌘ + 휠은 확대/축소, 확대 중에는 휠로 이동
  st.addEventListener('wheel', e => {
    if (B.classList.contains('grid')) return;
    if (e.ctrlKey || e.metaKey) { e.preventDefault(); if (Math.abs(e.deltaY) > 2) setZoom(zoom + (e.deltaY < 0 ? 1 : -1)); return; }
    if (zoom > FIT || hand) { e.preventDefault(); pan.x -= e.deltaX; pan.y -= e.deltaY; fit(); }
  }, { passive: false });



  // ===== 그래픽 효과 =====
  const FX = '.careers>*,.index>li,.cards3>*,.stats>*,.flows>.flow,.cards2>*,.cards4>*,.p2grid>*,.choices>*,.sols>*,.timeline>li,.prevs>*,.wtgrid>*,.steps>li,.voices>*,.journey,.decs>*,.applist>li,.quad>*,.causes>*,.wtshot,.chart,.bar,.punch,.pillbig';
  slides.forEach(s => s.querySelectorAll(FX).forEach((el, i) => { el.classList.add('fx'); el.style.setProperty('--i', i); }));
  // 숫자 카운트업
  const NUM = '.index .num,.pnums span,.tobe .big,.bar b,.tn span,.cnum span,.wtgrid .scard>b';
  const RE = /^([+−\-]?)(\d[\d,]*(?:\.\d+)?)(.*)$/s;
  let runId = 0;
  function countUp(slide) {
    const my = ++runId;
    if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    slide.querySelectorAll(NUM).forEach(el => {
      const w = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
      const tn = w.nextNode();
      if (!tn) return;
      const m = tn.nodeValue.trim().match(RE);
      if (!m || /[\d→]/.test(m[3]) || el.textContent.includes('→')) return;
      const final = tn.nodeValue, raw = m[2], target = parseFloat(raw.replace(/,/g, ''));
      if (!(target > 0)) return;
      const dec = (raw.split('.')[1] || '').length, comma = raw.includes(',');
      const fmt = v => { let t = v.toFixed(dec); if (comma) t = Number(t).toLocaleString('en-US', { minimumFractionDigits: dec, maximumFractionDigits: dec }); return m[1] + t + m[3]; };
      el.classList.add('counting');
      tn.nodeValue = fmt(0);
      const t0 = performance.now() + 380, dur = 950;
      const step = now => {
        if (my !== runId || !tn.isConnected) { tn.nodeValue = final; el.classList.remove('counting'); return; }
        const k = Math.min(1, Math.max(0, (now - t0) / dur));
        tn.nodeValue = k >= 1 ? final : fmt(target * (1 - Math.pow(1 - k, 3)));
        if (k < 1) requestAnimationFrame(step); else el.classList.remove('counting');
      };
      requestAnimationFrame(step);
    });
  }
  // 진행선
  const prog = document.createElement('div');
  prog.className = 'progress'; prog.innerHTML = '<i></i>';
  document.body.appendChild(prog);
  // 클릭 링
  document.addEventListener('pointerdown', e => {
    if (!e.target.closest('.toolbar button,.thumb,.toolbar input')) return;
    const r = document.createElement('span');
    r.className = 'ring'; r.style.left = e.clientX + 'px'; r.style.top = e.clientY + 'px';
    document.body.appendChild(r);
    r.addEventListener('animationend', () => r.remove());
  });

  function go(i) {
    idx = Math.max(0, Math.min(slides.length - 1, i));
    slides.forEach((s, j) => s.classList.toggle('on', j === idx));
    thumbs.querySelectorAll('.thumb').forEach((t, j) => t.classList.toggle('on', j === idx));
    const t = thumbs.children[idx];
    if (t) t.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    if (document.activeElement !== cur) cur.value = idx + 1;
    prog.firstChild.style.transform = 'scaleX(' + (idx + 1) / slides.length + ')';
    if (!B.classList.contains('grid')) countUp(slides[idx]);
    document.getElementById('prev').disabled = idx <= 0;
    document.getElementById('next').disabled = idx >= slides.length - 1;
    const h = '#p' + (idx + 1);
    if (location.hash !== h) history.replaceState(null, '', h);
    if (zoom > FIT) { toTop(); fit(); }
  }

  const B = document.body;
  document.getElementById('prev').onclick = () => go(idx - 1);
  document.getElementById('next').onclick = () => go(idx + 1);
  const side = () => {
    if (innerWidth <= 900) B.classList.toggle('sideopen');
    else B.classList.toggle('noside');
    document.getElementById('tSide').classList.toggle('on');
    setTimeout(fit, 260);
  };
  document.getElementById('tSide').onclick = side;
  document.getElementById('sideClose').onclick = side;
  const grid = on => {
    B.classList.toggle('grid', on);
    document.getElementById('tGrid').classList.toggle('on', on);
    if (on) { slides[idx].scrollIntoView({ block: 'center' }); } else fit();
  };
  document.getElementById('tGrid').onclick = () => grid(!B.classList.contains('grid'));
  document.getElementById('zIn').onclick = () => setZoom(zoom + 1);
  document.getElementById('zOut').onclick = () => setZoom(zoom - 1);
  document.getElementById('zl').onclick = () => setZoom(FIT);
  document.getElementById('tHand').onclick = () => { setHand(!hand, true); if (!hand) { pan.x = 0; toTop(); } fit(); };
  document.getElementById('shade').onclick = side;

  // ===== 목록, 단계 탭 이동 =====
  const byTitle = t => slides.findIndex(s => s.dataset.title === t);
  slides.forEach(s => s.querySelectorAll('[data-go]').forEach(li => {
    const to = byTitle(li.dataset.go);
    if (to < 0) return;
    li.classList.add('golink');
    const jump = e => { if (B.classList.contains('grid')) return; e.stopPropagation(); go(to); };
    li.addEventListener('click', jump);
    li.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); jump(e); } });
  }));
  const activeTab = s => { const n = s.querySelector(':scope > .tabs'); return n ? [...n.children].findIndex(x => x.classList.contains('on')) : -1; };
  slides.forEach(s => {
    const nav = s.querySelector(':scope > .tabs');
    if (!nav) return;
    const group = slides.filter(o => o.dataset.sec === s.dataset.sec && o.querySelector(':scope > .tabs'));
    [...nav.children].forEach((sp, t) => {
      const target = group.find(o => o.querySelector(':scope > .tabs').children[t].classList.contains('on'));
      if (!target) { sp.classList.add('off'); return; }
      const to = slides.indexOf(target);
      sp.classList.add('tablink'); sp.setAttribute('role', 'link'); sp.tabIndex = 0;
      const jump = e => { if (B.classList.contains('grid')) return; e.stopPropagation(); go(to); };
      sp.addEventListener('click', jump);
      sp.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); jump(e); } });
    });
  });
  // 쪽 번호 입력
  cur.onfocus = () => cur.select();
  cur.onblur = () => { const x = Number(cur.value); if (Number.isInteger(x) && x > 0) go(x - 1); else cur.value = idx + 1; };
  cur.onkeydown = e => { if (e.key === 'Enter') cur.blur(); if (e.key === 'Escape') { cur.value = idx + 1; cur.blur(); } e.stopPropagation(); };
  // 목차 키보드 이동
  thumbs.addEventListener('keydown', e => {
    const t = { ArrowDown: idx + 1, ArrowUp: idx - 1 }[e.key];
    if (t === undefined) return;
    e.preventDefault(); e.stopPropagation(); go(t); thumbs.children[idx].focus({ preventScroll: true });
  });
  slides.forEach((s, i) => s.addEventListener('click', () => {
    if (B.classList.contains('grid')) { B.classList.remove('grid'); document.getElementById('tGrid').classList.remove('on'); go(i); fit(); }
  }));
  // 인쇄: 늦게 불러오는 이미지까지 받은 뒤 슬라이드만 출력
  const eager = () => Promise.all([...deck.querySelectorAll('img')].map(im => { im.loading = 'eager'; return im.decode().catch(() => {}); }));
  document.getElementById('tPrint').onclick = () => eager().then(() => print());
  addEventListener('load', () => setTimeout(eager, 1500));
  document.getElementById('tFull').onclick = () =>
    document.fullscreenElement ? document.exitFullscreen() : document.documentElement.requestFullscreen();

  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    if (e.key === 'g' || e.key === 'G') { grid(!B.classList.contains('grid')); return; }
    if (e.key === 'Escape') { if (B.classList.contains('grid')) grid(false); else if (B.classList.contains('sideopen')) side(); else if (zoom !== FIT || hand) { setHand(false, false); setZoom(FIT); } return; }
    if (e.key === '+' || e.key === '=') { setZoom(zoom + 1); return; }
    if (e.key === '-' || e.key === '_') { setZoom(zoom - 1); return; }
    if (e.key === '0') { setZoom(FIT); return; }
    if (e.key === 'h' || e.key === 'H') { document.getElementById('tHand').click(); return; }
    if (e.key === 'f' || e.key === 'F') { document.getElementById('tFull').click(); return; }
    if (B.classList.contains('grid')) return;
    if (['ArrowRight', 'PageDown', ' '].includes(e.key)) { e.preventDefault(); go(idx + 1); }
    if (['ArrowLeft', 'PageUp'].includes(e.key)) { e.preventDefault(); go(idx - 1); }
    if (e.key === 'Home') go(0);
    if (e.key === 'End') go(slides.length - 1);
    if (e.key === 'l' || e.key === 'L') setLang(lang === 'en' ? 'ko' : 'en');
  });
  let tx = null;
  addEventListener('touchstart', e => tx = e.touches[0].clientX, { passive: true });
  addEventListener('touchend', e => {
    if (tx === null || hand || zoom > FIT || B.classList.contains('grid')) { tx = null; return; }
    const d = e.changedTouches[0].clientX - tx;
    if (Math.abs(d) > 50) go(idx + (d < 0 ? 1 : -1));
    tx = null;
  });

  // ---- 한영 전환 ----
  let lang = new URLSearchParams(location.search).get('lang') || localStorage.getItem('pf-lang') || 'ko';
  function setLang(l) {
    lang = l === 'en' ? 'en' : 'ko';
    document.documentElement.lang = lang;
    B.classList.toggle('en', lang === 'en');
    document.querySelectorAll('[data-en]').forEach(el => {
      if (el.dataset.ko === undefined) el.dataset.ko = el.innerHTML;
      el.innerHTML = lang === 'en' ? el.dataset.en : el.dataset.ko;
    });
    document.querySelectorAll('[data-en-title]').forEach(el => {
      if (el.dataset.koTitle === undefined) el.dataset.koTitle = el.title;
      el.title = lang === 'en' ? el.dataset.enTitle : el.dataset.koTitle;
    });
    thumbs.querySelectorAll('.thumb').forEach((t, i) => {
      const s = slides[i];
      [...t.querySelectorAll('.t')].pop().textContent = (lang === 'en' && s.dataset.titleEn) || s.dataset.title || '';
    });
    document.title = lang === 'en' ? 'Songee Park | Service Planner PM Portfolio' : '박송이 포트폴리오 | 서비스 기획 PM';
    document.getElementById('zl').textContent = ZL[lang][zoom];
    cur.setAttribute('aria-label', lang === 'en' ? 'Page number' : '쪽 번호');
    localStorage.setItem('pf-lang', lang);
  }
  document.getElementById('tLang').onclick = () => setLang(lang === 'en' ? 'ko' : 'en');
  setLang(lang);
  addEventListener('resize', fit);
  if (innerWidth <= 900) { B.classList.add('noside'); document.getElementById('tSide').classList.remove('on'); }
  fit();
  const hashnum = () => (parseInt(location.hash.replace(/^#(?:p|page=)?/, ''), 10) || 1) - 1;
  go(hashnum());
  addEventListener('hashchange', () => go(hashnum()));
  // 전체 화면: 목차, 도구 막대 없이 슬라이드만. 클릭하면 다음 장
  document.addEventListener('fullscreenchange', () => {
    const on = isFs();
    B.classList.toggle('fs', on);
    if (on && B.classList.contains('grid')) grid(false);
    if (on) { setHand(false, false); setZoom(FIT); }
    pan.x = pan.y = 0;
    fit();
    setTimeout(fit, 300);
  });
  st.addEventListener('click', e => {
    if (!isFs() || hand || B.classList.contains('grid') || e.target.closest('a,button,[data-go],.tablink')) return;
    go(idx + 1);
  });
  addEventListener('afterprint', fit);
  // 툴바: 마우스가 멈추면 흐리게
  const bar = document.getElementById('toolbar');
  let idle;
  const wake = () => { bar.classList.remove('idle'); clearTimeout(idle); if (matchMedia('(hover:hover)').matches) idle = setTimeout(() => { if (!bar.matches(':hover,:focus-within')) bar.classList.add('idle'); }, 2500); };
  ['pointermove', 'pointerdown', 'wheel', 'keydown'].forEach(t => addEventListener(t, wake, { passive: true, capture: true }));
  wake();
  document.fonts && document.fonts.ready.then(fit);
})();
