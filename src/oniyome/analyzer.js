// 鬼嫁度分析ロジック
import { CATEGORIES, QUESTIONS, getCategoryMaxScores } from './questions.js';

// 5タイプの診断結果
export const ONIYOME_TYPES = [
    {
        min: 0, max: 19,
        name: '天使の妻',
        emoji: '👼',
        title: '神に愛されし聖母タイプ',
        catchphrase: '夫は前世でどんな徳を積んだ？',
        color: '#26de81',
        description: 'あなたは現代日本に降臨した天使です。優しさ・献身・寛容さ、すべてを兼ね備えた究極の癒し系。夫はあなたと結婚できたことを毎朝感謝するべきレベル。ただし優しすぎるあまり、自分を犠牲にしすぎている可能性も。たまには夫を叱ってOKです。',
    },
    {
        min: 20, max: 39,
        name: '普通の妻',
        emoji: '😊',
        title: 'バランス型グッドワイフ',
        catchphrase: '怒るときは怒る、許すときは許す',
        color: '#4ecdc4',
        description: '健全で安定した夫婦関係を築けるタイプです。怒るべきときは怒り、許すべきときは許す、絶妙なバランス感覚の持ち主。夫からの信頼も厚く、家庭内の空気も穏やか。鬼の角はちょっとだけ生えているかもしれませんが、それは健全な範囲内。理想的な夫婦像と言えるでしょう。',
    },
    {
        min: 40, max: 59,
        name: 'ちょい鬼嫁',
        emoji: '😤',
        title: '小鬼ステージ・覚醒間近',
        catchphrase: '夫よ、油断するな',
        color: '#ff9f43',
        description: '鬼の角が生え始めています。普段はおだやかですが、ある一線を越えるとスイッチが入るタイプ。記憶力は良く、執念深さも芽生え中。夫はあなたの機嫌を伺うことが日常になっているはず。今のうちに自覚すれば、まだ天使側に戻れます。逆に放置すると本物の鬼嫁化する可能性大。',
    },
    {
        min: 60, max: 79,
        name: '鬼嫁',
        emoji: '👹',
        title: '正統派・伝統的オニヨメ',
        catchphrase: '夫の小遣いは月3万、文句は受け付けない',
        color: '#ff4757',
        description: 'おめでとうございます。あなたは立派な鬼嫁です。家庭内ヒエラルキーの頂点に君臨し、夫を完全に掌握しています。金銭管理・行動把握・言葉の鋭さ、すべてが平均を大きく超えるレベル。夫はあなたを心から愛しているか、もしくは恐れているか、その両方かもしれません。怒ると地震が起きます。',
    },
    {
        min: 80, max: 100,
        name: '大魔王嫁',
        emoji: '💀',
        title: '伝説級・閻魔大王タイプ',
        catchphrase: 'ご主人様…生きていらっしゃいますか？',
        color: '#a55eea',
        description: '伝説級です。あなたは鬼嫁の頂点、地獄の門番、家庭内における絶対君主です。夫の人生はあなたの一存で決まり、彼の財布・スマホ・交友関係・記憶までを完全管理。ここまで来ると、もはや天然記念物。夫が今もあなたと暮らしている事実が奇跡。一度、夫に「ありがとう」と言ってあげてください。世界が少し平和になります。',
    },
];

