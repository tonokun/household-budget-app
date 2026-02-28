// ============================================
// 家計シミュレーション データ
// Source: 家計シミュレーション.xlsx
// ============================================

// --- Sheet 1: 月次収支 ---
export const monthlyIncome = {
    salary: { label: '手取り月給（世帯合計）', amount: 390000 },
};

export const monthlyExpenses = [
    { label: '家賃', amount: 115000, note: '賃貸メゾネット', color: '#6366f1' },
    { label: '電気代（年平均）', amount: 26750, note: '冬42000/夏25000/春秋20000の平均', color: '#8b5cf6' },
    { label: '水道代', amount: 11100, note: '', color: '#a78bfa' },
    { label: '保険', amount: 10224, note: '', color: '#c084fc' },
    { label: 'NHK', amount: 2200, note: '', color: '#d8b4fe' },
    { label: '企業型DC拠出', amount: 25000, note: '会社負担5,000円は別途', color: '#818cf8' },
    { label: '持株会', amount: 20000, note: '', color: '#7c3aed' },
    { label: '食費・通信・その他', amount: 175000, note: '15〜20万円の中間値', color: '#f472b6' },
    { label: '私立高校学費', amount: 35000, note: '月額概算', color: '#fb923c' },
];

export const monthlyTotals = {
    income: 390000,
    expense: 420274,
    balance: -30274,
    balanceNote: '※月単位では赤字だがボーナスでカバー',
};

export const bonus = {
    summer: 600000,
    winter: 600000,
    total: 1200000,
};

export const annualTotals = {
    income: 5880000,
    expense: 5043288,
    surplus: 836712,
};

export const rentRatio = {
    value: 0.2949,
    safeLimit: 0.30,
    note: '30%以下が安全圏の目安',
};

// --- Sheet 2: 二重負担期間 ---
export const dualBurden = {
    monthlyExtra: [
        { label: '住宅ローン返済（通常月）', amount: 60000, note: 'ボーナス月は+6万円（年2回）' },
        { label: '固定資産税（月割り）', amount: 7500, note: '年9万円÷12ヶ月' },
        { label: '光熱費（空き家最低限）', amount: 5000, note: '基本料金程度（内覧対応用）' },
    ],
    monthlyTotal: 72500,
    scenarios: [
        { label: '3ヶ月で売却', total: 217500, note: 'ボーナス月0回想定' },
        { label: '6ヶ月で売却', total: 495000, note: 'ボーナス月1回想定（+6万円）' },
        { label: '12ヶ月で売却', total: 990000, note: 'ボーナス月2回想定（+12万円）' },
    ],
    funding: {
        annualSurplus: 836712,
        sixMonthBurden: 495000,
        netSurplus: -153288,
        netNote: '年間ベースで6ヶ月×2で概算',
    },
    conclusion: '持ち家は6ヶ月以内の売却を目標に。預貯金172万円で半年間の二重負担は耐えられるが、余裕は少ない。早期売却が最重要。',
};

// --- Sheet 3: 3年シミュレーション ---
export const forecast3yr = {
    years: ['2026年', '2027年', '2028年'],
    income: {
        monthlySalary: [390000, 390000, 390000],
        annualBonus: [1200000, 1200000, 1200000],
        annualTotal: [5880000, 5880000, 5880000],
    },
    expenses: {
        rent: [115000, 115000, 115000],
        electricity: [26750, 26750, 26750],
        water: [11100, 11100, 11100],
        insurance: [10224, 10224, 10224],
        nhk: [2200, 2200, 2200],
        dc: [25000, 25000, 25000],
        stockPurchase: [20000, 20000, 20000],
        livingCost: [175000, 180000, 185000],
        schoolFee: [35000, 35000, 35000],
        annualTotal: [5043288, 5103288, 5163288],
    },
    annualSurplus: [836712, 776712, 716712],
    assets: {
        initialSavings: 1720000,
        cumulativeSavings: [2556712, 3333424, 4050136],
    },
    dc: {
        currentValue: 4740687,
        projectedValue: [5337721, 5964607, 6622838],
    },
};

// --- Sheet 4: 余剰資金の使い方 ---
export const allocation = {
    annualSurplus: 836712,
    items: [
        {
            label: '生活防衛資金の積み増し',
            icon: '🛡️',
            annual: 300000,
            monthly: 25000,
            note: '現在172万→目標250万。約2.5年で達成',
            color: '#22d3ee',
        },
        {
            label: 'つみたてNISA（全世界株式）',
            icon: '📈',
            annual: 360000,
            monthly: 30000,
            note: 'DCと合わせて月6万円のインデックス投資',
            color: '#34d399',
        },
        {
            label: '教育費プール',
            icon: '🎓',
            annual: 180000,
            monthly: 15000,
            note: '大学進学費用の準備（3年で約54万円）',
            color: '#fbbf24',
        },
        {
            label: '予備費・旅行等',
            icon: '✈️',
            annual: -3288,
            monthly: -274,
            note: '残額。年によって調整',
            color: '#f87171',
        },
    ],
    notes: [
        '就学支援金（年収目安910万未満で対象）を確認→学費負担が下がる可能性あり',
        'つみたてNISAはeMAXIS Slim全世界株式等がDCと相性◎',
        '生活防衛資金250万円達成後は③④に振り替え可',
        '大学進学が県外の場合、別途仕送り月5〜10万円が必要になる',
        '持株会はリスク集中（給与も株も同じ会社）なので増額は非推奨',
    ],
};

// --- Sheet 5: アクションプラン ---
export const actionPlan = {
    shortTerm: {
        title: '短期（今すぐ〜3ヶ月）',
        items: [
            { task: '引越し決定（賃貸メゾネット月11.5万円）', deadline: '済', note: '', done: true },
            { task: '持ち家の売却活動を開始', deadline: '引越し後すぐ', note: '不動産会社に媒介契約', done: false },
            { task: '就学支援金の申請確認', deadline: '4月入学時', note: '世帯年収で対象か確認', done: false },
            { task: 'つみたてNISA口座で積立設定', deadline: '売却完了後', note: 'まず月3万円から', done: false },
            { task: '生活防衛資金の積み増し開始', deadline: '即', note: 'ボーナスから優先', done: false },
        ],
    },
    midTerm: {
        title: '中期（3年後・高校卒業後）',
        items: [
            { task: '子供の進路確定後に住居戦略を再検討', deadline: '2028年末', note: '県外進学→夫婦最適化', done: false },
            { task: '生活防衛資金250万円達成を確認', deadline: '2028年', note: '達成後はNISA増額へ', done: false },
            { task: 'NISA積立額の見直し', deadline: '毎年', note: '余剰増→積立増', done: false },
            { task: '保険の見直し（必要十分か）', deadline: '1年以内', note: '過剰なら削減', done: false },
        ],
    },
};

// Utility: Format currency
export function formatCurrency(amount) {
    const absAmount = Math.abs(amount);
    const formatted = absAmount.toLocaleString('ja-JP');
    const prefix = amount < 0 ? '-' : '';
    return `${prefix}¥${formatted}`;
}

export function formatCurrencyCompact(amount) {
    const absAmount = Math.abs(amount);
    const prefix = amount < 0 ? '-' : '';
    if (absAmount >= 10000) {
        const man = (absAmount / 10000).toFixed(1).replace(/\.0$/, '');
        return `${prefix}${man}万円`;
    }
    return `${prefix}¥${absAmount.toLocaleString('ja-JP')}`;
}
