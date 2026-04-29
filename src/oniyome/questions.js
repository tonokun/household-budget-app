// 鬼嫁度診断 質問データ
// 8カテゴリ × 各2-3問 = 全20問
// 各選択肢には scores オブジェクトでカテゴリ別スコア（0〜10）を付与

export const CATEGORIES = {
    money: { label: '金銭管理', icon: '💰', color: '#ffb700' },
    housework: { label: '家事分担', icon: '🧹', color: '#4ecdc4' },
    communication: { label: '言葉遣い', icon: '💬', color: '#ff6b9d' },
    anger: { label: '怒りの強さ', icon: '🔥', color: '#ff4757' },
    control: { label: '束縛・干渉', icon: '🔗', color: '#a55eea' },
    grudge: { label: '執念深さ', icon: '🌑', color: '#5352ed' },
    pride: { label: 'プライド', icon: '👑', color: '#ff9f43' },
    affection: { label: '愛情表現', icon: '💕', color: '#26de81' },
};

export const QUESTIONS = [
    // ===== 金銭管理 =====
    {
        id: 'q1',
        category: 'money',
        text: '夫のお小遣いについて、あなたは……',
        options: [
            { text: '完全に小遣い制。月3万円以下、レシート提出必須', scores: { money: 10 } },
            { text: '小遣い制で、月5万円程度。使途は緩めにチェック', scores: { money: 7 } },
            { text: 'お互い決まった額を共有財布へ。残りは自由', scores: { money: 4 } },
            { text: '基本的に夫の収入は夫の自由。私は口出ししない', scores: { money: 0 } },
        ],
    },
    {
        id: 'q2',
        category: 'money',
        text: '夫が予告なく高額な買い物（5万円以上）をしてきたら？',
        options: [
            { text: '即座に返品させる。買った店まで一緒に行く', scores: { money: 10, anger: 6 } },
            { text: '何時間も問い詰める。次から事前承認制にする', scores: { money: 8, anger: 5, control: 5 } },
            { text: '理由を聞いて納得すれば許す', scores: { money: 3 } },
            { text: '自分で稼いだお金だし、特に気にしない', scores: { money: 0 } },
        ],
    },
    {
        id: 'q3',
        category: 'money',
        text: 'へそくりの有無について',
        options: [
            { text: 'へそくりは私だけが持っている。夫のへそくりは絶対許さない', scores: { money: 9, control: 6 } },
            { text: 'お互いの貯金事情は完全把握。隠し事は許さない', scores: { money: 7, control: 5 } },
            { text: 'お互いある程度の自由なお金は認める', scores: { money: 2 } },
            { text: 'そもそもお金の話はあまりしない', scores: { money: 1 } },
        ],
    },

    // ===== 家事分担 =====
    {
        id: 'q4',
        category: 'housework',
        text: '夫の食器の洗い方が気に入らないとき',
        options: [
            { text: '全部洗い直して、目の前で見せつける', scores: { housework: 10, communication: 6 } },
            { text: '「やり方が違う」と細かく指導する（毎回）', scores: { housework: 8, communication: 5, control: 4 } },
            { text: 'やってくれただけで嬉しいので、後でこっそり直す', scores: { housework: 3 } },
            { text: '自分のやり方と違っても気にならない', scores: { housework: 0 } },
        ],
    },
    {
        id: 'q5',
        category: 'housework',
        text: '夫が脱いだ服を床に置きっぱなしにしていた時の反応',
        options: [
            { text: '夫が帰宅するまで放置→帰宅と同時に大説教', scores: { housework: 9, anger: 7, communication: 5 } },
            { text: 'LINEで写真を送って即時注意', scores: { housework: 7, communication: 6, control: 5 } },
            { text: 'ため息をつきながら自分でしまう', scores: { housework: 4, grudge: 3 } },
            { text: '気にしない、いつものこと', scores: { housework: 0 } },
        ],
    },

    // ===== 言葉遣い =====
    {
        id: 'q6',
        category: 'communication',
        text: '夫を呼ぶときの一人称・呼び方',
        options: [
            { text: '「おい」「お前」もしくは名前を呼び捨て', scores: { communication: 10, pride: 6 } },
            { text: '名前+さん、あだ名は基本ない', scores: { communication: 4 } },
            { text: '「〜くん」「あなた」など普通に', scores: { communication: 2 } },
            { text: '「ねぇねぇ♡」「だーりん」など甘め', scores: { communication: 0, affection: 0 } },
        ],
    },
    {
        id: 'q7',
        category: 'communication',
        text: '夫に何かを頼むとき',
        options: [
            { text: '「〜やっといて」と命令形。返事は「はい」のみ許可', scores: { communication: 10, control: 7 } },
            { text: '「〜やってくれる？」と一応疑問形だが断れない空気', scores: { communication: 7, control: 5 } },
            { text: '「お願いできる？」と普通にお願いする', scores: { communication: 2 } },
            { text: '「ごめんね、忙しいかな？」と気を使う', scores: { communication: 0 } },
        ],
    },
    {
        id: 'q8',
        category: 'communication',
        text: '友人や家族の前で夫のことを話すとき',
        options: [
            { text: 'うちの旦那はホントに使えない、と笑い話にする', scores: { communication: 9, pride: 7 } },
            { text: '欠点を冗談まじりにディスる（夫がいる前でも）', scores: { communication: 7, pride: 5 } },
            { text: '基本的にあまり話題にしない', scores: { communication: 2 } },
            { text: '「優しいんだよ〜」と惚気てしまう', scores: { communication: 0, affection: 0 } },
        ],
    },

    // ===== 怒り =====
    {
        id: 'q9',
        category: 'anger',
        text: '怒っているとき、最終的な行動は？',
        options: [
            { text: '物を投げる／壁を叩く／枕を踏みつぶす', scores: { anger: 10 } },
            { text: '無言で部屋にこもり、ドアを思いっきり閉める', scores: { anger: 7, grudge: 5 } },
            { text: '言葉ではっきり伝えて、その日のうちに収束させる', scores: { anger: 3 } },
            { text: 'あまり怒らない。怒る前に話し合う', scores: { anger: 0 } },
        ],
    },
    {
        id: 'q10',
        category: 'anger',
        text: '夫が約束の時間に1時間遅刻したら？',
        options: [
            { text: '玄関でドアを開けず、寒い廊下で立たせる', scores: { anger: 10, grudge: 7 } },
            { text: '帰ってくるなり大声で怒鳴る', scores: { anger: 8, communication: 5 } },
            { text: 'ちょっと不機嫌になるが、説明を聞く', scores: { anger: 3 } },
            { text: '無事ならOK、と笑顔で迎える', scores: { anger: 0, affection: 0 } },
        ],
    },
    {
        id: 'q11',
        category: 'anger',
        text: '夫がトイレの便座を上げっぱなしにしていた',
        options: [
            { text: '張り紙を貼って「次やったら〇〇」と警告する', scores: { anger: 7, control: 6, grudge: 4 } },
            { text: 'LINEで長文の苦言を送る', scores: { anger: 5, communication: 5 } },
            { text: '一言だけ注意する', scores: { anger: 2 } },
            { text: '黙って下げる', scores: { anger: 0 } },
        ],
    },

    // ===== 束縛・干渉 =====
    {
        id: 'q12',
        category: 'control',
        text: '夫のスマホ・LINEのチェックは？',
        options: [
            { text: '定期的に抜き打ちチェック。指紋登録済み', scores: { control: 10 } },
            { text: '怪しいと思ったら見る。隠したらブチギレ', scores: { control: 8, anger: 5 } },
            { text: '基本的に見ない。聞きたいことは直接聞く', scores: { control: 2 } },
            { text: '完全にプライバシー尊重', scores: { control: 0 } },
        ],
    },
    {
        id: 'q13',
        category: 'control',
        text: '夫が同僚と飲み会に行くとき',
        options: [
            { text: '誰と何時までかリスト提出。30分ごとにLINE報告必須', scores: { control: 10 } },
            { text: '「2次会は禁止」「23時までに帰宅」など条件付きで許可', scores: { control: 8 } },
            { text: '帰る時に一言連絡してくれればOK', scores: { control: 3 } },
            { text: '行く前に伝えてくれれば、特に制限なし', scores: { control: 0 } },
        ],
    },
    {
        id: 'q14',
        category: 'control',
        text: '夫の交友関係について',
        options: [
            { text: '気に入らない友人とは縁を切らせた経験がある', scores: { control: 10, anger: 6 } },
            { text: '異性との連絡先は把握。新規追加は事前承認制', scores: { control: 8 } },
            { text: '心配な相手には一言伝える程度', scores: { control: 3 } },
            { text: '夫の人間関係には介入しない', scores: { control: 0 } },
        ],
    },

    // ===== 執念深さ =====
    {
        id: 'q15',
        category: 'grudge',
        text: '結婚以降の夫の失敗、覚えている数は？',
        options: [
            { text: '日付・時刻・場所まで全部覚えている。ノートあり', scores: { grudge: 10 } },
            { text: '主要なものはだいたい覚えている。喧嘩のときに使う', scores: { grudge: 8, anger: 4 } },
            { text: 'なんとなく覚えてる程度', scores: { grudge: 3 } },
            { text: '済んだことは忘れる。引きずらない', scores: { grudge: 0 } },
        ],
    },
    {
        id: 'q16',
        category: 'grudge',
        text: '夫が謝ってきたとき',
        options: [
            { text: '簡単には許さない。最低でも数日〜数週間冷却期間', scores: { grudge: 10 } },
            { text: '謝罪の内容を細かく問い詰めてから許す', scores: { grudge: 7, anger: 4 } },
            { text: '誠意があれば比較的すぐ許す', scores: { grudge: 2 } },
            { text: '謝られたら基本的にすぐ水に流す', scores: { grudge: 0 } },
        ],
    },

    // ===== プライド =====
    {
        id: 'q17',
        category: 'pride',
        text: '夫婦喧嘩で自分が間違っていたと気づいた時',
        options: [
            { text: '気づいてないフリをする。絶対に謝らない', scores: { pride: 10, grudge: 4 } },
            { text: '謝るが、夫の悪い所も同時に指摘する', scores: { pride: 7 } },
            { text: '素直に謝る、ただし時間はかかる', scores: { pride: 3 } },
            { text: 'すぐに謝って仲直り', scores: { pride: 0 } },
        ],
    },
    {
        id: 'q18',
        category: 'pride',
        text: '夫が家事を頑張ってくれた時、褒めるか？',
        options: [
            { text: '褒めない。やって当たり前なので。むしろ粗探し', scores: { pride: 10, affection: 5 } },
            { text: 'たまには「やればできるじゃん」と上から目線', scores: { pride: 7 } },
            { text: '普通に「ありがとう」と伝える', scores: { pride: 2 } },
            { text: '大げさに褒めて伸ばす', scores: { pride: 0, affection: 0 } },
        ],
    },

    // ===== 愛情表現（逆スコア。冷たいほど鬼度が上がる） =====
    {
        id: 'q19',
        category: 'affection',
        text: '夫から「愛してる」「好き」と言われた時',
        options: [
            { text: '「キモい」「で？」と返す。気持ち悪いと感じる', scores: { affection: 10, communication: 5 } },
            { text: 'スルーする、または鼻で笑う', scores: { affection: 7 } },
            { text: '照れながらも返事はする', scores: { affection: 2 } },
            { text: '私も愛してる、と素直に返す', scores: { affection: 0 } },
        ],
    },
    {
        id: 'q20',
        category: 'affection',
        text: '夫が体調を崩して寝込んでいるとき',
        options: [
            { text: '「うつさないで」と部屋を別にし、看病はしない', scores: { affection: 10 } },
            { text: '最低限の食事は用意するが、それ以上は構わない', scores: { affection: 7 } },
            { text: '普通に看病する', scores: { affection: 2 } },
            { text: '会社や予定を調整してでも献身的に看病', scores: { affection: 0 } },
        ],
    },
];

// 各カテゴリの最大可能スコアを計算（正規化用）
export function getCategoryMaxScores() {
    const maxes = {};
    Object.keys(CATEGORIES).forEach(c => maxes[c] = 0);
    QUESTIONS.forEach(q => {
        // 各質問について、選択肢の中で最大のスコアを集計
        const perCategoryMax = {};
        q.options.forEach(opt => {
            Object.entries(opt.scores || {}).forEach(([cat, val]) => {
                if (!perCategoryMax[cat] || val > perCategoryMax[cat]) {
                    perCategoryMax[cat] = val;
                }
            });
        });
        Object.entries(perCategoryMax).forEach(([cat, val]) => {
            maxes[cat] += val;
        });
    });
    return maxes;
}