// 結果の計算
export function analyzeAnswers(answers) {
    // answers = { q1: optionIndex, q2: ... }
    const categoryScores = {};
    Object.keys(CATEGORIES).forEach(c => categoryScores[c] = 0);

    QUESTIONS.forEach(q => {
        const idx = answers[q.id];
        if (idx == null) return;
        const opt = q.options[idx];
        if (!opt || !opt.scores) return;
        Object.entries(opt.scores).forEach(([cat, val]) => {
            categoryScores[cat] = (categoryScores[cat] || 0) + val;
        });
    });

    // 各カテゴリのパーセンテージ
    const maxes = getCategoryMaxScores();
    const categoryPercent = {};
    Object.keys(CATEGORIES).forEach(c => {
        const max = maxes[c] || 1;
        categoryPercent[c] = Math.round((categoryScores[c] / max) * 100);
    });

    // 総合スコア = 全カテゴリの加重平均（重み付け）
    // 怒り・束縛・言葉遣いを少し重めに
    const weights = {
        money: 1.0,
        housework: 0.9,
        communication: 1.2,
        anger: 1.3,
        control: 1.2,
        grudge: 1.1,
        pride: 1.0,
        affection: 1.0,
    };

    let totalWeighted = 0;
    let weightSum = 0;
    Object.keys(CATEGORIES).forEach(c => {
        const w = weights[c] || 1;
        totalWeighted += categoryPercent[c] * w;
        weightSum += w;
    });
    const overall = Math.round(totalWeighted / weightSum);

    // タイプ判定
    const type = ONIYOME_TYPES.find(t => overall >= t.min && overall <= t.max) || ONIYOME_TYPES[0];

    // 強みカテゴリ（高い順）
    const sortedCats = Object.entries(categoryPercent)
        .sort((a, b) => b[1] - a[1]);
    const topCategory = sortedCats[0];
    const bottomCategory = sortedCats[sortedCats.length - 1];

    // 詳細分析テキスト
    const detailedAnalysis = buildDetailedAnalysis(overall, categoryPercent, type);

    // アドバイス
    const advice = buildAdvice(overall, categoryPercent);

    // 夫の生存戦略
    const survivalGuide = buildSurvivalGuide(overall, topCategory[0]);

    return {
        overall,
        categoryPercent,
        type,
        topCategory: { id: topCategory[0], percent: topCategory[1], ...CATEGORIES[topCategory[0]] },
        bottomCategory: { id: bottomCategory[0], percent: bottomCategory[1], ...CATEGORIES[bottomCategory[0]] },
        detailedAnalysis,
        advice,
        survivalGuide,
    };
}

function buildDetailedAnalysis(overall, cats, type) {
    const sentences = [];

    sentences.push(`総合鬼嫁度は <strong>${overall}%</strong>。あなたは「<strong>${type.name}</strong>」に分類されます。`);

    // カテゴリ別コメント
    const high = Object.entries(cats).filter(([, v]) => v >= 70).map(([k]) => k);
    const mid = Object.entries(cats).filter(([, v]) => v >= 40 && v < 70).map(([k]) => k);
    const low = Object.entries(cats).filter(([, v]) => v < 40).map(([k]) => k);

    const catDescribers = {
        money: {
            high: 'お金に関しては<strong>絶対的支配者</strong>。夫の財布は実質あなたのもので、1円単位で把握しているレベル。',
            mid: 'お金については<strong>しっかり管理</strong>するタイプ。家計はあなたが握っているはず。',
            low: '金銭については<strong>比較的おおらか</strong>。夫を信頼している証拠です。',
        },
        housework: {
            high: '家事に関しては<strong>譲れない美学</strong>を持っており、夫のやり方に対する不満が爆発寸前。',
            mid: '家事のクオリティに対するこだわりは<strong>標準よりやや高め</strong>。',
            low: '家事のやり方については<strong>柔軟</strong>で、夫のやり方も尊重できる。',
        },
        communication: {
            high: '言葉の鋭さは<strong>刃物クラス</strong>。発する言葉ひとつひとつが夫の心を抉る可能性あり。',
            mid: '時々鋭い言葉が出てしまうものの、基本的なコミュニケーションは取れている。',
            low: '<strong>穏やかで丁寧な話し方</strong>ができる人。夫はあなたとの会話に癒されているはず。',
        },
        anger: {
            high: '怒りの<strong>爆発力は核兵器級</strong>。一度キレると周囲の家具が震える。',
            mid: '怒るときは怒るが、爆発までは至らない<strong>普通の感情表現</strong>。',
            low: '<strong>怒りのコントロールが上手</strong>。冷静に物事を処理できる強さがあります。',
        },
        control: {
            high: '夫の行動を<strong>すべて把握</strong>したいタイプ。GPSで追跡しているレベルの可能性も。',
            mid: '夫の行動についてある程度把握したい意識はあるが、極端ではない。',
            low: '夫のプライバシーを<strong>しっかり尊重</strong>できる、信頼ベースの関係。',
        },
        grudge: {
            high: '<strong>記憶力が異常に良い</strong>。3年前の夫の失敗を昨日のことのように語れる。',
            mid: '少し引きずるタイプだが、いずれ忘れる程度。',
            low: '<strong>切り替えが早く</strong>、過去のことを蒸し返さない健全さ。',
        },
        pride: {
            high: '<strong>絶対に折れないプライド</strong>の持ち主。「ごめん」を言うと体調が悪くなるレベル。',
            mid: '謝るのは苦手だが、必要な場面では謝れる。',
            low: '<strong>素直に謝れる</strong>大人。夫婦関係の理想です。',
        },
        affection: {
            high: '愛情表現が<strong>極端に控えめ</strong>。夫は「愛されているのか？」と毎日不安になっているかも。',
            mid: '照れ屋で素直になりにくいが、内心は夫を愛している。',
            low: '<strong>愛情表現が豊か</strong>で、夫はあなたの愛を確信できているはず。',
        },
    };

    if (high.length > 0) {
        sentences.push(`特に注意したいのは「<strong>${high.map(k => CATEGORIES[k].label).join('・')}</strong>」のカテゴリ。`);
        high.slice(0, 2).forEach(k => sentences.push(catDescribers[k].high));
    }

    if (low.length > 0) {
        sentences.push(`一方で「<strong>${low.map(k => CATEGORIES[k].label).join('・')}</strong>」については鬼度が低く、好印象です。`);
        low.slice(0, 1).forEach(k => sentences.push(catDescribers[k].low));
    }

    sentences.push(type.description);

    return sentences;
}

