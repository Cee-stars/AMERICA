/* なんでアメリカ？ — アプリ本体（ビルド不要・素のJS） */
(function () {
  'use strict';

  var D = window.AMERICA;
  if (!D) { console.error('データが読めていません'); return; }

  var E = D.entries;
  var LS = 'america-kb-v1';
  var state = {
    q: '',
    cat: 'all',
    quiz: false,
    onlyStarred: false,
    hideKnown: false,
    subset: null,      // 「今日の5問」等で絞った時のID配列
    subsetLabel: '',
    subsetSub: '',
    open: {},          // id -> true
    cursor: -1,
    store: load()
  };

  /* ---------------- 永続化 ---------------- */
  function load() {
    try {
      var raw = localStorage.getItem(LS);
      var o = raw ? JSON.parse(raw) : {};
      return { known: o.known || {}, star: o.star || {} };
    } catch (e) { return { known: {}, star: {} }; }
  }
  function save() {
    try { localStorage.setItem(LS, JSON.stringify(state.store)); } catch (e) {}
  }

  /* ---------------- 文字の正規化（カナ/英字をまたいで検索できるように） ---------------- */
  function norm(s) {
    if (s == null) return '';
    s = String(s);
    if (s.normalize) s = s.normalize('NFKC');
    s = s.toLowerCase();
    // カタカナ -> ひらがな
    s = s.replace(/[ァ-ヶ]/g, function (c) {
      return String.fromCharCode(c.charCodeAt(0) - 0x60);
    });
    // 長音・記号・空白を落とす
    return s.replace(/[\s　ー・、。，．,.!！?？「」『』()（）\[\]【】:：;；'"”’\-_/\\~〜]/g, '');
  }

  /* ---------------- 日本語の分割（スペースなしで打たれる前提） ----------------
     「なんで車がないと無理なの」みたいな入力を、文字種の切れ目で
     ["なんで","車","がないと無理なの"] のように割って、意味のある語だけ残す。 */
  var STOP = {
    'なんで':1,'なぜ':1,'どうして':1,'あめりか':1,'あめりかじん':1,'あめりかの':1,
    'って':1,'とは':1,'なの':1,'です':1,'ですか':1,'する':1,'してる':1,'してるの':1,
    'みたい':1,'こと':1,'もの':1,'ひと':1,'the':1,'why':1,'is':1,'are':1,'do':1
  };
  var SEG = /[\u3041-\u309f\u30a1-\u30f6]+|[\u4e00-\u9fff]+|[a-z0-9]+|[^\u3041-\u309f\u30a1-\u30f6\u4e00-\u9fff a-z0-9]+/g;

  function tokenize(q) {
    var out = [], seen = {};
    String(q).split(/[\s\u3000]+/).forEach(function (chunk) {
      var n = norm(chunk);
      if (!n) return;
      var segs = n.match(SEG) || [n];
      segs.forEach(function (t) {
        if (STOP[t]) return;
        var isKanji = /^[\u4e00-\u9fff]+$/.test(t);
        if (!isKanji && t.length < 2) return;   // 「の」「が」だけは捨てる
        if (seen[t]) return;
        seen[t] = 1; out.push(t);
      });
    });
    return out;
  }

  // ハイライト用（元の表記のまま拾う）
  function hlTerms(q) {
    var out = [];
    String(q).split(/[\s\u3000]+/).forEach(function (chunk) {
      if (!chunk) return;
      var segs = chunk.match(/[\u3041-\u309f]+|[\u30a1-\u30f6\u30fc]+|[\u4e00-\u9fff]+|[A-Za-z0-9']+/g) || [];
      segs.forEach(function (t) {
        if (STOP[norm(t)]) return;
        if (!/^[\u4e00-\u9fff]+$/.test(t) && t.length < 2) return;
        out.push(t);
      });
    });
    return out;
  }

  // 検索対象テキストを1項目ごとに前計算
  E.forEach(function (it) {
    var cat = catOf(it.cat);
    it._q = norm(it.q);
    it._a = norm(it.a);
    it._kw = norm([].concat(it.kw || [], cat ? [cat.name] : []).join(' '));
    it._rest = norm([].concat(it.why || [], (it.nums || []).map(function (n) { return n.l + ' ' + n.v + ' ' + (n.n || ''); }), it.talk || '', it.deep || '').join(' '));
  });

  function catOf(id) {
    for (var i = 0; i < D.categories.length; i++) if (D.categories[i].id === id) return D.categories[i];
    return null;
  }

  /* ---------------- 絞り込み ---------------- */
  function filtered() {
    var whole = norm(state.q);
    var toks = tokenize(state.q);
    if (!toks.length && whole) toks = [whole];
    var out = [];

    for (var i = 0; i < E.length; i++) {
      var it = E[i];
      if (state.cat !== 'all' && it.cat !== state.cat) continue;
      if (state.subset && state.subset.indexOf(it.id) < 0) continue;
      if (state.onlyStarred && !state.store.star[it.id]) continue;
      if (state.hideKnown && state.store.known[it.id]) continue;

      var score = 0, matched = 0;

      if (whole) {
        // 打った文字列がそのまま入っていれば最優先
        if (it._q.indexOf(whole) >= 0) score += 24;
        else if (it._kw.indexOf(whole) >= 0) score += 18;
        else if (it._a.indexOf(whole) >= 0) score += 12;
        else if (it._rest.indexOf(whole) >= 0) score += 4;

        for (var t = 0; t < toks.length; t++) {
          var term = toks[t], s = 0;
          if (it._q.indexOf(term) >= 0) s += 6;
          if (it._kw.indexOf(term) >= 0) s += 5;
          if (it._a.indexOf(term) >= 0) s += 3;
          if (it._rest.indexOf(term) >= 0) s += 1;
          // 「税金」で「税」に当てたい：熟語が丸ごと無いときは漢字1字ずつで拾う
          if (!s && /^[\u4e00-\u9fff]{2,}$/.test(term)) {
            for (var c = 0; c < term.length; c++) {
              var ch = term.charAt(c);
              if (it._q.indexOf(ch) >= 0 || it._kw.indexOf(ch) >= 0) s += 1.5;
              else if (it._a.indexOf(ch) >= 0) s += 0.5;
            }
          }
          if (s) { matched++; score += s; }
        }
        if (!score) continue;
        score += matched * 10;            // 多くの語に当たったものを上へ
        if (matched === toks.length) score += 12;
      }

      out.push({ it: it, score: score });
    }

    if (whole) {
      out.sort(function (a, b) { return b.score - a.score; });
      // 長い文章で検索した時に、かすっただけの項目を落とす
      if (out.length > 8) {
        var top = out[0].score, cut = Math.max(top * 0.3, 6);
        var keep = out.filter(function (r) { return r.score >= cut; });
        if (keep.length >= 3) out = keep;
      }
    }
    else if (state.subset) out.sort(function (a, b) { return state.subset.indexOf(a.it.id) - state.subset.indexOf(b.it.id); });

    return out.map(function (r) { return r.it; });
  }

  /* ---------------- HTML ユーティリティ ---------------- */
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function hl(s) {
    var html = esc(s);
    if (!state.q) return html;
    var terms = hlTerms(state.q);
    terms.forEach(function (t) {
      var safe = t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      try { html = html.replace(new RegExp(safe, 'gi'), function (m) { return '<mark>' + m + '</mark>'; }); } catch (e) {}
    });
    return html;
  }

  /* ---------------- 描画 ---------------- */
  var $list = document.getElementById('list');
  var $empty = document.getElementById('empty');
  var $count = document.getElementById('count');
  var $progress = document.getElementById('progress');
  var $catbar = document.getElementById('catbar');
  var $banner = document.getElementById('banner');

  function renderCats() {
    var counts = { all: E.length };
    E.forEach(function (it) { counts[it.cat] = (counts[it.cat] || 0) + 1; });
    var html = '<button class="cat" data-cat="all" type="button" aria-pressed="' + (state.cat === 'all') + '">ぜんぶ <span class="cat-n">' + counts.all + '</span></button>';
    D.categories.forEach(function (c) {
      if (!counts[c.id]) return;
      html += '<button class="cat" data-cat="' + c.id + '" type="button" aria-pressed="' + (state.cat === c.id) + '">' +
        c.icon + ' ' + esc(c.name) + ' <span class="cat-n">' + counts[c.id] + '</span></button>';
    });
    $catbar.innerHTML = html;
  }

  function cardHTML(it, idx) {
    var cat = catOf(it.cat) || { icon: '', name: it.cat };
    var open = !!state.open[it.id];
    var known = !!state.store.known[it.id];
    var star = !!state.store.star[it.id];

    var h = '<article class="card' + (open ? ' is-open' : '') + (known ? ' is-known' : '') +
      (idx === state.cursor ? ' is-cursor' : '') + '" data-id="' + esc(it.id) + '" role="listitem">';

    h += '<button class="q" type="button" data-act="toggle" aria-expanded="' + open + '">' +
      '<span class="q-mark">なんで</span>' +
      '<span class="q-body">' +
        '<span class="q-text">' + hl(it.q) + '</span>' +
        '<span class="q-short">' + hl(it.a) + '</span>' +
        '<span class="q-meta">' +
          '<span class="chip chip-cat">' + cat.icon + ' ' + esc(cat.name) + '</span>' +
          (star ? '<span class="chip">⭐</span>' : '') +
          (known ? '<span class="chip">✅ 覚えた</span>' : '') +
        '</span>' +
      '</span>' +
      '<svg class="q-caret" width="14" height="14" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 5l7 7-7 7" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>' +
      '</button>';

    if (open) {
      h += '<div class="a">';
      h += '<p class="answer-lead"><strong>即答：</strong>' + hl(it.a) + '</p>';

      if (it.why && it.why.length) {
        h += '<h4>なぜそうなった</h4><ul>';
        it.why.forEach(function (w) { h += '<li>' + hl(w) + '</li>'; });
        h += '</ul>';
      }
      if (it.nums && it.nums.length) {
        h += '<h4>数字で言うと</h4><div class="nums">';
        it.nums.forEach(function (n) {
          h += '<div class="num"><span class="num-label">' + esc(n.l) + '</span>' +
               '<span class="num-value">' + esc(n.v) + '</span>' +
               (n.n ? '<span class="num-note">' + esc(n.n) + '</span>' : '') + '</div>';
        });
        h += '</div>';
      }
      if (it.talk) h += '<h4>そのまま使えるひとこと</h4><p class="talk">' + hl(it.talk) + '</p>';
      if (it.deep) h += '<h4>もう一段ふかく</h4><p class="deep">' + hl(it.deep) + '</p>';

      if (it.rel && it.rel.length) {
        var links = it.rel.map(function (rid) {
          var r = byId(rid);
          return r ? '<button type="button" data-act="goto" data-goto="' + esc(rid) + '">→ ' + esc(r.q) + '</button>' : '';
        }).join('');
        if (links.replace(/\s/g, '')) h += '<h4>つながってる話</h4><div class="rel">' + links + '</div>';
      }

      h += '<div class="card-actions">' +
        '<button class="act" type="button" data-act="known" aria-pressed="' + known + '">' + (known ? '✅ 覚えた' : '覚えた にする') + '</button>' +
        '<button class="act act-star" type="button" data-act="star" aria-pressed="' + star + '">' + (star ? '⭐ お気に入り' : '⭐ あとで見る') + '</button>' +
        '<button class="act" type="button" data-act="copy">📋 答えをコピー</button>' +
        '</div>';
      h += '</div>';
    }
    h += '</article>';
    return h;
  }

  function byId(id) {
    for (var i = 0; i < E.length; i++) if (E[i].id === id) return E[i];
    return null;
  }

  var shown = [];
  function render() {
    shown = filtered();
    $list.innerHTML = shown.map(cardHTML).join('');
    $empty.hidden = shown.length > 0;

    $count.textContent = shown.length + ' 件 / 全 ' + E.length + ' 件';
    var knownN = Object.keys(state.store.known).filter(function (k) { return state.store.known[k]; }).length;
    $progress.textContent = '覚えた ' + knownN + '/' + E.length + '（' + Math.round(knownN / E.length * 100) + '%）';

    if (state.subset) {
      $banner.hidden = false;
      document.getElementById('banner-title').textContent = state.subsetLabel;
      document.getElementById('banner-sub').textContent = state.subsetSub;
    } else {
      $banner.hidden = true;
    }
    renderCats();
  }

  /* ---------------- 操作 ---------------- */
  $list.addEventListener('click', function (ev) {
    var btn = ev.target.closest('[data-act]');
    if (!btn) return;
    var card = ev.target.closest('.card');
    var id = card && card.getAttribute('data-id');
    var act = btn.getAttribute('data-act');

    if (act === 'toggle') {
      state.open[id] = !state.open[id];
      state.cursor = shown.findIndex(function (x) { return x.id === id; });
      render();
    } else if (act === 'known') {
      state.store.known[id] = !state.store.known[id];
      save(); render();
    } else if (act === 'star') {
      state.store.star[id] = !state.store.star[id];
      save(); render();
    } else if (act === 'copy') {
      var it = byId(id);
      var txt = it.q + '\n→ ' + it.a + (it.why && it.why.length ? '\n' + it.why.map(function (w) { return '・' + w; }).join('\n') : '');
      copy(txt, btn);
    } else if (act === 'goto') {
      var target = btn.getAttribute('data-goto');
      state.q = ''; document.getElementById('search').value = '';
      state.cat = 'all'; state.subset = null; state.onlyStarred = false; state.hideKnown = false;
      document.getElementById('only-starred').checked = false;
      document.getElementById('hide-known').checked = false;
      state.open[target] = true;
      render();
      var el = $list.querySelector('[data-id="' + target.replace(/"/g, '\\"') + '"]');
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
    }
  });

  function copy(txt, btn) {
    var done = function () { var o = btn.textContent; btn.textContent = '✅ コピーした'; setTimeout(function () { btn.textContent = o; }, 1200); };
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(txt).then(done, function () { fallback(); });
    } else fallback();
    function fallback() {
      var ta = document.createElement('textarea');
      ta.value = txt; ta.style.position = 'fixed'; ta.style.opacity = '0';
      document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); done(); } catch (e) {}
      document.body.removeChild(ta);
    }
  }

  $catbar.addEventListener('click', function (ev) {
    var b = ev.target.closest('.cat');
    if (!b) return;
    state.cat = b.getAttribute('data-cat');
    state.cursor = -1;
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  var $search = document.getElementById('search');
  var $clear = document.getElementById('clear-search');
  $search.addEventListener('input', function () {
    state.q = $search.value.trim();
    state.cursor = -1;
    $clear.hidden = !state.q;
    $search.parentNode.classList.toggle('has-text', !!state.q);
    render();
  });
  $clear.addEventListener('click', function () {
    $search.value = ''; state.q = ''; $clear.hidden = true;
    $search.parentNode.classList.remove('has-text');
    render(); $search.focus();
  });

  document.getElementById('only-starred').addEventListener('change', function (e) {
    state.onlyStarred = e.target.checked; render();
  });
  document.getElementById('hide-known').addEventListener('change', function (e) {
    state.hideKnown = e.target.checked; render();
  });

  var $quiz = document.getElementById('btn-quiz');
  function setQuiz(on) {
    state.quiz = on;
    document.body.classList.toggle('quiz-mode', on);
    $quiz.setAttribute('aria-pressed', String(on));
  }
  $quiz.addEventListener('click', function () { setQuiz(!state.quiz); });
  $quiz.setAttribute('aria-pressed', 'false');

  document.getElementById('btn-random').addEventListener('click', function () {
    var pool = filtered();
    if (!pool.length) pool = E;
    var pick = pool[Math.floor(Math.random() * pool.length)];
    state.open = {}; state.open[pick.id] = true;
    state.subset = [pick.id];
    state.subsetLabel = '🎲 ランダム1問';
    state.subsetSub = 'もう一度押すと別の問題になります';
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  document.getElementById('btn-today').addEventListener('click', function () {
    var d = new Date();
    var seed = d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
    var order = E.map(function (it, i) { return { id: it.id, k: rnd(seed + i * 7919) }; })
      .sort(function (a, b) { return a.k - b.k; }).slice(0, 5).map(function (x) { return x.id; });
    state.subset = order;
    state.subsetLabel = '📅 今日の5問（' + (d.getMonth() + 1) + '/' + d.getDate() + '）';
    state.subsetSub = '毎日入れ替わります。暗記モードと合わせるのがおすすめ';
    state.q = ''; $search.value = ''; $clear.hidden = true;
    state.cat = 'all'; state.open = {};
    setQuiz(true);
    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });
  function rnd(n) { var x = Math.sin(n) * 10000; return x - Math.floor(x); }

  document.getElementById('banner-close').addEventListener('click', function () {
    state.subset = null; state.open = {}; render();
  });

  /* ---------------- キーボード ---------------- */
  document.addEventListener('keydown', function (ev) {
    if (window.APP && window.APP.isBook()) return;   // 豆知識本モード中は辞典のキー操作をしない
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
    if (ev.key === '/' && !typing) { ev.preventDefault(); $search.focus(); $search.select(); return; }
    if (ev.key === 'Escape') {
      if (typing) { $search.blur(); }
      state.q = ''; $search.value = ''; $clear.hidden = true;
      state.subset = null; state.cursor = -1; render(); return;
    }
    if (typing) return;

    var k = ev.key.toLowerCase();
    if (k === 'q') { setQuiz(!state.quiz); }
    else if (k === 'r') { document.getElementById('btn-random').click(); }
    else if (k === 't') { document.getElementById('btn-today').click(); }
    else if (k === 'j' || k === 'k') {
      if (!shown.length) return;
      state.cursor = Math.max(0, Math.min(shown.length - 1, state.cursor + (k === 'j' ? 1 : -1)));
      render();
      var el = $list.children[state.cursor];
      if (el) el.scrollIntoView({ block: 'nearest', behavior: 'smooth' });
    }
    else if (ev.key === 'Enter' && state.cursor >= 0) {
      var it = shown[state.cursor];
      if (it) { state.open[it.id] = !state.open[it.id]; render(); }
    }
  });

  /* ---------------- 起動 ---------------- */
  render();
  console.log('[なんでアメリカ？] 知識 ' + E.length + ' 件を読み込みました');
})();
