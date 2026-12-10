/* 英語豆知識本（MAMEBOOK モード）— 本体
   データは data/mamebook.js。保存は localStorage の 'mamebook.v1' に JSON 1本。 */
(function () {
  'use strict';

  var D = window.MAMEBOOK_DATA;
  if (!D) { console.error('豆知識データが読めていません'); return; }
  var CHAPTERS = D.chapters, PAGES = D.pages;

  /* ================= 保存（localStorage に JSON 1本） ================= */
  var LS = 'mamebook.v1';
  var store = load();

  function load() {
    try {
      var o = JSON.parse(localStorage.getItem(LS) || '{}');
      return { v:1, read:o.read||{}, mark:o.mark||{}, star:o.star||{}, last:o.last||null, today:o.today||null };
    } catch (e) { return { v:1, read:{}, mark:{}, star:{}, last:null, today:null }; }
  }
  function save() {
    try { localStorage.setItem(LS, JSON.stringify(store)); } catch (e) {}
  }

  /* ================= 索引 ================= */
  var byId = {}, chOf = {}, inCh = {};
  PAGES.forEach(function (p, i) { byId[p.id] = p; p._i = i; });
  CHAPTERS.forEach(function (c) {
    chOf[c.id] = c;
    inCh[c.id] = PAGES.filter(function (p) { return p.cat === c.id; });
    inCh[c.id].forEach(function (p, i) { p._n = i + 1; p._of = inCh[c.id].length; });
  });

  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g,'&amp;').replace(/</g,'&lt;')
      .replace(/>/g,'&gt;').replace(/"/g,'&quot;').replace(/'/g,'&#39;');
  }
  var readN   = function () { return PAGES.filter(function (p) { return store.read[p.id]; }).length; };
  var starAll = function () { return PAGES.filter(function (p) { return store.star[p.id]; }); };

  /* ================= 今日の1ページ ================= */
  function todayStr() {
    var d = new Date();
    return d.getFullYear() + '-' + (d.getMonth()+1) + '-' + d.getDate();
  }
  function todayPage() {
    var t = todayStr();
    if (store.today && store.today.date === t && byId[store.today.id]) return byId[store.today.id];
    var unread = PAGES.filter(function (p) { return !store.read[p.id]; });
    var pool = unread.length ? unread : PAGES;
    var pick = pool[Math.floor(Math.random() * pool.length)];
    store.today = { date:t, id:pick.id }; save();
    return pick;
  }

  /* ================= 画面 ================= */
  var vToc   = document.getElementById('book-toc');
  var vPage  = document.getElementById('book-page');
  var vMarks = document.getElementById('book-marks-view');
  var barTitle = document.getElementById('book-bar-title');
  var btnBack  = document.getElementById('book-back');

  function show(which) {
    vToc.hidden   = which !== 'toc';
    vPage.hidden  = which !== 'page';
    vMarks.hidden = which !== 'marks';
    btnBack.hidden = which === 'toc';
  }

  /* ---------- 目次 ---------- */
  function renderTOC() {
    var tp = todayPage();
    var last = store.last && byId[store.last] ? byId[store.last] : null;
    var stars = starAll().length;
    var h = '';

    h += '<div class="cover">' +
           '<h1>MAMEBOOK</h1>' +
           '<div class="sub">英 語 豆 知 識 本</div>' +
           '<div class="total">全 ' + PAGES.length + ' ページ中 ' + readN() + ' ページ読了</div>' +
         '</div>';

    h += '<div class="quick">';
    h += '<button class="q-btn" data-primary type="button" data-go="' + esc(tp.id) + '">' +
           '<span class="q-ico">🌅</span><span class="q-main">今日の1ページ' +
           '<span class="q-sub">' + esc(tp.title) + '</span></span></button>';
    if (last) {
      h += '<button class="q-btn" type="button" data-go="' + esc(last.id) + '">' +
             '<span class="q-ico">📖</span><span class="q-main">続きから' +
             '<span class="q-sub">' + esc(chOf[last.cat].title) + ' ' + last._n + '/' + last._of + '　' + esc(last.title) + '</span></span></button>';
    }
    h += '<button class="q-btn" type="button" data-marks' + (stars ? '' : ' disabled') + '>' +
           '<span class="q-ico">🔖</span><span class="q-main">しおり' +
           '<span class="q-sub">' + (stars ? stars + ' ページ' : 'まだありません') + '</span></span></button>';
    h += '</div>';

    h += '<h2 class="sec">もくじ</h2><div class="chapters">';
    CHAPTERS.forEach(function (c) {
      var list = inCh[c.id];
      var r = list.filter(function (p) { return store.read[p.id]; }).length;
      var heh = list.filter(function (p) { return store.mark[p.id] === 'heh'; }).length;
      var pct = Math.round(r / list.length * 100);
      h += '<button class="ch" type="button" data-ch="' + c.id + '">' +
             '<span class="ch-top">' +
               '<span class="ch-no">第' + c.no + '章</span>' +
               '<span class="ch-name">' + esc(c.title) + '</span>' +
               (heh ? '<span class="ch-heh">へぇ！ ' + heh + '</span>' : '') +
             '</span>' +
             '<span class="bar-wrap"><span class="bar-fill" style="width:' + pct + '%"></span></span>' +
             '<span class="ch-meta"><span>' + r + ' / ' + list.length + ' ページ</span><span>' + pct + '%</span></span>' +
           '</button>';
    });
    h += '</div>';

    vToc.innerHTML = h;
    barTitle.textContent = 'MAMEBOOK';
    show('toc');
  }

  /* ---------- 本文 ---------- */
  var curId = null;
  function renderPage(id, dir) {
    var p = byId[id];
    if (!p) return go('');
    curId = id;
    if (!store.read[id]) store.read[id] = Date.now();
    store.last = id; save();

    var c = chOf[p.cat];
    var mark = store.mark[id] || '';
    var star = !!store.star[id];
    var cls = dir === 1 ? ' slide-l' : dir === -1 ? ' slide-r' : '';

    var h = '<div id="pager">';
    h += '<article class="page' + cls + '">' +
           '<div class="p-head"><span>第' + c.no + '章　' + esc(c.title) + '</span>' +
             '<span>' + p._n + ' / ' + p._of + '</span></div>' +
           '<h2 class="p-title">' + esc(p.title) + '</h2>' +
           '<p class="p-body">' + esc(p.body) + '</p>' +
           '<p class="p-ex">' + esc(p.ex) + '</p>' +
           '<p class="p-src">' + esc(p.src) + '</p>' +
         '</article></div>';

    h += '<div class="p-acts">' +
           '<button class="act act-knew" type="button" data-mark="knew" aria-pressed="' + (mark==='knew') + '">知ってた</button>' +
           '<button class="act act-heh"  type="button" data-mark="heh"  aria-pressed="' + (mark==='heh')  + '">へぇ！</button>' +
           '<button class="act act-star" type="button" data-star aria-pressed="' + star + '" aria-label="しおり">' + (star ? '★' : '☆') + '</button>' +
         '</div>';

    h += '<div class="p-nav">' +
           '<button type="button" data-nav="-1"' + (p._i === 0 ? ' disabled' : '') + '>‹ まえ</button>' +
           '<button type="button" data-toc>もくじ</button>' +
           '<button type="button" data-nav="1"' + (p._i === PAGES.length-1 ? ' disabled' : '') + '>つぎ ›</button>' +
         '</div>';
    h += '<p class="hint">左右にスワイプ、または画面の左右をタップでめくれます</p>';

    vPage.innerHTML = h;
    barTitle.textContent = '第' + c.no + '章　' + c.title;
    show('page');
    bindSwipe();
  }

  /* ---------- しおり ---------- */
  function renderMarks() {
    var list = starAll();
    var h = '<h2 class="sec">しおり</h2>';
    if (!list.length) {
      h += '<p class="b-empty">まだしおりがありません。<br>本文ページの ☆ を押すと、ここに集まります。</p>';
    } else {
      h += '<div class="mark-list">';
      list.forEach(function (p) {
        h += '<button class="mark-item" type="button" data-go="' + esc(p.id) + '">' +
               '<span class="mi-ch">第' + chOf[p.cat].no + '章　' + esc(chOf[p.cat].title) + '　' + p._n + '/' + p._of + '</span>' +
               '<span class="mi-t">' + esc(p.title) + '</span>' +
             '</button>';
      });
      h += '</div>';
    }
    vMarks.innerHTML = h;
    barTitle.textContent = 'しおり';
    show('marks');
  }

  /* ================= ルーティング（#book... はモード側が渡してくる） ================= */
  function go(sub) { window.APP.go('book', sub); }

  function route(sub) {
    sub = sub || '';
    if (sub.indexOf('p/') === 0 && byId[sub.slice(2)]) return renderPage(sub.slice(2), 0);
    if (sub === 'marks') return renderMarks();
    return renderTOC();
  }

  /* ================= 操作 ================= */
  function step(d) {
    var p = byId[curId]; if (!p) return;
    var n = PAGES[p._i + d];
    if (!n) return;
    curId = n.id;
    history.replaceState(null, '', '#book/p/' + n.id);
    renderPage(n.id, d);
  }

  var root = document.getElementById('book');

  root.addEventListener('click', function (ev) {
    var t = ev.target;
    if (!t.closest) return;
    var el = t.closest('[data-go],[data-ch],[data-marks],[data-toc],[data-nav],[data-mark],[data-star]');
    if (el) {
      if (el.hasAttribute('data-go'))    return go('p/' + el.getAttribute('data-go'));
      if (el.hasAttribute('data-marks')) return go('marks');
      if (el.hasAttribute('data-toc'))   return go('');
      if (el.hasAttribute('data-ch')) {
        var list = inCh[el.getAttribute('data-ch')];
        var first = list.filter(function (p) { return !store.read[p.id]; })[0] || list[0];
        return go('p/' + first.id);
      }
      if (el.hasAttribute('data-nav'))  return step(parseInt(el.getAttribute('data-nav'), 10));
      if (el.hasAttribute('data-mark')) {
        var m = el.getAttribute('data-mark');
        if (store.mark[curId] === m) delete store.mark[curId]; else store.mark[curId] = m;
        save(); return renderPage(curId, 0);
      }
      if (el.hasAttribute('data-star')) {
        if (store.star[curId]) delete store.star[curId]; else store.star[curId] = true;
        save(); return renderPage(curId, 0);
      }
      return;
    }
    // 本文の左右タップでめくる
    var page = t.closest('.page');
    if (page && !vPage.hidden) {
      var r = page.getBoundingClientRect();
      var x = (ev.clientX - r.left) / r.width;
      if (x < 0.3) step(-1);
      else if (x > 0.7) step(1);
    }
  });

  btnBack.addEventListener('click', function () { go(''); });
  document.getElementById('book-marks').addEventListener('click', function () { go('marks'); });

  document.addEventListener('keydown', function (ev) {
    if (!(window.APP && window.APP.isBook())) return;                 // 辞典モードのときは何もしない
    var tag = (ev.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea') return;
    if (vPage.hidden) { if (ev.key === 'Escape') go(''); return; }
    if (ev.key === 'ArrowLeft')  step(-1);
    if (ev.key === 'ArrowRight') step(1);
    if (ev.key === 'Escape')     go('');
  });

  function bindSwipe() {
    var el = document.getElementById('pager');
    if (!el) return;
    var x0 = 0, y0 = 0, on = false;
    el.addEventListener('touchstart', function (e) {
      if (e.touches.length !== 1) return;
      x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; on = true;
    }, { passive:true });
    el.addEventListener('touchend', function (e) {
      if (!on) return; on = false;
      var t = e.changedTouches[0];
      var dx = t.clientX - x0, dy = t.clientY - y0;
      if (Math.abs(dx) > 45 && Math.abs(dx) > Math.abs(dy) * 1.5) step(dx < 0 ? 1 : -1);
    }, { passive:true });
  }

  /* ================= 外から使う口 ================= */
  window.BOOK = {
    route: route,
    pages: PAGES,
    chapters: CHAPTERS,
    store: store,
    stats: function () { return { total: PAGES.length, read: readN(), star: starAll().length }; }
  };
})();
