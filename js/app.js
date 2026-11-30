/* 2022 개정 교육과정 — 초등학교 핵심 요약 · interactions */
(function () {
  'use strict';
  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const ICON = {
    chev: `<svg stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 24 24" aria-hidden="true" focusable="false" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path fill="none" d="M0 0h24v24H0z"></path><path d="M16.59 8.59 12 13.17 7.41 8.59 6 10l6 6 6-6z"></path></svg>`,
    check: `<svg stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 24 24" aria-hidden="true" focusable="false" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path fill="none" d="M0 0h24v24H0z"></path><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2m-2 15-5-5 1.41-1.41L10 14.17l7.59-7.59L19 8z"></path></svg>`,
    clock: `<svg stroke="currentColor" fill="currentColor" stroke-width="0" viewBox="0 0 24 24" aria-hidden="true" focusable="false" height="1em" width="1em" xmlns="http://www.w3.org/2000/svg"><path fill="none" d="M0 0h24v24H0z"></path><path d="M11.99 2C6.47 2 2 6.48 2 12s4.47 10 9.99 10C17.52 22 22 17.52 22 12S17.52 2 11.99 2M12 20c-4.42 0-8-3.58-8-8s3.58-8 8-8 8 3.58 8 8-3.58 8-8 8"></path><path d="M12.5 7H11v6l5.25 3.15.75-1.23-4.5-2.67z"></path></svg>`,
  };

  /* ---------- scroll progress + nav state ---------- */
  const bar = $('#progressBar');
  const nav = $('.nav');
  const navLinks = $$('#navLinks a');
  const sections = navLinks.map(a => $(a.getAttribute('href'))).filter(Boolean);
  function onScroll() {
    const h = document.documentElement;
    const p = h.scrollTop / Math.max(1, h.scrollHeight - h.clientHeight);
    bar.style.width = (p * 100).toFixed(2) + '%';
    nav.classList.toggle('is-scrolled', h.scrollTop > 10);
    let current = null;
    sections.forEach(s => { if (s.getBoundingClientRect().top < 140) current = s.id; });
    navLinks.forEach(a => a.classList.toggle('is-current', a.getAttribute('href') === '#' + current));
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  const toggle = $('#navToggle');
  toggle.addEventListener('click', () => {
    const open = $('#navLinks').classList.toggle('is-open');
    toggle.setAttribute('aria-expanded', String(open));
  });
  navLinks.forEach(a => a.addEventListener('click', () => {
    $('#navLinks').classList.remove('is-open');
    toggle.setAttribute('aria-expanded', 'false');
  }));

  /* ---------- reveal on scroll (fade in + slide up, stagger 100ms) ---------- */
  function setupReveal(root = document) {
    const items = $$('.reveal:not(.is-in)', root);
    if (reduceMotion || !('IntersectionObserver' in window)) { items.forEach(el => el.classList.add('is-in')); return; }
    const groups = new Map();
    items.forEach(el => {
      const g = el.parentElement;
      const i = groups.get(g) || 0; groups.set(g, i + 1);
      el.style.setProperty('--d', Math.min(i, 6) * 100 + 'ms');
    });
    const io = new IntersectionObserver(entries => {
      entries.forEach(e => { if (e.isIntersecting) { e.target.classList.add('is-in'); io.unobserve(e.target); } });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(el => io.observe(el));
  }

  /* ---------- rollout status (by today's date) ---------- */
  const today = new Date();
  let done = 0;
  $$('.rollout-card').forEach(card => {
    const d = new Date(card.dataset.date + 'T00:00:00');
    const ok = today >= d;
    if (ok) done++;
    card.classList.add(ok ? 'is-done' : 'is-pending');
    $('.state', card).innerHTML = ok ? ICON.check + ' 적용 중' : ICON.clock + ' 적용 예정';
  });
  $('#rolloutStatus').textContent = done === 3 ? '현재 전 학년 적용 중' : `현재 ${done}개 학년군 적용`;

  /* ---------- video + chapters ---------- */
  const video = $('#video-player');
  const chapterBtns = $$('#chapters button');
  const times = chapterBtns.map(b => parseFloat(b.dataset.t));
  chapterBtns.forEach(b => { const f = document.createElement('span'); f.className = 'fill'; b.appendChild(f); });
  chapterBtns.forEach(b => b.addEventListener('click', () => {
    video.currentTime = parseFloat(b.dataset.t) + 0.05;
    video.play().catch(() => {});
  }));
  function syncChapters() {
    const t = video.currentTime;
    const end = isFinite(video.duration) ? video.duration : 34.8;
    chapterBtns.forEach((b, i) => {
      const s = times[i], e = i + 1 < times.length ? times[i + 1] : end;
      const cur = t >= s && t < e;
      b.classList.toggle('is-current', cur);
      b.setAttribute('aria-current', cur ? 'true' : 'false');
      const pct = t >= e ? 100 : t <= s ? 0 : ((t - s) / (e - s)) * 100;
      b.querySelector('.fill').style.width = pct + '%';
    });
  }
  video.addEventListener('timeupdate', syncChapters);
  video.addEventListener('seeked', syncChapters);
  syncChapters();
  $$('[data-play]').forEach(el => el.addEventListener('click', e => {
    e.preventDefault();
    $('#video').scrollIntoView({ behavior: reduceMotion ? 'auto' : 'smooth' });
    setTimeout(() => video.play().catch(() => {}), reduceMotion ? 0 : 600);
  }));

  /* ---------- competencies ---------- */
  $$('.comp').forEach(c => c.addEventListener('click', () => {
    c.setAttribute('aria-expanded', String(c.getAttribute('aria-expanded') !== 'true'));
  }));

  /* ---------- 7 changes ---------- */
  const CHANGES = [
    ['신설', '학교자율시간', '3~6학년 교과·창체 시수에서 학기별 1주 수업 시간 확보 (3~4학년 최대 약 58h, 5~6학년 최대 약 64h)', '새로운 ‘과목’ 또는 ‘활동’ 개설 가능 (시·도 지침 준수)'],
    ['확대', '영역 간 시수 증감', '교과(군)별 및 창의적 체험활동의 20% 범위 내 영역 간 시수 이동·증감 허용 (1~2학년 약 47h, 3~6학년 약 40h)', '체육·예술(음악/미술) 감축 불가'],
    ['신설', '진로연계교육', '입학 초기(1학년) 및 상급 학년(군)·중학교 진학 전 학기 일부 시간 활용', '1학년 적응 연계, 고학년 중학교 준비·진로 탐색'],
    ['강화', '정보교육', '5~6학년 실과 정보영역(17h) + 학교자율시간 등 활용하여 34시간 이상 편성·운영', '디지털 소양·컴퓨팅 사고력 연계'],
    ['개편', '1~2학년 안전교육', '창체 ‘안전한 생활’(64h) 삭제 → 통합교과로 이동 (바른 +16h, 슬기 +32h, 즐거운 +16h)', '통합교과 64h 포함 교과·창체 연계 운영'],
    ['개편', '입학 초기 적응·한글', '입학 초기 적응(68h → 34h) 조정, 나머지 34h를 1~2학년 국어로 이동', '1~2학년 국어 448h → 482h (한글 해득 강화)'],
    ['신설', '저학년 신체 활동', '1~2학년 ‘즐거운 생활’ 신체 활동 성취기준 강화 및 실내·외 놀이 기회 충분 제공 명시', '저학년 놀이·신체 활동 여건 확보'],
  ];
  const list = $('#changeList');
  list.innerHTML = CHANGES.map(([tag, title, body, point], i) => {
    const n = String(i + 1).padStart(2, '0');
    return `<article class="change card reveal" data-tag="${tag}" data-open="false">
      <button type="button" aria-expanded="false" aria-controls="chg-${n}">
        <span class="badge">${n}</span><span class="tag tag-${tag}">${tag}</span>
        <h3>${title}</h3><span class="chev">${ICON.chev}</span>
      </button>
      <div class="change-body" id="chg-${n}"><div><dl>
        <div><dt>핵심 변경 내용</dt><dd>${body}</dd></div>
        <div class="point"><dt>현장 적용 포인트</dt><dd>${point}</dd></div>
      </dl></div></div>
    </article>`;
  }).join('');
  const setOpen = (card, open) => {
    card.dataset.open = String(open);
    card.querySelector('button').setAttribute('aria-expanded', String(open));
  };
  $$('.change', list).forEach(card => card.querySelector('button').addEventListener('click', () => setOpen(card, card.dataset.open !== 'true')));
  $$('.filter').forEach(f => f.addEventListener('click', () => {
    $$('.filter').forEach(x => { x.classList.toggle('is-active', x === f); x.setAttribute('aria-pressed', String(x === f)); });
    const v = f.dataset.filter;
    $$('.change', list).forEach(c => c.classList.toggle('is-hidden', v !== 'all' && c.dataset.tag !== v));
  }));
  const expandAll = $('#expandAll');
  expandAll.addEventListener('click', () => {
    const open = expandAll.textContent.includes('펼치기');
    $$('.change', list).forEach(c => setOpen(c, open));
    expandAll.textContent = open ? '모두 접기' : '모두 펼치기';
  });

  /* ---------- hours chart ---------- */
  const MAX = 500;
  const HOURS = {
    g12: {
      title: '1~2학년 교과(군)별 시수 — 2015 대비 2022', compare: true,
      rows: [['국어', 448, 482], ['수학', 256, 256], ['바른 생활', 128, 144], ['슬기로운 생활', 192, 224], ['즐거운 생활', 384, 400], ['창의적 체험활동', 336, 238]],
      stats: [['교과(군) 소계', 1506, '2015년 1,408 → +98'], ['창의적 체험활동', 238, '2015년 336 → −98'], ['총 수업 시간 수 (최소)', 1744, '2015년과 동일']],
    },
    g34: {
      title: '3~4학년 교과(군)별 시수 (2022, 유지)', compare: false,
      rows: [['국어', 408], ['사회/도덕', 272], ['수학', 272], ['과학/실과', 204], ['체육', 204], ['예술(음악/미술)', 272], ['영어', 136], ['창의적 체험활동', 204]],
      stats: [['교과(군) 소계', 1768, '2015 대비 유지'], ['창의적 체험활동', 204, '2015 대비 유지'], ['총 수업 시간 수 (최소)', 1972, '2015 대비 유지']],
    },
    g56: {
      title: '5~6학년 교과(군)별 시수 (2022, 유지)', compare: false,
      rows: [['국어', 408], ['사회/도덕', 272], ['수학', 272], ['과학/실과', 340, null, '정보 34h 이상'], ['체육', 204], ['예술(음악/미술)', 272], ['영어', 204], ['창의적 체험활동', 204]],
      stats: [['교과(군) 소계', 1972, '2015 대비 유지'], ['창의적 체험활동', 204, '2015 대비 유지'], ['총 수업 시간 수 (최소)', 2176, '2015 대비 유지']],
    },
  };
  const chart = $('#chart'), tableView = $('#tableView'), tip = $('#tooltip'), card = $('.chart-card');
  const fmt = n => n.toLocaleString('ko-KR');
  let grade = 'g12';

  function countUp(el, to) {
    if (reduceMotion) { el.textContent = fmt(to); return; }
    const t0 = performance.now(), dur = 700;
    const step = now => {
      const p = Math.min(1, (now - t0) / dur), e = 1 - Math.pow(1 - p, 3);
      el.textContent = fmt(Math.round(to * e));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function render() {
    const d = HOURS[grade];
    $('#chartTitle').textContent = d.title;
    $('#legend').innerHTML = d.compare
      ? `<span><i style="background:var(--color-series-2015)"></i>2015 개정</span><span><i style="background:var(--color-primary)"></i>2022 개정</span>`
      : '';
    $('#statRow').innerHTML = d.stats.map(([k, v, note], i) =>
      `<div class="stat${i === 2 ? ' dark' : ''}"><p class="k">${k}</p><p class="v"><span data-v="${v}">0</span><small>시간</small></p><p class="d">${note}</p></div>`).join('');
    $$('#statRow [data-v]').forEach(el => countUp(el, +el.dataset.v));

    const ticks = [0, 100, 200, 300, 400, 500].map(t => `<span style="left:${t / MAX * 100}%">${t}</span>`).join('');
    chart.innerHTML = `<div class="axis" aria-hidden="true"><span></span><div class="ticks">${ticks}</div><span style="text-align:right">시간</span></div>` +
      d.rows.map((r, i) => {
        const [name, a, b, note] = r;
        const now = d.compare ? b : a;
        const diff = d.compare ? b - a : 0;
        const bars = d.compare
          ? `<span class="bar s2015" data-w="${a / MAX * 100}"></span><span class="bar s2022" data-w="${b / MAX * 100}"></span>`
          : `<span class="bar s2022" data-w="${a / MAX * 100}"></span>`;
        const sub = diff ? `<small>${diff > 0 ? '+' : '−'}${Math.abs(diff)}</small>` : (note ? `<small>${note.replace(' 이상', '+')}</small>` : '');
        const tipText = d.compare
          ? `${name} · 2015 <b>${a}</b> → 2022 <b>${b}</b>시간${diff ? ` (${diff > 0 ? '+' : '−'}${Math.abs(diff)})` : ' (유지)'}`
          : `${name} · <b>${a}</b>시간${note ? ` (${note})` : ''}`;
        return `<div class="row" tabindex="0" data-tip="${tipText.replace(/"/g, '&quot;')}" aria-label="${tipText.replace(/<[^>]+>/g, '')}">
          <span class="name">${name}</span><span class="track">${bars}</span><span class="val">${fmt(now)}${sub}</span></div>`;
      }).join('');
    requestAnimationFrame(() => requestAnimationFrame(() => $$('.bar', chart).forEach(b => { b.style.width = b.dataset.w + '%'; })));

    // table view
    const head = d.compare ? '<tr><th>교과(군)</th><th>2015</th><th>2022</th><th>증감</th></tr>' : '<tr><th>교과(군)</th><th>2022 시수</th><th>비고</th></tr>';
    const body = d.rows.map(([n, a, b, note]) => d.compare
      ? `<tr><td>${n}</td><td>${fmt(a)}</td><td>${fmt(b)}</td><td class="${b !== a ? 'up' : ''}">${b === a ? '유지' : (b > a ? '+' : '−') + Math.abs(b - a)}</td></tr>`
      : `<tr><td>${n}</td><td>${fmt(a)}</td><td>${note || ''}</td></tr>`).join('');
    const tot = d.stats[2][1];
    const foot = d.compare ? `<tr><td>총 수업 시간 수</td><td>1,744</td><td>1,744</td><td>유지</td></tr>` : `<tr><td>총 수업 시간 수</td><td>${fmt(tot)}</td><td></td></tr>`;
    tableView.innerHTML = `<table><caption class="caption" style="text-align:left;margin-bottom:6px">${d.title}</caption><thead>${head}</thead><tbody>${body}</tbody><tfoot>${foot}</tfoot></table>`;
  }

  function showTip(row, x, y) {
    tip.innerHTML = row.dataset.tip; tip.hidden = false;
    const cr = card.getBoundingClientRect();
    const tw = tip.offsetWidth;
    let left = x - cr.left + 14;
    if (left + tw > cr.width - 8) left = x - cr.left - tw - 14;
    tip.style.left = Math.max(8, left) + 'px';
    tip.style.top = (y - cr.top - 44) + 'px';
  }
  chart.addEventListener('mousemove', e => { const r = e.target.closest('.row'); if (r) showTip(r, e.clientX, e.clientY); else tip.hidden = true; });
  chart.addEventListener('mouseleave', () => { tip.hidden = true; });
  chart.addEventListener('focusin', e => { const r = e.target.closest('.row'); if (r) { const b = r.getBoundingClientRect(); showTip(r, b.left + b.width * 0.5, b.top + 10); } });
  chart.addEventListener('focusout', () => { tip.hidden = true; });

  const viewToggle = $('#viewToggle');
  viewToggle.addEventListener('click', () => {
    const table = viewToggle.getAttribute('aria-pressed') !== 'true';
    viewToggle.setAttribute('aria-pressed', String(table));
    chart.hidden = table; tableView.hidden = !table; $('#legend').style.visibility = table ? 'hidden' : '';
    viewToggle.lastChild.textContent = table ? ' 차트로 보기' : ' 표로 보기';
  });

  function wireTabs(container, attr, onChange) {
    const tabs = $$('[role="tab"]', container);
    tabs.forEach((t, i) => {
      t.addEventListener('click', () => {
        tabs.forEach(x => { x.classList.toggle('is-active', x === t); x.setAttribute('aria-selected', String(x === t)); x.tabIndex = x === t ? 0 : -1; });
        onChange(t.dataset[attr]);
      });
      t.addEventListener('keydown', e => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowLeft') return;
        const n = tabs[(i + (e.key === 'ArrowRight' ? 1 : tabs.length - 1)) % tabs.length];
        n.focus(); n.click();
      });
      t.tabIndex = t.classList.contains('is-active') ? 0 : -1;
    });
  }
  wireTabs($('#hours'), 'grade', g => { grade = g; render(); });
  let rendered = false;
  const hoursIO = 'IntersectionObserver' in window ? new IntersectionObserver(es => {
    if (es.some(e => e.isIntersecting) && !rendered) { rendered = true; render(); hoursIO.disconnect(); }
  }, { threshold: 0.2 }) : null;
  if (hoursIO) hoursIO.observe($('#chart')); else render();

  /* ---------- principles tabs ---------- */
  wireTabs($('#teaching'), 'p', p => {
    $$('.p-panel').forEach(pn => { const on = pn.dataset.panel === p; pn.hidden = !on; pn.classList.toggle('is-active', on); });
  });

  /* ---------- pdf page switch ---------- */
  const frame = $('#pdfFrame');
  $$('.pdf-thumb').forEach(t => t.addEventListener('click', () => {
    $$('.pdf-thumb').forEach(x => x.classList.toggle('is-active', x === t));
    frame.src = `assets/core-summary.pdf#page=${t.dataset.page}&view=FitH`;
  }));

  setupReveal();
})();
