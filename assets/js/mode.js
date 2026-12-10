/* モード切り替え（1つのアプリの中で「アメリカ即答辞典」と「英語豆知識本」を行き来する）
   URL の形
     （なし）/#america          … アメリカ即答辞典
     #book                      … 豆知識本のもくじ
     #book/p/<id>               … 豆知識本の本文ページ
     #book/marks                … 豆知識本のしおり
   最後に使ったモードは localStorage の 'app.mode.v1' に覚えておきます。 */
(function () {
  'use strict';

  var LS = 'app.mode.v1';
  var body = document.body;
  var btns = Array.prototype.slice.call(document.querySelectorAll('.mode-btn'));
  var themeMeta = document.querySelector('meta[name="theme-color"]');
  var cur = null;

  function parse() {
    var h = location.hash.replace(/^#/, '');
    if (h === 'book') return { mode:'book', sub:'' };
    if (h.indexOf('book/') === 0) return { mode:'book', sub:h.slice(5) };
    if (h === 'america') return { mode:'america', sub:'' };
    return null;                       // ハッシュなし or 知らないハッシュ
  }

  function saved() {
    try { return localStorage.getItem(LS) === 'book' ? 'book' : 'america'; }
    catch (e) { return 'america'; }
  }

  function apply(mode, sub) {
    var changed = mode !== cur;
    cur = mode;
    body.classList.toggle('mode-book', mode === 'book');
    btns.forEach(function (b) {
      b.setAttribute('aria-pressed', String(b.getAttribute('data-mode') === mode));
    });
    if (themeMeta) themeMeta.setAttribute('content', mode === 'book' ? '#f4efe4' : '#0b0f17');
    try { localStorage.setItem(LS, mode); } catch (e) {}
    if (mode === 'book' && window.BOOK) window.BOOK.route(sub);
    if (changed) window.scrollTo(0, 0);
  }

  function route() {
    var p = parse();
    if (p) return apply(p.mode, p.sub);
    apply(saved(), '');
  }

  window.APP = {
    go: function (mode, sub) {
      var h = mode === 'book' ? ('book' + (sub ? '/' + sub : '')) : 'america';
      if (location.hash === '#' + h) route();
      else location.hash = h;
    },
    isBook: function () { return cur === 'book'; },
    mode: function () { return cur; }
  };

  btns.forEach(function (b) {
    b.addEventListener('click', function () {
      window.APP.go(b.getAttribute('data-mode'), '');
    });
  });

  window.addEventListener('hashchange', route);
  route();

  /* ================= Service Worker（オフラインで両モード使える） ================= */
  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    navigator.serviceWorker.register('sw.js').then(function (reg) {
      reg.addEventListener('updatefound', function () {
        var nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', function () {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) {
            var bar = document.getElementById('update-bar');
            if (!bar) return;
            bar.hidden = false;
            document.getElementById('btn-update').onclick = function () {
              nw.postMessage({ type:'SKIP_WAITING' });
            };
          }
        });
      });
    }).catch(function () {});
    // 初回登録のときは「操作する人が居なかった所に付いた」だけなのでリロードしない
    var hadController = !!navigator.serviceWorker.controller;
    var reloaded = false;
    navigator.serviceWorker.addEventListener('controllerchange', function () {
      if (!hadController || reloaded) return;
      reloaded = true; location.reload();
    });
  }
})();
