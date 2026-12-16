//さくらの会話の流れ design/flowchart-sakura.md と同じ
//lines: ["だれ", "セリフ", "表情", "フラグ(あるときだけ出す)"]
//だれ: narr=地の文 me=あなた sakura=さくら

const SCENARIO = {

    //---- 1日目 出会い ----
    start: {
        bg: "danwa",
        hide: true,
        lines: [
            ["narr", "検査入院の二日目。夜中に目がさえて、談話室まで歩いてきた。"],
            ["narr", "誰もいないと思っていたのに、すみの席にひとり、女の人がいる。"],
            ["narr", "ピンク色のノートパソコン。キーをたたく音と、チョコのお菓子の袋。"]
        ],
        choices: [
            { text: "「何してるの？」", go: "meet_what" },
            { text: "「そのパソコン、ピンクでかわいいね」", go: "meet_pc", kokoro: 1 },
            { text: "だまって、少しはなれた席に座る", go: "meet_quiet" }
        ]
    },

    meet_what: {
        lines: [
            ["sakura", "……え、あ、えっと。", "troubled"],
            ["narr", "彼女はパソコンの画面を、そっと半分だけ閉じた。"],
            ["sakura", "ちょっと、遊んでただけ。", "normal"]
        ],
        go: "meet_name"
    },

    meet_pc: {
        lines: [
            ["sakura", "え、", "surprised"],
            ["sakura", "……でしょ。ピンク色で可愛いんだよ。", "happy"],
            ["narr", "ほんの少しだけ、声が明るくなった気がした。"]
        ],
        go: "meet_name"
    },

    meet_quiet: {
        lines: [
            ["narr", "しばらく、キーの音だけが聞こえていた。"],
            ["sakura", "……眠れないの？", "normal"],
            ["me", "うん、ちょっと。"],
            ["sakura", "私も。っていうか、私は夜型だからね。完全に夜型。", "normal"]
        ],
        go: "meet_name"
    },

    meet_name: {
        lines: [
            ["sakura", "私、さくらだよ。", "normal"],
            ["sakura", "さくらちゃんって呼んでくれたら嬉しいな。", "troubled"]
        ],
        choices: [
            { text: "「さくらちゃん、よろしくね」", go: "meet_choco", kokoro: 1 },
            { text: "「じゃあ、さくらさんで」", go: "meet_name_san" }
        ]
    },

    meet_name_san: {
        lines: [
            ["sakura", "……ふうん。まあ、いいけど。", "sulky"]
        ],
        go: "meet_choco"
    },

    meet_choco: {
        lines: [
            ["narr", "お菓子の袋が、こっちに少しだけ寄せられた。"],
            ["sakura", "チョコ。夜中はだいたいこれ食べてるの。", "normal"]
        ],
        choices: [
            { text: "「ありがとう、ひとつもらうね」", go: "meet_free", kokoro: 1 },
            { text: "「夜中にお菓子って、体は大丈夫なの？」", go: "meet_choco_worry", kokoro: -1 }
        ]
    },

    meet_choco_worry: {
        lines: [
            ["sakura", "みんなそれ言うんだよね。", "sulky"],
            ["sakura", "自分の体のことは、自分がいちばんわかってるよ。", "normal"]
        ],
        go: "meet_free"
    },

    meet_free: {
        lines: [
            ["sakura", "……なんか話してよ。私、自分から話すの、あんまり得意じゃないから。", "troubled"]
        ],
        free: { turns: 2 },
        go: "meet_end"
    },

    meet_end: {
        lines: [
            ["narr", "廊下のむこうから、看護師さんの足音が近づいてくる。"],
            ["sakura", "あ、見回りの時間だ。", "surprised"],
            ["sakura", "私、だいたい夜はここにいるから。", "normal"],
            ["sakura", "……またね。", "normal"],
            ["narr", "（一日目　おわり）"]
        ],
        go: "hub"
    },


    //---- 2〜4日目 話題を選ぶ ----
    hub: {
        hub: true
    },

    //スイーツ
    sw1: {
        lines: [
            ["me", "甘いものって好き？"],
            ["sakura", "好き。", "happy"],
            ["sakura", "スイーツの話なら、いくらでもできるよ。", "happy"]
        ],
        choices: [
            { text: "「いちばん好きなスイーツは？」", go: "sw2" },
            { text: "「お気に入りのお店ってある？」", go: "sw_shop" }
        ]
    },

    sw2: {
        lines: [
            ["sakura", "ええ、それは残酷な質問だな。", "troubled"],
            ["sakura", "だって私、全部のスイーツ好きだから。", "troubled"],
            ["sakura", "でも、あえて一つ選ぶとしたら、そうだな。", "normal"],
            ["sakura", "ティラミスが好きかな。", "happy"]
        ],
        choices: [
            { text: "「今度、ティラミス持ってくるよ」", go: "sw_promise", kokoro: 2, flag: "tiramisu" },
            { text: "「わかる、ティラミスおいしいよね」", go: "sw_end", kokoro: 1 }
        ]
    },

    sw_shop: {
        lines: [
            ["sakura", "お店？　入院してると、そんなに行けないからなあ。", "sulky"],
            ["sakura", "売店のお菓子なら、全部食べたことあるよ。", "normal"]
        ],
        go: "sw_end"
    },

    sw_promise: {
        lines: [
            ["sakura", "え、ほんとに？", "surprised"],
            ["sakura", "……あ、えっと。うん。", "troubled"],
            ["narr", "返事は小さかったけど、さくらちゃんはしばらくパソコンを見ないで、窓の外を見ていた。"]
        ],
        go: "sw_end"
    },

    sw_end: {
        lines: [
            ["sakura", "……甘いものの話してると、時間たつの早いな。", "normal"]
        ],
        free: { turns: 1 },
        go: "hub"
    },

    //パソコン
    pc1: {
        lines: [
            ["me", "いつもパソコンで何してるの？"],
            ["sakura", "ハッキング。", "normal"]
        ],
        choices: [
            { text: "「え、ハッキング？」", go: "pc2" },
            { text: "「すごい、かっこいいね」", go: "pc2b" }
        ]
    },

    pc2b: {
        lines: [
            ["sakura", "かっこいいとかじゃないよ。", "sulky"]
        ],
        go: "pc2"
    },

    pc2: {
        lines: [
            ["sakura", "昔はゲームが好きだったんだけど、ゲームって用意されたものを攻略するだけでしょ。", "normal"],
            ["sakura", "それだとつまらないなって思ったから。", "sulky"],
            ["sakura", "あとは、病室の中のちっぽけな私が大きくなれるのが、ハッキングだったんだよ。", "sad"]
        ],
        choices: [
            { text: "「ちっぽけなんかじゃないよ」", go: "pc_small" },
            { text: "「大きくなれるって、どんな感じ？」", go: "pc_feel", kokoro: 1 }
        ]
    },

    pc_small: {
        lines: [
            ["sakura", "……そういうの、どう返したらいいかわからないや。", "troubled"]
        ],
        go: "pc_end"
    },

    pc_feel: {
        lines: [
            ["sakura", "なんだろう。", "normal"],
            ["sakura", "体はここにあるのに、どこにでも行ける感じ、かな。", "normal"]
        ],
        go: "pc_end"
    },

    pc_end: {
        lines: [
            ["sakura", "あ、あとパソコンのパーツとか、つい買っちゃうな。", "happy"],
            ["sakura", "でもこのパソコンでいちばん気に入ってるのは、色。ピンク色で可愛いんだよ。", "happy"]
        ],
        go: "hub"
    },

    //好きな色
    c1: {
        lines: [
            ["me", "ピンク以外に好きな色ってある？"],
            ["sakura", "植物の緑色かな。", "normal"],
            ["sakura", "なんか、自分で生きてるって感じがして羨ましい。", "sad"]
        ],
        choices: [
            { text: "「今度、小さい植物を持ってこようか」", go: "c_plant", kokoro: 1, flag: "plant" },
            { text: "「さくらちゃんだって生きてるよ」", go: "c_alive" }
        ]
    },

    c_plant: {
        lines: [
            ["sakura", "……枯らしちゃいそう。", "surprised"],
            ["sakura", "でも、ちょっと見てみたいかも。", "normal"]
        ],
        go: "hub"
    },

    c_alive: {
        lines: [
            ["sakura", "そういうことじゃないんだよね。", "sulky"],
            ["sakura", "……まあ、いいや。", "normal"]
        ],
        go: "hub"
    },

    //あの写真（こころ3以上）
    p1: {
        bg: "byoushitsu",
        lines: [
            ["narr", "今夜は談話室にさくらちゃんがいなかった。"],
            ["narr", "病室の前を通ると、ドアが少し開いていて、中から小さく手まねきされた。"],
            ["sakura", "……今日はちょっと、こっちにいたくて。", "normal"],
            ["narr", "ベッドの横に、写真立てがひとつ置いてある。"],
            ["me", "その写真は？"],
            ["sakura", "あの友達との写真。", "normal"],
            ["me", "どこで撮ったの？"],
            ["sakura", "この病室だよ。", "normal"],
            ["sakura", "「定年退職したらふたりで遊びまくろうね」って言ってくれた友達がいたの。", "normal"],
            ["sakura", "1年後に生きてるかもわからない、働けるかどうかもわからない私が、働いて定年退職する未来を、当たり前に想像してくれた。", "sad"],
            ["sakura", "それがとっても嬉しかったな。", "sad"],
            ["sakura", "その子は、交通事故で死んじゃったんだ。", "sad"]
        ],
        choices: [
            { text: "なにも言わずに、そばにいる", go: "p_quiet", kokoro: 2 },
            { text: "「元気出して」", go: "p_genki", kokoro: -1 }
        ]
    },

    p_quiet: {
        bg: "byoushitsu",
        lines: [
            ["narr", "何も言えなかった。さくらちゃんも、しばらく何も言わなかった。"],
            ["sakura", "……生活は何も変わらなかったけど、心のどこかで、もう全部どうでもいいやって思ってる気がする。", "sad"],
            ["sakura", "でも、自分の命は手放したくないの。", "normal"],
            ["sakura", "なんでかなんて、わからないよ。でも、多分、病気に負けてたまるかって思うんだよね。", "sulky"]
        ],
        go: "p_end"
    },

    p_genki: {
        bg: "byoushitsu",
        lines: [
            ["sakura", "……うん。みんなそう言う。", "sulky"],
            ["narr", "さくらちゃんは写真から目をそらした。"]
        ],
        go: "p_end"
    },

    p_end: {
        bg: "byoushitsu",
        lines: [
            ["sakura", "もう遅いから。……おやすみ。", "normal"]
        ],
        go: "hub"
    },

    //わな：手伝う
    help1: {
        lines: [
            ["me", "何か手伝えることある？"],
            ["sakura", "周りが勝手に手を差し伸べてくるからなあ。", "sulky"],
            ["sakura", "自分でやった方が早いことばっかりだよ。", "sulky"],
            ["narr", "さくらちゃんは、またパソコンの画面に目を戻した。"]
        ],
        go: "hub_minus"
    },

    //わな：笑顔
    smile1: {
        lines: [
            ["me", "もっと笑ったら、絶対かわいいのに。"],
            ["sakura", "……嫌いなの。愛想よくニコニコしてるの。", "sulky"],
            ["sakura", "それに、あの子が死んじゃってから、本当に笑ったことなんてないかもしれないね。", "sad"]
        ],
        go: "hub_minus"
    },

    //こころ-1して戻る
    hub_minus: {
        kokoro: -1,
        go: "hub"
    },


    //---- 最後の夜 ----
    last: {
        bg: "danwa",
        lines: [
            ["narr", "明日、退院することになった。"],
            ["narr", "最後の夜、談話室に行くと、さくらちゃんはいつもの席にいた。"],
            ["me", "明日、退院なんだ。"],
            ["sakura", "……そっか。", "surprised"],
            ["sakura", "よかったじゃん。", "normal"],
            ["sakura", "ティラミス、まだもらってないんだけど。", "sulky", "tiramisu"],
            ["sakura", "あと植物も。……まあ、いいけど。", "normal", "plant"]
        ],
        choices: [
            { text: "「元気になったら、一緒に山登りに行こう」", go: "end_invite" },
            { text: "「退院しても、また会いに来るね」", go: "end_visit" },
            { text: "「無理しないで、体を大事にしてね」", go: "end_enryo" }
        ]
    },

    end_invite: {
        lines: [
            ["sakura", "え、", "surprised"],
            ["sakura", "……山登り？　私と？", "surprised"],
            ["sakura", "病弱だから、みんないろいろ遠慮するんだよ。誘われたの、すごく久しぶりで、ちょっとびっくりした。", "troubled"],
            ["sakura", "今の体じゃ無理なんだけどね。", "normal"]
        ],
        branch: [
            { kokoro: 6, go: "end_good" }
        ],
        go: "end_normal"
    },

    end_good: {
        lines: [
            ["me", "山の上に立てたら、何したい？"],
            ["sakura", "山の上なんて行ったことないからわかんないな。", "normal"],
            ["sakura", "山の上に立ちたいだけじゃ、十分じゃないの？", "smile"],
            ["narr", "そう言ったさくらちゃんの口の端が、少しだけ上がっていた。"],
            ["sakura", "……あれ。今の私、ちょっと笑ってたかも。", "surprised"],
            ["sakura", "あの子が死んじゃってから、本当に笑ったことなんて、なかったのにな。", "smile"],
            ["sakura", "……待っててよ。病気に負けてたまるかって、思ってるから。", "smile"]
        ],
        end: { title: "ちょっと笑ってたかも", id: "good" }
    },

    end_normal: {
        lines: [
            ["sakura", "……考えとく。", "troubled"],
            ["narr", "返事はそれだけだった。でもその夜は、いつもより長く、キーの音が止まっていた。"]
        ],
        end: { title: "考えとく", id: "normal" }
    },

    end_visit: {
        lines: [
            ["sakura", "うん。私、だいたい夜はここにいるから。", "normal"],
            ["sakura", "……夜型だからね。完全に夜型。", "normal"]
        ],
        end: { title: "またね", id: "visit" }
    },

    end_enryo: {
        lines: [
            ["sakura", "……うん。ありがと。", "sulky"],
            ["sakura", "みんな、そう言うんだよね。", "sad"],
            ["narr", "さくらちゃんは画面に目を戻した。キーの音が、いつもより大きく聞こえた。"]
        ],
        end: { title: "いつもの言葉", id: "enryo" }
    }
};


//2〜4日目に選べる話題
const TOPICS = [
    { text: "甘いものの話をする", go: "sw1" },
    { text: "パソコンの話をする", go: "pc1" },
    { text: "好きな色の話をする", go: "c1" },
    { text: "（病室のほうへ行ってみる）", go: "p1", need: 4 },
    { text: "「何か手伝えることある？」", go: "help1" },
    { text: "「もっと笑ったらいいのに」", go: "smile1" }
];

const VISITS = 3;//話せる夜の数

const DAY_TEXT = [
    "二日目の夜。談話室に行くと、さくらちゃんがいつもの席にいた。",
    "三日目の夜。今夜もキーの音が聞こえる。",
    "四日目の夜。窓の外は雨だった。"
];

const ENDINGS = [
    { id: "good", title: "ちょっと笑ってたかも" },
    { id: "normal", title: "考えとく" },
    { id: "visit", title: "またね" },
    { id: "enryo", title: "いつもの言葉" }
];
