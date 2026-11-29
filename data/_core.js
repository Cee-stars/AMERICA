/* ============================================================
 *  なんでアメリカ？ — データの土台
 *  ここを読めば、知識の追加方法がわかります。
 *
 *  各 data/*.js は AMERICA.add('<カテゴリID>', [ ...項目 ]) を呼ぶだけ。
 *
 *  項目の形（q と a だけ必須、あとは任意）:
 *  {
 *    q:    "なんでアメリカの○○は△△なの？",      // 聞かれ方そのままで書く
 *    a:    "即答用の答え。1〜2文。これだけ覚えればOK",
 *    why:  ["理由や背景の箇条書き", "..."],
 *    nums: [{l:"ラベル", v:"数字", n:"補足（任意）"}],
 *    talk: "会話でそのまま使えるひとこと",
 *    deep: "もう一段深い話（任意）",
 *    kw:   ["検索用キーワード","McDonald's","まくど"],
 *    rel:  ["関連項目のID"]
 *  }
 * ============================================================ */
window.AMERICA = {
  categories: [
    { id:'food',     name:'食べもの',     icon:'🍔' },
    { id:'body',     name:'体・筋トレ',   icon:'💪' },
    { id:'daily',    name:'暮らし',       icon:'🏠' },
    { id:'money',    name:'お金',         icon:'💸' },
    { id:'work',     name:'仕事',         icon:'💼' },
    { id:'school',   name:'学校',         icon:'🎓' },
    { id:'society',  name:'社会・制度',   icon:'⚖️' },
    { id:'culture',  name:'文化・娯楽',   icon:'🎬' },
    { id:'language', name:'ことば',       icon:'🗣️' },
    { id:'region',   name:'地域差',       icon:'🗺️' },
    { id:'history',  name:'歴史の根っこ', icon:'📜' }
  ],
  entries: [],
  add(cat, items){
    items.forEach((it, i) => {
      this.entries.push(Object.assign({
        cat,
        id: it.id || (cat + '-' + String(i + 1).padStart(2, '0'))
      }, it));
    });
  }
};