function buildAdvice(overall, cats) {
    const advices = [];

    if (overall >= 80) {
        advices.push('まず深呼吸しましょう。夫はあなたの所有物ではなく、独立した人間です。');
        advices.push('週に1度は「ありがとう」を意識的に伝える練習を始めてください。');
        advices.push('夫の良いところを3つ書き出してみる「感謝ノート」がおすすめ。');
    } else if (overall >= 60) {
        advices.push('鬼嫁レベルは標準を超えています。一度、夫の気持ちに寄り添う時間を作ってみては。');
        advices.push('小さな成功を褒める習慣を身につけると、夫の家事力が劇的に向上します。');
    } else if (overall >= 40) {
        advices.push('まだ天使側に戻れる絶妙なバランス。怒る前に5秒数える練習を。');
        advices.push('感情的になりそうな時は、一度部屋を変えるのが効果的。');
    } else if (overall >= 20) {
        advices.push('健全な夫婦関係です。今のバランスを大切に。');
        advices.push('たまには自分のために怒ってもOK。我慢しすぎないで。');
    } else {
        advices.push('優しすぎるくらい優しいあなた。自分の意見もちゃんと言ってくださいね。');
        advices.push('夫はあなたに甘えすぎていないか、たまにチェックしてみて。');
    }

    // カテゴリ別の具体アドバイス
    if (cats.communication >= 70) {
        advices.push('【言葉遣い】夫を呼ぶときは、たまには名前+「くん」「さん」を使ってみて。');
    }
    if (cats.anger >= 70) {
        advices.push('【怒り】物に当たる行動は要注意。クッションを叩く・散歩に出るなどの代替行動を。');
    }
    if (cats.control >= 70) {
        advices.push('【束縛】夫のスマホチェックは、信頼を破壊します。一度やめてみる勇気を。');
    }
    if (cats.grudge >= 70) {
        advices.push('【執念深さ】過去の話を蒸し返すのは家庭の最大の敵。「今日からの話」を意識して。');
    }

    return advices;
}

function buildSurvivalGuide(overall, topCat) {
    if (overall < 40) {
        return '夫の生存リスク：低　🟢　むしろ夫が幸せすぎて心配されるレベル。';
    }
    if (overall < 60) {
        return '夫の生存リスク：中　🟡　いくつかの地雷を避ければ平和。';
    }
    if (overall < 80) {
        return '夫の生存リスク：高　🟠　毎日が薄氷の上。常に妻のご機嫌を観察する必要あり。';
    }
    return '夫の生存リスク：極めて高　🔴　全国の夫が祈りを捧げています。';
}
