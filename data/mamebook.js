/* ===================================================================
   英語豆知識本（MAMEBOOK モード）のデータ

   項目を増やすときは、下の PAGES 配列の末尾に足すだけです。
     { id, cat, title, body, ex, src }
       id    … 他と重複しない文字列
       cat   … image / prep / origin / phrase のどれか（= 章のID）
       title … ページの見出し
       body  … 本文（100字前後）
       ex    … 英語の例文
       src   … 出典メモ
   章を増やすときは CHAPTERS に足して、その id を cat に使います。
   =================================================================== */
const CHAPTERS = [
  { id:"image",  no:1, title:"イメージで分かる英語" },
  { id:"prep",   no:2, title:"前置詞" },
  { id:"origin", no:3, title:"語源" },
  { id:"phrase", no:4, title:"ネイティブの言い回し" }
];

const PAGES = [
/* ---------- 第1章 イメージで分かる英語 ---------- */
{ id:"img-01", cat:"image",
  title:"呼ばれたら I'm coming!",
  body:"come は「話し手か聞き手のいる場所へ向かう」動き。だから呼んだ相手のところへ行くときは going ではなく coming。日本語の「今行く」とは視点が逆になる。",
  ex:`"Dinner's ready!" "Coming!"`,
  src:"Fillmore の come/go 分析（直示移動動詞）" },

{ id:"img-02", cat:"image",
  title:"on は「上」じゃなく「くっついてる」",
  body:"on のコアは接触。上にあるかどうかではなく、くっついているかどうかで決まる。だから天井でも壁でも、面に接していれば on を使う。",
  ex:`a fly on the ceiling`,
  src:"Merriam-Webster \"on\" 1b" },

{ id:"img-03", cat:"image",
  title:"住所は日本語と逆",
  body:"日本語は県→市→番地と大きい方から並べ、英語は番地→市→県と小さい方から並べる。英語は自分の近くから外へ広がっていく。",
  ex:`I have a key in my bag on the table.`,
  src:"一般的な住所表記の規則（辞書未確認）" },

{ id:"img-04", cat:"image",
  title:"過去形で丁寧になる",
  body:"過去形には「現実からの距離」の感覚がある。一歩引くことで相手への遠慮を表すので、Could you は Can you より丁寧に響く。",
  ex:`Could you help me? / I wanted to ask you something.`,
  src:"Cambridge Dictionary Grammar「Politeness」（過去形で丁寧さを出す）" },

{ id:"img-05", cat:"image",
  title:"up は「全部やりきる」",
  body:"容器の上まで満たすイメージから「完了」の意味が出る。eat up は残さず食べる、clean up はすっかり片付ける、という具合。",
  ex:`Eat up!`,
  src:"Merriam-Webster “up”（副詞: completely）" },

{ id:"img-06", cat:"image",
  title:"over は弧を描く",
  body:"over は上を弧を描いて越えるイメージ。越えて向こう側に着地する＝もう終わっている、という感覚から The game is over になる。",
  ex:`jump over the fence`,
  src:"Cambridge Dictionary “over”（FINISHED: be over = finished, at an end）" },

{ id:"img-07", cat:"image",
  title:"見る3兄弟",
  body:"see は自然に目に入る、look は自分から目を向ける、watch は動くものを目で追う。動き続けるものを追うから watch TV になる。",
  ex:`I saw him. / Look at this. / Watch out!`,
  src:"Cambridge Dictionary Grammar「Look at, see or watch?」" },

{ id:"img-08", cat:"image",
  title:"電話が鳴ったら I'll get it.",
  body:"will は「今この場で決めた」ことを表す。前から決めていた予定なら be going to。とっさの反応は will の出番。",
  ex:`I'll get it. / I'm going to see a movie tonight.`,
  src:"Cambridge Dictionary Grammar「Future: will and shall」「Future: be going to」" },

{ id:"img-09", cat:"image",
  title:"否定疑問は事実で答える",
  body:"Don't you like it? に対して「好き」なら Yes。英語は質問の形に関係なく、事実が肯定なら Yes。日本語の「いいえ、好きです」とは逆になる。",
  ex:`"Don't you like it?" "Yes, I do."`,
  src:"Cambridge Dictionary Grammar「Yes」（We use yes to answer negative questions）" },

{ id:"img-10", cat:"image",
  title:"Would you mind? には No でOK",
  body:"直訳は「気にしますか？」。だから「どうぞ」と言いたいときは Not at all と否定で返す。Yes と言うと断ったことになってしまう。",
  ex:`"Would you mind if I sit here?" "Not at all."`,
  src:"Cambridge Dictionary Grammar「Mind」（we usually reply no…, meaning ‘I don’t mind’）" },

{ id:"img-11", cat:"image",
  title:"「する」言語と「なる」言語",
  body:"日本語は「ミルクがこぼれた」と出来事として言い、英語は She spilled the milk と誰がしたかを主語に立てる。池上嘉彦は英語を「する」的、日本語を「なる」的言語と呼んだ。",
  ex:`Oh no, she spilled the milk.`,
  src:"池上嘉彦『「する」と「なる」の言語学』" },

{ id:"img-12", cat:"image",
  title:"What do you do? は職業",
  body:"現在形は「今まさに」ではなく「いつもしていること」を表す。だからこの質問は「普段何をしているか」＝「仕事は何ですか」になる。",
  ex:`"What do you do?" "I'm a teacher."`,
  src:"Cambridge Dictionary Grammar「Present simple」（習慣・くり返しを表す）" },

{ id:"img-13", cat:"image",
  title:"sorry は謝罪だけじゃない",
  body:"I'm sorry to hear that. は「それは残念だね」という同情の表現。自分に非がなくても使えるので、悪い知らせを聞いたときの定番になる。",
  ex:`I'm sorry to hear that.`,
  src:"Cambridge Dictionary “sorry”（SYMPATHY の語義）" },

{ id:"img-14", cat:"image",
  title:"英語は「強弱の数」で時間が決まる",
  body:"英語は強く読む音節をほぼ等間隔に置こうとする。その間に挟まれた弱い語（the, have, been）は押しつぶされて short になる。聞き取れない原因の多くはここ。",
  ex:`CATS CHASE MICE. / The CATS have been CHASing the MICE.`,
  src:"英語のリズムについての一般的な説明（辞書未確認）" },

{ id:"img-15", cat:"image",
  title:"「えーと」の英語を持つ",
  body:"ネイティブも Well... / Let me think... / You know... で考える時間を稼いでいる。沈黙を埋める決まり文句を持っておくと、会話が途切れなくなる。",
  ex:`Well, let me think...`,
  src:"Merriam-Webster “um”（used to indicate hesitation）／Cambridge Dictionary “well”（間投詞）" },

/* ---------- 第2章 前置詞 ---------- */
{ id:"prep-01", cat:"prep",
  title:"バスは on、車は in",
  body:"立って歩ける大きな乗り物（バス・電車・飛行機・船）は on、かがんで乗り込む車やタクシーは in。空間の中に収まる感じがあると in になる。",
  ex:`I'm on the bus. / I'm in a taxi.`,
  src:"Cambridge Dictionary “on”（get on the bus）／“in”（get in the car）。「立てる乗り物」という説明は一般的な教え方" },

{ id:"prep-02", cat:"prep",
  title:"at は「点」",
  body:"地図の上の1点として場所を指すなら at。その建物の内部にいることを意識するなら in。同じ場所でも見方で変わる。",
  ex:`Let's meet at the station.`,
  src:"Merriam-Webster “at”（presence or occurrence in, on, or near）" },

{ id:"prep-03", cat:"prep",
  title:"by と until",
  body:"by Friday は「金曜までに1回終わらせる」期限。until Friday は「金曜までずっと続ける」継続。点か線かの違い。",
  ex:`Finish it by Friday. / I'll stay until Friday.`,
  src:"Merriam-Webster “by”（not later than）／“until”（continuance … to a specified time）" },

{ id:"prep-04", cat:"prep",
  title:"off は「離れる」",
  body:"くっついていた状態から離れるイメージ。day off は仕事から離れた日、20% off は元の値段から20%離れること。",
  ex:`I have a day off tomorrow.`,
  src:"Cambridge Dictionary “off”（AWAY FROM／50% off の用例）" },

{ id:"prep-05", cat:"prep",
  title:"out は「完全に」",
  body:"中にあったものが外へ出きって、もう残っていない状態。だから sold out は「売り切れ」になる。",
  ex:`The tickets are sold out.`,
  src:"Merriam-Webster “out”（depletion, extinction, or exhaustion／to completion）" },

{ id:"prep-06", cat:"prep",
  title:"through は「通り抜ける」",
  body:"トンネルに入って反対側から出るイメージ。go through はつらい経験の中を通り抜けること。",
  ex:`I went through a hard time.`,
  src:"Merriam-Webster “through”（in at one side and out at the opposite side of）" },

{ id:"prep-07", cat:"prep",
  title:"over と above",
  body:"over は上を覆ったり越えたりする動きがある。above は単に「より上にある」という位置関係だけを示す。",
  ex:`a bridge over the river / 100m above sea level`,
  src:"Merriam-Webster “over”（across）／“above”（in or to a higher place）" },

{ id:"prep-08", cat:"prep",
  title:"for は「向かう先」",
  body:"矢印の先を指すイメージ。leave for Tokyo は東京に向けて出発すること、This is for you. はあなたに向けたもの。",
  ex:`This is for you.`,
  src:"Cambridge Dictionary “for”（TOWARDS／intended to be given to）" },

{ id:"prep-09", cat:"prep",
  title:"with は「一緒に」から「道具」へ",
  body:"ナイフと一緒に切る、という感覚から「ナイフで切る」という道具の意味が生まれる。人と一緒にいる with と地続き。",
  ex:`Cut it with a knife.`,
  src:"Merriam-Webster “with”（by means of／instrumentality）" },

{ id:"prep-10", cat:"prep",
  title:"under は「下」から「最中」へ",
  body:"物理的に下にある状態から、何かの支配下にある状態へ広がる。工事の支配下にある＝工事中。",
  ex:`The road is under construction.`,
  src:"Merriam-Webster “under”（in or into a condition／under construction）" },

/* ---------- 第3章 語源 ---------- */
{ id:"org-01", cat:"origin",
  title:"nice はもともと「無知な」",
  body:"ラテン語 nescius（知らない）が語源。13世紀末の英語では「愚かな・無知な」という意味で使われていた。褒め言葉になったのはずっと後のこと。",
  ex:`Nice to meet you.`,
  src:"Merriam-Webster “nice”（Middle English「foolish, stupid」← Latin nescius「ignorant」）" },

{ id:"org-02", cat:"origin",
  title:"muscle は「小さなネズミ」",
  body:"ラテン語 musculus は「小さなネズミ」の意味。力こぶが動く様子が、皮膚の下を走るネズミのように見えたことから来ている。",
  ex:`build muscle`,
  src:"Merriam-Webster “muscle”（Latin musculus「muscle, little mouse」← mus「mouse」）" },

{ id:"org-03", cat:"origin",
  title:"Goodbye は祈りの言葉",
  body:"God be with ye（神があなたと共にありますように）が縮まった形。1570年代の godbwye という綴りが残っている。",
  ex:`Goodbye!`,
  src:"Merriam-Webster “goodbye”（a shortened and altered form of God be with you）" },

{ id:"org-04", cat:"origin",
  title:"OK は新聞の冗談",
  body:"1839年のボストンの新聞が all correct をわざと oll korrect と綴り、その頭文字を取ったもの。当時流行していた略語遊びの一つだった。",
  ex:`OK!`,
  src:"Merriam-Webster “OK”（an abbreviation of oll korrect ← all correct／1830年代末ボストンの新聞の略語流行）" },

{ id:"org-05", cat:"origin",
  title:"silly はもともと「祝福された」",
  body:"古い英語では「幸せな・祝福された」という意味だった。ドイツ語 selig（至福の）に、その古い意味が今も残っている。",
  ex:`Don't be silly.`,
  src:"Merriam-Webster “silly”（Middle English sely「happy」← Old English sǣlig）" },

{ id:"org-06", cat:"origin",
  title:"breakfast は「断食を破る」",
  body:"夜のあいだ何も食べない時間＝fast（断食）を break する食事、という成り立ち。だから朝食。",
  ex:`What did you have for breakfast?`,
  src:"Merriam-Webster “breakfast”（Middle English brekfast ← breken fast「to break one’s fast」）" },

{ id:"org-07", cat:"origin",
  title:"disaster は「悪い星」",
  body:"dis（悪い）＋ astro（星）。星の位置が悪いと災いが起きる、という占星術の考え方から生まれた言葉。",
  ex:`It was a disaster.`,
  src:"Merriam-Webster “disaster”（Italian disastro「an unfavorable position of a star」← astrum「star」）" },

{ id:"org-08", cat:"origin",
  title:"companion は「パンを一緒に食べる人」",
  body:"com（一緒に）＋ panis（パン）。同じパンを分け合う相手、というのが仲間の原義。",
  ex:`a travel companion`,
  src:"Merriam-Webster “companion”（Latin companio「one who eats with another」← com-＋panis「bread」）" },

{ id:"org-09", cat:"origin",
  title:"window は「風の目」",
  body:"古ノルド語 vindauga、つまり wind（風）＋ eye（目）。昔の窓はガラスのない穴で、そこから風が吹き込んでいた。",
  ex:`Open the window.`,
  src:"Merriam-Webster “window”（early Norse vindauga「wind’s eye」← vindr＋auga）" },

{ id:"org-10", cat:"origin",
  title:"quarantine は「40日」",
  body:"イタリア語 quaranta giorni（40日）から。疫病を避けるため、入港した船を40日間沖に留め置いた慣習が語源。",
  ex:`be in quarantine`,
  src:"Merriam-Webster “quarantine”（Italian quarantena「period of forty days」← quaranta「forty」）" },

/* ---------- 第4章 ネイティブの言い回し ---------- */
{ id:"phr-01", cat:"phrase",
  title:"I'm good. は「結構です」",
  body:"「もっといる？」に対して I'm good. と返せば「もう大丈夫です」という断り。good なのに断りになるので日本人がつまずきやすい。",
  ex:`"More coffee?" "I'm good, thanks."`,
  src:"Cambridge Dictionary “I’m good”（used to tell someone that you have everything that you need）" },

{ id:"phr-02", cat:"phrase",
  title:"You too!",
  body:"Have a nice day! と言われたら You too! と返すのが定番。相手の言葉をそのまま返す、短くて便利な一言。",
  ex:`"Have a nice day!" "You too!"`,
  src:"一般的な口語表現（辞書未確認）" },

{ id:"phr-03", cat:"phrase",
  title:"Not bad. は「結構いい」",
  body:"控えめに言っているだけで、中身はかなりプラス寄り。「悪くない」と訳すと冷たく聞こえるので注意。",
  ex:`"How was it?" "Not bad!"`,
  src:"Cambridge Dictionary “not bad”（good の語義）" },

{ id:"phr-04", cat:"phrase",
  title:"My bad.",
  body:"「ごめん、自分のミス」という軽い謝り方。friends 同士のくだけた場面で使う。",
  ex:`Oh, my bad.`,
  src:"Cambridge Dictionary “my bad”（idiom: 自分の非を認める言い方）" },

{ id:"phr-05", cat:"phrase",
  title:"I'm down.",
  body:"誘いに対する「乗った！」という返事。down だが落ち込んでいる意味ではないので、文脈を取り違えないように。",
  ex:`"Wanna grab lunch?" "I'm down."`,
  src:"一般的な口語表現（辞書未確認／Cambridge の見出しは “up for” = willing）" },

{ id:"phr-06", cat:"phrase",
  title:"Make sense?",
  body:"Do you understand? は相手の理解力を問う響きになることがある。説明のあとは「筋が通ってる？」と話の側を主語にするのが自然。",
  ex:`Does that make sense?`,
  src:"Cambridge Dictionary “make sense”（to be clear and easy to understand）" },

{ id:"phr-07", cat:"phrase",
  title:"Excuse me?↗",
  body:"語尾を上げると「え、何て言いました？」という聞き返しになる。下げると「すみません」。同じ言葉で意味が変わる。",
  ex:`Excuse me?`,
  src:"Cambridge Dictionary “excuse me”（聞き取れなかった時に聞き返す用法）" },

{ id:"phr-08", cat:"phrase",
  title:"Sounds good.",
  body:"提案に対する「いいね」。文頭の It が省略された形で、That sounds good. の省略形として日常的に使われる。",
  ex:`"Let's meet at six." "Sounds good."`,
  src:"Cambridge Dictionary “sound good”" },

{ id:"phr-09", cat:"phrase",
  title:"I'm on it.",
  body:"「今やってる／任せて」。on は接触のイメージなので、その仕事にすでに取りかかっている感じが出る。",
  ex:`"Can you check this?" "I'm on it."`,
  src:"Cambridge Dictionary “on it”（idiom, mainly US informal）" },

{ id:"phr-10", cat:"phrase",
  title:"Cheers はイギリスで「ありがとう」",
  body:"乾杯の言葉としてだけでなく、イギリスでは軽いお礼や別れ際の挨拶としても使われる。",
  ex:`Cheers, mate!`,
  src:"Cambridge Dictionary “cheers”（UK informal: thank you／goodbye）" }
];

window.MAMEBOOK_DATA = { chapters: CHAPTERS, pages: PAGES };
