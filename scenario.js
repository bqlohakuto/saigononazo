// openingScenario / firstRoomScenario に収録するシナリオ本文の実装上の正本はこのファイル。
// SCENARIO.md は読みやすい原稿ビューとして、この内容に同期する。
// LOG ID は文章から生成せず、並び替えても既存の ID を維持する。
// 文章を分割して表示する場合は、共通処理で各部分の連番を ID の末尾に付ける。
// オープニング
const openingScenario = [
    { logId: "opening_01", logType: "narration", speaker: "ト書き", text: "目の前が赤く染まり、耳障りな音が頭の奥で鳴り響く。" },
    { logId: "opening_02", logType: "narration", speaker: "ト書き", text: "視界は、ゆっくりと暗闇に沈んでいく。" },
    { logId: "opening_03", logType: "narration", speaker: "ト書き", text: "……どれだけの時間が過ぎただろうか。" },
    { logId: "opening_04", logType: "narration", speaker: "ト書き", text: "瞼が重い。" },
    { logId: "opening_05", logType: "narration", speaker: "ト書き", text: "閉じた瞼の向こうに、強い光を感じる。" },
    { logId: "opening_06", logType: "narration", speaker: "ト書き", text: "ゆっくりと瞼を開ける。" },
    { logId: "opening_07", logType: "narration", speaker: "ト書き", text: "真っ白だった視界が、少しずつ輪郭を取り戻していく。" },
    { logId: "opening_08", logType: "narration", speaker: "ト書き", text: "目に映ったのは、白い壁だった。" },
    { logId: "opening_09", logType: "narration", speaker: "ト書き", text: "天井の照明が、痛いほど白く部屋を照らしている。" },
    { logId: "opening_10", logType: "narration", speaker: "主人公", thought: true, text: "ここは……？" },
    { logId: "opening_11", logType: "narration", speaker: "ト書き", text: "目に映るのは白い壁だけだった。" },
    { logId: "opening_13", logType: "narration", speaker: "ト書き", text: "天井を見上げていると、不意に後ろから声がした。" },
    { logId: "opening_12", logType: "dialogue", speaker: "ハナ", text: "よかった、気がついたんだね" },
    { logId: "opening_14", logType: "narration", speaker: "ト書き", text: "はっとして振り向くと、そこには白髪の女性が、静かに立っていた。" },
    { logId: "opening_15", logType: "dialogue", speaker: "主人公", text: "あなたは……？" },
    { logId: "opening_16", logType: "narration", speaker: "ト書き", text: "反射的に、問いかける。" },
    { logId: "opening_17", logType: "narration", speaker: "ト書き", text: "彼女は少し眉をひそめ、しばらく黙ったあと、ゆっくりと口を開いた。" },
    { logId: "opening_18", logType: "dialogue", speaker: "ハナ", text: "ごめんね。いまは、何も言えないの" },
    { logId: "opening_19", logType: "dialogue", speaker: "ハナ", text: "きみは……自分のこと、わかる？" },
    { logId: "opening_20", logType: "dialogue", speaker: "主人公", text: "自分のこと……？" },
    { logId: "opening_21", logType: "narration", speaker: "ト書き", text: "問いかけるように、自分でもその言葉を繰り返す。" },
    { logId: "opening_22", logType: "narration", speaker: "主人公", thought: true, text: "僕は……" },
    { logId: "opening_23", logType: "narration", speaker: "主人公", thought: true, text: "名前は……？" },
    { logId: "opening_24", logType: "narration", speaker: "主人公", thought: true, text: "どうやって、ここに来たんだ……？" },
    { logId: "opening_24_response", logType: "dialogue", speaker: "ハナ", text: "わからない……よね" },
    { logId: "opening_25", logType: "dialogue", speaker: "ハナ", text: "混乱してると思うけど、大丈夫" },
    { logId: "opening_26", logType: "dialogue", speaker: "ハナ", text: "君が忘れていることは、きっと思い出せる" },
    { logId: "opening_27", logType: "dialogue", speaker: "ハナ", text: "わたしも、記憶を取り戻すのを手伝うから" },
    { logId: "opening_28", logType: "dialogue", speaker: "主人公", text: "記憶を取り戻す……？　どうやって？" },
    { logId: "opening_29", logType: "dialogue", speaker: "ハナ", text: "それは、この先に進めばわかるよ" },
    { logId: "opening_30", logType: "narration", speaker: "ト書き", text: "彼女は、僕の後ろを指さした。" },
    { logId: "opening_31", logType: "narration", speaker: "ト書き", text: "振り返ると、先ほどまで何もなかったはずの白い壁に、一つの扉が現れていた。" },
    { logId: "opening_32", logType: "narration", speaker: "ト書き", text: "まるで最初からそこにあったかのように。" },
    { logId: "opening_33", logType: "narration", speaker: "ト書き", text: "そして、こちらを誘っているかのように。" },
    { logId: "opening_34", logType: "dialogue", speaker: "主人公", text: "一体、何が起きているんだ……？" },
    { logId: "opening_35", logType: "narration", speaker: "ト書き", text: "突然の出来事に、頭の整理が追いつかない。" },
    { logId: "opening_36", logType: "dialogue", speaker: "ハナ", text: "……びっくりするよね" },
    { logId: "opening_37", logType: "dialogue", speaker: "ハナ", text: "でも、大丈夫。焦らなくていいから" },
    { logId: "opening_37_gesture", logType: "narration", speaker: "ト書き", text: "彼女はそう言って、静かに微笑んだ。" },
    { logId: "opening_exit_01", logType: "narration", speaker: "ト書き", text: "僕は一度、彼女のほうを振り返った。" },
    { logId: "opening_exit_02", logType: "narration", speaker: "ト書き", text: "彼女は何も言わず、小さくうなずいた。" },
    { logId: "opening_exit_03", logType: "narration", speaker: "主人公", thought: true, text: "まだ、わからないことばかりだ。" },
    { logId: "opening_exit_04", logType: "narration", speaker: "主人公", thought: true, text: "それでも、ここに留まっていても何も変わらない。" },
    { logId: "opening_38", logType: "narration", speaker: "ト書き", text: "僕は意を決してドアノブへと手を伸ばした。" },
    { logId: "opening_39", logType: "narration", speaker: "ト書き", text: "その瞬間、扉がひとりでに開く。" },
    { logId: "opening_40", logType: "narration", speaker: "ト書き", text: "扉の向こうへ、身体が吸い込まれていくような感覚に襲われた。" },
    { logId: "opening_41", logType: "narration", speaker: "ト書き", text: "視界が、瞬く間にまばゆい光に包まれていく。" },
    { logId: "opening_42", logType: "dialogue", speaker: "ハナ", text: "大丈夫。わたしが一緒にいるから" },
    { logId: "opening_43", logType: "dialogue", speaker: "ハナ", text: "最後の謎が解けるまで……" }
];

// プロローグの自由調査。女性の正体・仮名は第一の部屋まで明かさない。
const openingIntroEndId = "opening_37_gesture";
const openingExitStartId = "opening_exit_01";
const openingTopics = [
    { id: "about", label: "あなたについて", lines: [
        { logId: "opening_topic_about_01", logType: "dialogue", speaker: "主人公", text: "……あなたは、一体誰なんですか？" },
        { logId: "opening_topic_about_02", logType: "dialogue", speaker: "ハナ", text: "ごめんね。今はまだ、話せないの" },
        { logId: "opening_topic_about_03", logType: "dialogue", speaker: "主人公", text: "どうしてですか？" },
        { logId: "opening_topic_about_04", logType: "dialogue", speaker: "ハナ", text: "……それも、まだ秘密" },
        { logId: "opening_topic_about_05", logType: "dialogue", speaker: "主人公", text: "……秘密ばかりですね" },
        { logId: "opening_topic_about_06", logType: "dialogue", speaker: "ハナ", text: "そうだね。ごめんね" }
    ] },
    { id: "place", label: "この場所について", lines: [
        { logId: "opening_topic_place_01", logType: "dialogue", speaker: "主人公", text: "ここは、どこなんですか？" },
        { logId: "opening_topic_place_02", logType: "dialogue", speaker: "ハナ", text: "……今は、うまく説明できないんだ" },
        { logId: "opening_topic_place_03", logType: "dialogue", speaker: "主人公", text: "外に出ることはできるんですか？" },
        { logId: "opening_topic_place_04", logType: "dialogue", speaker: "ハナ", text: "あの扉の先に進めば、何かわかると思うよ" },
        { logId: "opening_topic_place_05", logType: "dialogue", speaker: "主人公", text: "……そうですか" }
    ] },
    { id: "memory", label: "記憶について", lines: [
        { logId: "opening_topic_memory_01", logType: "dialogue", speaker: "主人公", text: "自分のことが何も思い出せないなんて……" },
        { logId: "opening_topic_memory_02", logType: "dialogue", speaker: "主人公", text: "……本当に、元に戻れるんでしょうか" },
        { logId: "opening_topic_memory_03", logType: "dialogue", speaker: "ハナ", text: "……不安だよね" },
        { logId: "opening_topic_memory_04", logType: "dialogue", speaker: "ハナ", text: "でも、無理に思い出そうとしなくてもいいよ" },
        { logId: "opening_topic_memory_05", logType: "dialogue", speaker: "ハナ", text: "少しずつ、思い出していこう" }
    ] },
    { id: "door", label: "扉について", lines: [
        { logId: "opening_topic_door_01", logType: "dialogue", speaker: "主人公", text: "あの扉は……何なんですか？" },
        { logId: "opening_topic_door_02", logType: "dialogue", speaker: "ハナ", text: "先へ進むための扉だよ" },
        { logId: "opening_topic_door_03", logType: "dialogue", speaker: "主人公", text: "……あなたも一緒に来るんですか？" },
        { logId: "opening_topic_door_04", logType: "dialogue", speaker: "ハナ", text: "もちろん" },
        { logId: "opening_topic_door_05", logType: "dialogue", speaker: "ハナ", text: "君をひとりにはしないよ" }
    ] }
];
const openingDoorFirst = [
    { logId: "opening_inspect_door_01", logType: "narration", speaker: "ト書き", text: "目の前に、白い扉がある。" },
    { logId: "opening_inspect_door_02", logType: "narration", speaker: "ト書き", text: "さっきまで、ここには何もなかったはずだ。" },
    { logId: "opening_inspect_door_03", logType: "narration", speaker: "ト書き", text: "そっとドアノブに触れる。" },
    { logId: "opening_inspect_door_04", logType: "narration", speaker: "ト書き", text: "冷たい感触が、手のひらに伝わってきた。" },
    { logId: "opening_inspect_door_05", logType: "narration", speaker: "主人公", thought: true, text: "……本当に、この先に進むしかないのか" }
];
// 二度目は長い調査文を繰り返さず選択肢に進む。
const openingExitScenario = openingScenario.slice(openingScenario.findIndex(line => line.logId === openingExitStartId));

// 第一の部屋。調査・会話・回想もここを正本とし、script.js には進行だけを持たせる。
// アップロード原稿の重複する導入は hanaFirst に統合。吹奏楽音源の再生タイミングは script.js で管理する。
const firstRoomScenario = {
    melody: ["ソ", "ラ", "ファ", "ミ", "ド", "レ", "ド", "シ"],
    introduction: [
        { logId: "room1_entry_01", logType: "narration", speaker: "ト書き", text: "まばゆい光が、ゆっくりと薄れていく。" },
        { logId: "room1_entry_02", logType: "narration", speaker: "ト書き", text: "気がつくと、さっきまでとは違う部屋に立っていた。" },
        { logId: "room1_entry_03", logType: "narration", speaker: "ト書き", text: "正面の扉のそばには、先ほどの女性が立っている。" }
    ],
    hanaFirst: [
        { logId: "room1_hana_first_01", logType: "dialogue", speaker: "主人公", text: "……そういえば、何て呼んだらいいですか？" },
        { logId: "room1_hana_first_02", logType: "dialogue", speaker: "ハナ", text: "あっ、そうだ。まだ名前も言ってなかったね" },
        { logId: "room1_hana_first_03", logType: "dialogue", speaker: "ハナ", text: "ハナって呼んで！" },
        { logId: "room1_hana_first_04", logType: "dialogue", speaker: "主人公", text: "ハナさん……ですか？" },
        { logId: "room1_hana_first_05", logType: "dialogue", speaker: "ハナ", text: "そう！　ハナ！" },
        { logId: "room1_hana_first_06", logType: "dialogue", speaker: "主人公", text: "ハナさんは……ここで何をしているんですか？" },
        { logId: "room1_hana_first_07", logType: "dialogue", speaker: "ハナ", text: "わたしは、君の案内役……かな" },
        { logId: "room1_hana_first_08", logType: "dialogue", speaker: "主人公", text: "案内役？" },
        { logId: "room1_hana_first_09", logType: "dialogue", speaker: "ハナ", text: "うん。君が忘れてしまった記憶を、少しずつ思い出すお手伝いをするの" },
        { logId: "room1_hana_first_10", logType: "dialogue", speaker: "主人公", text: "……どうやって？" },
        { logId: "room1_hana_first_puzzle_intro_01", logType: "dialogue", speaker: "ハナ", text: "これから、いくつかの謎を解いてもらうよ" },
        { logId: "room1_hana_first_puzzle_intro_02", logType: "dialogue", speaker: "主人公", text: "謎解き……ですか？" },
        { logId: "room1_hana_first_puzzle_intro_03", logType: "dialogue", speaker: "ハナ", text: "そう！　謎を解くことで、忘れていたことを思い出せるはずだから" },
        { logId: "room1_hana_first_13", logType: "dialogue", speaker: "ハナ", text: "わからないことがあったら、わたしに聞いてね！" },
    ],
    hanaAbout: [
        { logId: "room1_hana_about_01", logType: "dialogue", speaker: "主人公", text: "あの、ハナさん" },
        { logId: "room1_hana_about_02", logType: "dialogue", speaker: "ハナ", text: "なに？" },
        { logId: "room1_hana_about_03", logType: "dialogue", speaker: "主人公", text: "やっぱり、あなたのことは何も教えてもらえないんですか？" },
        { logId: "room1_hana_about_04", logType: "dialogue", speaker: "ハナ", text: "うーん……今は、まだね" },
        { logId: "room1_hana_about_05", logType: "dialogue", speaker: "主人公", text: "今は？" },
        { logId: "room1_hana_about_06", logType: "dialogue", speaker: "ハナ", text: "そのうち、わかるよ" },
        { logId: "room1_hana_about_07", logType: "dialogue", speaker: "主人公", text: "……ずいぶん曖昧ですね" },
        { logId: "room1_hana_about_08", logType: "dialogue", speaker: "ハナ", text: "そういう役目なの" },
        { logId: "room1_hana_about_09", logType: "dialogue", speaker: "主人公", text: "役目……？" },
        { logId: "room1_hana_about_10", logType: "dialogue", speaker: "ハナ", text: "それも、まだ秘密！" },
        { logId: "room1_hana_about_11", logType: "dialogue", speaker: "主人公", text: "……わかりました" },
        { logId: "room1_hana_about_12", logType: "dialogue", speaker: "ハナ", text: "ごめんね。でも、必要なときが来たらちゃんと話すから" }
    ],
    hanaRoom: [
        { logId: "room1_hana_room_01", logType: "dialogue", speaker: "主人公", text: "この部屋って……一体" },
        { logId: "room1_hana_room_02", logType: "dialogue", speaker: "ハナ", text: "何か、見覚えのあるものはない？" },
        { logId: "room1_hana_room_03", logType: "dialogue", speaker: "主人公", text: "見覚えのあるものですか？……ない、と思います……" },
        { logId: "room1_hana_room_04", logType: "dialogue", speaker: "ハナ", text: "この部屋は、君の記憶でできているの" },
        { logId: "room1_hana_room_05", logType: "dialogue", speaker: "ハナ", text: "君が忘れているだけで、きっとどこかに記憶を取り戻す手がかりがあるよ" }
    ],
    hanaFirstPuzzle: [
        { logId: "room1_hana_first_puzzle_01", logType: "dialogue", speaker: "主人公", text: "さっき言ってた最初の謎って、どこにあるんですか？" },
        { logId: "room1_hana_before_question_01", logType: "dialogue", speaker: "ハナ", text: "まずは部屋を調べてみようか。何か気になるものはない？" }
    ],
    hanaPoster: [
        { logId: "room1_hana_poster_01", logType: "dialogue", speaker: "ハナ", text: "♪〜〜♪" },
        { logId: "room1_hana_poster_02", logType: "narration", speaker: "主人公", thought: true, text: "声をかけたが、気づかずに歌っている。もう一度声をかけた" },
        { logId: "room1_hana_poster_03", logType: "dialogue", speaker: "主人公", text: "ハナさん？" },
        { logId: "room1_hana_poster_04", logType: "dialogue", speaker: "ハナ", text: "わっ、ごめん！　聞いてた？" },
        { logId: "room1_hana_poster_05", logType: "dialogue", speaker: "ハナ", text: "ちょっと恥ずかしいな……懐かしくなっちゃって" },
        { logId: "room1_hana_poster_06", logType: "dialogue", speaker: "主人公", text: "音楽って、ポスターに書かれている曲名のことでしょうか？" },
        { logId: "room1_hana_poster_07", logType: "dialogue", speaker: "ハナ", text: "うーん……そうかもしれないね" },
        { logId: "room1_hana_poster_08", logType: "dialogue", speaker: "ハナ", text: "でも、曲名がこんなにたくさんあると、どれなのか迷うね" }
    ],
    hanaPhone: [
        { logId: "room1_hana_phone_01", logType: "dialogue", speaker: "主人公", text: "この携帯、誰のものなんでしょうか？" },
        { logId: "room1_hana_phone_02", logType: "dialogue", speaker: "ハナ", text: "どうだろうね。何か気になることはあった？" },
        { logId: "room1_hana_phone_03", logType: "dialogue", speaker: "主人公", text: "……もう少し、メールを読んでみます" }
    ],
    hanaPiano: [
        { logId: "room1_hana_piano_01", logType: "dialogue", speaker: "主人公", text: "ハナさんはピアノ、弾けますか？" },
        { logId: "room1_hana_piano_02", logType: "dialogue", speaker: "ハナ", text: "少しならね" },
        { logId: "room1_hana_piano_03", logType: "dialogue", speaker: "主人公", text: "僕は、あまり弾けないんです" },
        { logId: "room1_hana_piano_04", logType: "dialogue", speaker: "ハナ", text: "そうなんだ。でも、音を鳴らすだけでも楽しいよね" }
    ],
    // ヒント1〜4: 扉の謎を確認後、プレイヤーが各段階を読むたびに次のヒントを解放する。調査状況による制限なし。
    hanaHints: [
        [
            { logId: "room1_hana_after_question_01", logType: "dialogue", speaker: "主人公", text: "『会話に隠された、音楽を奏でよ』……" },
            { logId: "room1_hana_after_question_02", logType: "dialogue", speaker: "ハナ", text: "『会話』と『音楽』、一度に考えると難しいよね" },
            { logId: "room1_hana_hint1_03", logType: "dialogue", speaker: "ハナ", text: "まずは、それぞれが何を指しているか考えてみよっか" }
        ],
        [
            { logId: "room1_hana_hint2_01", logType: "dialogue", speaker: "ハナ", text: "ポスターの曲名と、スマートフォンのメールを見比べてみよう。" },
            { logId: "room1_hana_hint2_02", logType: "dialogue", speaker: "ハナ", text: "メールの中に、ある曲から音を連想できる言葉がないかな？" }
        ],
        [
            { logId: "room1_hana_hint3_01", logType: "dialogue", speaker: "ハナ", text: "メールって、受信と送信に分かれているよね" },
            { logId: "room1_hana_hint3_02", logType: "dialogue", speaker: "ハナ", text: "両方のメールを、時刻の古い順につなげると、一つの会話になるよ。" }
        ],
        [
            { logId: "room1_hana_hint4_01", logType: "dialogue", speaker: "ハナ", text: "曲名を見て、音階を思い浮かべるものはなかった？" },
            { logId: "room1_hana_hint4_02", logType: "dialogue", speaker: "ハナ", text: "『ドレミのうた』の連想を使って、一通につき一つの音を探してみて。会話の順に八つの音を並べて、ピアノで奏でよう。" }
        ]
    ],
    // ヒント4を読み終えたプレイヤーだけが任意で確認できる音階の連想例。正解の8音の順番は示さない。
    scaleReference: [
        { note: "ド", example: "ドーナツ" },
        { note: "レ", example: "レモン" },
        { note: "ミ", example: "みんな" },
        { note: "ファ", example: "ファイト" },
        { note: "ソ", example: "青い空(空)" },
        { note: "ラ", example: "ラッパ（トランペットなど）" },
        { note: "シ", example: "幸せ" }
    ],
    doorIntroduction: [
        { logId: "room1_door_first_01", logType: "investigation", speaker: "ト書き", text: "扉を調べた。" },
        { logId: "room1_door_wooden", logType: "investigation", speaker: "ト書き", text: "木製の扉だ。" },
        { logId: "room1_door_first_02", logType: "investigation", speaker: "ト書き", text: "ドアノブを回してみた。" },
        { logId: "room1_door_locked_dialogue", logType: "dialogue", speaker: "主人公", text: "……開かない" },
        { logId: "room1_door_lock_thought", logType: "investigation", speaker: "ト書き", text: "鍵がかかっているのだろうか。" },
        { logId: "room1_door_question_noticed", logType: "investigation", speaker: "ト書き", text: "よく見ると、扉には文字が刻まれている。" }
    ],
    doorQuestion: [
        { logId: "room1_door_question_01", logType: "investigation", speaker: "問題文", text: "会話に隠された、音楽を奏でよ" },
        { logId: "room1_door_question_02", logType: "dialogue", speaker: "主人公", text: "……これが、最初の謎？" },
        { logId: "room1_door_question_03", logType: "dialogue", speaker: "主人公", text: "会話に隠された、音楽……？" }
    ],
    doorRepeat: [
        { logId: "room1_door_repeat_01", logType: "investigation", speaker: "ト書き", text: "扉には文字が刻まれている。" },
        { logId: "room1_door_repeat_02", logType: "investigation", speaker: "問題文", text: "会話に隠された、音楽を奏でよ" }
    ],
    poster: [
        { logId: "room1_poster_checked", logType: "investigation", speaker: "ト書き", text: "ポスターを調べた。" },
        { logId: "room1_poster_01", logType: "investigation", speaker: "主人公", thought: true, text: "〇〇市立第三中学校、吹奏楽部……第28回サマーコンサート" },
        { logId: "room1_poster_02", logType: "investigation", speaker: "主人公", thought: true, text: "8月13日、日曜日。18時30分開演……" },
        { logId: "room1_poster_03", logType: "investigation", speaker: "主人公", thought: true, text: "演奏曲は、青春アミーゴ、宙船、水戸黄門のテーマ、きよしのズンドコ節、アンパンマンのマーチ、ドレミのうた、世界に一つだけの花……など" },
        { logId: "room1_poster_04", logType: "narration", speaker: "主人公", thought: true, text: "なんだか、懐かしい感じがする" },
    ],
    phoneIntroduction: [
        { logId: "room1_phone_introduction_01", logType: "investigation", speaker: "ト書き", text: "机の上に携帯電話が置かれている。" },
        { logId: "room1_phone_introduction_02", logType: "investigation", speaker: "ト書き", text: "画面を開くと、メールボックスが表示された。" }
    ],
    phoneAfterAllMail: [
        { logId: "room1_phone_all_mail_01", logType: "narration", speaker: "主人公", thought: true, text: "吹奏楽部の先輩と後輩のやり取りみたいだな" },
        { logId: "room1_phone_all_mail_02", logType: "narration", speaker: "主人公", thought: true, text: "……ただのメールなのに、なんだか懐かしい" },
        { logId: "room1_phone_all_mail_03", logType: "narration", speaker: "主人公", thought: true, text: "この二人は、一体……？" },
    ],
    phoneMail: {
        inbox: [
            { logId: "room1_phone_inbox_01", logType: "investigation", id: "inbox-1", from: "先輩", time: "20:15", subject: "今日の練習お疲れさま！", text: "帰り道に見た空、夕焼けがすごくきれいだったね。\n\n今日も練習お疲れさま！" },
            { logId: "room1_phone_inbox_02", logType: "investigation", id: "inbox-2", from: "先輩", time: "20:17", subject: "Re.Re. 今日の練習お疲れさま！", text: "この調子なら本番も大丈夫！\n\nファイト！" },
            { logId: "room1_phone_inbox_03", logType: "investigation", id: "inbox-3", from: "先輩", time: "20:19", subject: "Re.Re.Re.Re. 今日の練習お疲れさま！", text: "そうだ！\n\n明日の練習が終わったら、一緒にドーナツ食べに行かない？\n\n期間限定のメニューが出たんだって！" },
            { logId: "room1_phone_inbox_04", logType: "investigation", id: "inbox-4", from: "先輩", time: "20:21", subject: "Re.Re.Re.Re.Re.Re. 今日の練習お疲れさま！", text: "じゃあ決まり！\n\nドーナツいっぱいたべたいな！" }
        ],
        sent: [
            { logId: "room1_phone_sent_01", logType: "investigation", id: "sent-1", to: "先輩", time: "20:16", subject: "Re. 今日の練習お疲れさま！", text: "お疲れさまです！\n\nありがとうございます。\n\nトランペット、もっと上手くなれるように頑張ります！" },
            { logId: "room1_phone_sent_02", logType: "investigation", id: "sent-2", to: "先輩", time: "20:18", subject: "Re.Re.Re. 今日の練習お疲れさま！", text: "はい！\n\nみんなと一緒なら、最後まで頑張れそうです。" },
            { logId: "room1_phone_sent_03", logType: "investigation", id: "sent-3", to: "先輩", time: "20:20", subject: "Re.Re.Re.Re.Re. 今日の練習お疲れさま！", text: "行きたいです！新メニュー　塩レモンのやつですよね！僕も食べたかったんです！" },
            { logId: "room1_phone_sent_04", logType: "investigation", id: "sent-4", to: "先輩", time: "20:22", subject: "Re.Re.Re.Re.Re.Re.Re. 今日の練習お疲れさま！", text: "そんなに食べるんですか？笑\n\n先輩たちと一緒に演奏できて、本当に幸せです。\n\n練習頑張ります！" }
        ]
    },
    pianoIntroduction: [
        { logId: "room1_piano_introduction_01", logType: "investigation", speaker: "ト書き", text: "鍵盤を指で押してみる。" },
        { logId: "room1_piano_introduction_02", logType: "investigation", speaker: "ト書き", text: "澄んだ音が、部屋に響いた。" },
        { logId: "room1_piano_introduction_03", logType: "narration", speaker: "主人公", thought: true, text: "ドレミの場所くらいならわかるけど……" },
        { logId: "room1_piano_introduction_04", logType: "narration", speaker: "主人公", thought: true, text: "ピアノで演奏なんて、できるかな？" }
    ],
    pianoIncorrect: [
        { logId: "room1_piano_incorrect", logType: "investigation", speaker: "ト書き", text: "何も起こらない。" },
        { logId: "room1_piano_incorrect_02", logType: "investigation", speaker: "ト書き", text: "どうやら、違ったようだ。" }
    ],
    pianoCorrect: [
        { logId: "room1_piano_correct", logType: "investigation", speaker: "ト書き", text: "ソ・ラ・ファ・ミ・ド・レ・ド・シ♪" },
        { logId: "room1_piano_correct_02", logType: "narration", speaker: "ト書き", text: "ピアノの音が止まる。" },
        { logId: "room1_piano_correct_03", logType: "narration", speaker: "ト書き", text: "その直後――" },
        { logId: "room1_piano_correct_04", logType: "narration", speaker: "ト書き", text: "どこからか、音楽が聴こえてきた。" },
        { logId: "room1_piano_correct_05", logType: "dialogue", speaker: "主人公", text: "この曲は……" },
        { logId: "room1_piano_correct_06", logType: "narration", speaker: "ト書き", text: "視界が、ゆっくりと揺らぐ。" },
        { logId: "room1_piano_correct_07", logType: "narration", speaker: "ト書き", text: "懐かしい音に包まれ、意識が遠のいていく。" }
    ],
    memory: [
        { logId: "room1_memory_music_room_01", logType: "narration", speaker: "ト書き", text: "放課後の音楽室。" },
        { logId: "room1_memory_music_room_02", logType: "narration", speaker: "ト書き", text: "いくつもの楽器の音が重なり、部屋いっぱいに響いている。" },
        { logId: "room1_memory_music_room_03", logType: "narration", speaker: "ト書き", text: "指揮に合わせて、トランペットを構える。" },
        { logId: "room1_memory_music_room_04", logType: "narration", speaker: "ト書き", text: "息を吸い込み、音を出す。" },
        { logId: "room1_memory_music_room_05", logType: "narration", speaker: "ト書き", text: "少しだけ音が揺れた。" },
        { logId: "room1_memory_music_room_06", logType: "narration", speaker: "ト書き", text: "隣から聞こえる先輩たちの演奏は、ずっと安定している。" },
        { logId: "room1_memory_music_room_07", logType: "narration", speaker: "主人公", thought: true, text: "やっぱり、まだまだだな……" },
        { logId: "room1_memory_music_room_08", logType: "narration", speaker: "ト書き", text: "もう一度、譜面に目を戻す。" },
        { logId: "room1_memory_music_room_09", logType: "narration", speaker: "ト書き", text: "何度か同じ場所を繰り返し、ようやく音が揃ってきたころ――。" },
        { logId: "room1_memory_music_room_10", logType: "dialogue", speaker: "顧問", text: "はい、今日はここまで！　パートリーダーは、このあと私のところに来るように" },
        { logId: "room1_memory_music_room_11", logType: "dialogue", speaker: "部長", text: "ありがとうございました！" },
        { logId: "room1_memory_music_room_12", logType: "dialogue", speaker: "部員全員", text: "ありがとうございました！" },
        { logId: "room1_memory_music_room_13", logType: "narration", speaker: "ト書き", text: "顧問が楽譜をまとめ、席を立つ。" },
        { logId: "room1_memory_music_room_14", logType: "narration", speaker: "ト書き", text: "張りつめていた空気がほどけ、部員たちがそれぞれ楽器を片づけ始めた。" },
        { logId: "room1_memory_music_room_15", logType: "narration", speaker: "ト書き", text: "ケースにトランペットをしまっていると、後ろから声をかけられる。" },
        { logId: "room1_memory_music_room_16", logType: "dialogue", speaker: "先輩", text: "今日、すごく良くなってたじゃん！" },
        { logId: "room1_memory_music_room_17", logType: "dialogue", speaker: "主人公", text: "え……本当ですか？" },
        { logId: "room1_memory_music_room_18", logType: "dialogue", speaker: "先輩", text: "うん。だいぶ安定してきてた！" },
        { logId: "room1_memory_music_room_19", logType: "dialogue", speaker: "先輩", text: "先生も褒めてたよ。あとは、もう少しロングトーンの練習を増やそうって" },
        { logId: "room1_memory_music_room_20", logType: "dialogue", speaker: "主人公", text: "ありがとうございます。やっぱり、ロングトーンが大事ですよね" },
        { logId: "room1_memory_music_room_21", logType: "dialogue", speaker: "先輩", text: "本番までまだ時間があるから、焦らずやっていこうね" },
        { logId: "room1_memory_music_room_22", logType: "narration", speaker: "ト書き", text: "譜面をしまおうとすると、最初に吹く音のそばに小さな花丸が付いていた。" },
        { logId: "room1_memory_music_room_23", logType: "dialogue", speaker: "主人公", text: "先輩、この花丸、つけてくれたんですか？" },
        { logId: "room1_memory_music_room_24", logType: "dialogue", speaker: "先輩", text: "うん、入りの音に気をつけてほしくて。花丸なら目に留まるでしょ？" },
        { logId: "room1_memory_music_room_25", logType: "dialogue", speaker: "主人公", text: "じゃあ、次はその音から意識してみます" },
        { logId: "room1_memory_bus_01", logType: "narration", speaker: "ト書き", text: "――バス停までの帰り道。" },
        { logId: "room1_memory_bus_02", logType: "dialogue", speaker: "先輩", text: "この前食べたドーナツ、おいしかったな〜" },
        { logId: "room1_memory_bus_03", logType: "dialogue", speaker: "主人公", text: "そうですね。先輩、かなり食べてませんでした？" },
        { logId: "room1_memory_bus_04", logType: "dialogue", speaker: "先輩", text: "ドーナツってさ、真ん中に穴開いてるじゃん？" },
        { logId: "room1_memory_bus_05", logType: "dialogue", speaker: "主人公", text: "えっ？　まあ、はい。開いてないのもありますけど……" },
        { logId: "room1_memory_bus_06", logType: "dialogue", speaker: "先輩", text: "穴が開いてる分、ヘルシーだと思うんだよね！" },
        { logId: "room1_memory_bus_07", logType: "dialogue", speaker: "主人公", text: "穴が開いてないものと比べたら、そうですかね？" },
        { logId: "room1_memory_bus_08", logType: "narration", speaker: "主人公", thought: true, text: "でも、4つくらい食べてたような……" },
        { logId: "room1_memory_bus_09", logType: "dialogue", speaker: "先輩", text: "だからさ〜、穴が開いてる食べ物って、カロリー低いと思うんだよね！" },
        { logId: "room1_memory_bus_10", logType: "dialogue", speaker: "主人公", text: "……何の話ですか？" },
        { logId: "room1_memory_bus_11", logType: "dialogue", speaker: "先輩", text: "イカリングとか、オニオンリングとか！" },
        { logId: "room1_memory_bus_12", logType: "dialogue", speaker: "主人公", text: "揚げ物ですね……" },
        { logId: "room1_memory_bus_13", logType: "dialogue", speaker: "先輩", text: "あとは〜、れんこんとか！　いっぱい穴開いてるし！" },
        { logId: "room1_memory_bus_14", logType: "dialogue", speaker: "主人公", text: "……どういう理屈ですか……" },
        { logId: "room1_memory_bus_15", logType: "dialogue", speaker: "先輩", text: "わたし、れんこん好きなんだよね〜" },
        { logId: "room1_memory_bus_16", logType: "narration", speaker: "主人公", thought: true, text: "すごい。話が止まらない" },
        { logId: "room1_memory_bus_17", logType: "dialogue", speaker: "先輩", text: "れんこんの南蛮漬けが好きなんだよね！" },
        { logId: "room1_memory_bus_18", logType: "narration", speaker: "主人公", thought: true, text: "話が変わりすぎてすごい" },
        { logId: "room1_memory_bus_19", logType: "dialogue", speaker: "主人公", text: "れんこんの南蛮漬けですか。食べたことないですね" },
        { logId: "room1_memory_bus_20", logType: "dialogue", speaker: "主人公", text: "あ、先輩。バスが来ましたよ" },
        { logId: "room1_memory_bus_21", logType: "narration", speaker: "ト書き", text: "先輩が乗るバスが来た。" },
        { logId: "room1_memory_bus_22", logType: "narration", speaker: "ト書き", text: "僕が乗るバスとは、反対方向へ向かうバスだ。" },
        { logId: "room1_memory_bus_23", logType: "dialogue", speaker: "先輩", text: "えっ！？　食べたことないの？" },
        { logId: "room1_memory_bus_24", logType: "dialogue", speaker: "先輩", text: "じゃあ今度、作ってあげるね！　次は――" },
        { logId: "room1_memory_bus_25", logType: "narration", speaker: "ト書き", text: "先輩はバスに乗り込んでも、扉が閉まる直前まで話し続けていた。" },
        { logId: "room1_memory_bus_26", logType: "dialogue", speaker: "主人公", text: "えっ？" },
        { logId: "room1_memory_bus_27", logType: "narration", speaker: "ト書き", text: "最後に何と言ったのかは、聞き取れなかった。" },
        { logId: "room1_memory_bus_28", logType: "narration", speaker: "ト書き", text: "窓越しに大きく手を振る先輩に、僕も小さく手を振り返した。" },
        { logId: "room1_memory_bus_29", logType: "narration", speaker: "ト書き", text: "――視界が揺らぐ。" },
        { logId: "room1_memory_bus_30", logType: "narration", speaker: "ト書き", text: "遠ざかっていくバスの音も、先輩の姿も、少しずつぼやけていく。" }
    ],
    afterMemory: [
        { logId: "room1_after_memory_01", logType: "narration", speaker: "ト書き", text: "気がつくと、視界は元の部屋に戻っていた。" },
        { logId: "room1_memory_03", logType: "dialogue", speaker: "主人公", text: "今のは……僕の記憶？" },
        { logId: "room1_after_memory_unlock_sound", logType: "narration", speaker: "ト書き", text: "ガチャッ。" },
        { logId: "room1_after_memory_04", logType: "narration", speaker: "ト書き", text: "扉のほうから、小さな音がした。" },
        { logId: "room1_after_memory_05", logType: "narration", speaker: "ト書き", text: "どうやら、鍵が外れたようだ。" },
        { logId: "room1_after_memory_06", logType: "dialogue", speaker: "ハナ", text: "すごい！　謎が解けたね！" },
        { logId: "room1_after_memory_07", logType: "dialogue", speaker: "主人公", text: "……そうみたいですね" },
        { logId: "room1_after_memory_08", logType: "dialogue", speaker: "主人公", text: "ハナさん。さっき、昔の記憶が見えたんです" },
        { logId: "room1_after_memory_09", logType: "dialogue", speaker: "ハナ", text: "うん。この部屋に残っていた記憶なんだと思う" },
        { logId: "room1_after_memory_10", logType: "dialogue", speaker: "主人公", text: "……楽しかったんです" },
        { logId: "room1_after_memory_10_a", logType: "dialogue", speaker: "主人公", text: "あの先輩と話していた時間が、すごく" },
        { logId: "room1_after_memory_10_b", logType: "dialogue", speaker: "主人公", text: "でも……あの人が誰だったのか、思い出せなくて" },
        { logId: "room1_after_memory_11", logType: "dialogue", speaker: "ハナ", text: "……そっか" },
        { logId: "room1_after_memory_11_a", logType: "dialogue", speaker: "ハナ", text: "でも、楽しかったって気持ちは、ちゃんと残ってたんだね" },
        { logId: "room1_after_memory_11_b", logType: "dialogue", speaker: "主人公", text: "……はい" },
        { logId: "room1_after_memory_12", logType: "dialogue", speaker: "主人公", text: "この先にも、僕の記憶があるんでしょうか？" },
        { logId: "room1_after_memory_13", logType: "dialogue", speaker: "ハナ", text: "きっとね。ひとつずつ、探していこう" },
    ],
    unlockedDoor: [
        { logId: "room1_door_open_checked", logType: "investigation", speaker: "ト書き", text: "扉の鍵は開いている。" },
        { logId: "room1_door_open_02", logType: "investigation", speaker: "ト書き", text: "このまま先へ進めそうだ。" }
    ],
    nextRoom: [
        { logId: "room1_next_room_01", logType: "narration", speaker: "ト書き", text: "僕はドアノブに手を伸ばした。" },
        { logId: "room1_next_room_02", logType: "narration", speaker: "ト書き", text: "開けようとすると、また扉はひとりでに開いた。" },
        { logId: "room1_next_room_03", logType: "narration", speaker: "ト書き", text: "扉の向こうへ、身体が吸い込まれていくような感覚に襲われる。" },
        { logId: "room1_next_room_04", logType: "narration", speaker: "ト書き", text: "視界が、まばゆい光に包まれていく。" }
    ],
    keepExploring: [
        { logId: "room1_keep_exploring_01", logType: "narration", speaker: "主人公", thought: true, text: "まだ何か調べられるかもしれない" }
    ]
};

