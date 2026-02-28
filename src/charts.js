import {
    Chart,
    DoughnutController,
    BarController,
    LineController,
    ArcElement,
    BarElement,
    LineElement,
    PointElement,
    CategoryScale,
    LinearScale,
    Tooltip,
    Legend,
    Filler,
} from 'chart.js';

// Register Chart.js components
Chart.register(
    DoughnutController,
    BarController,
    LineController,
    ArcElement,
    BarElement,
    LineElement,
    PointElement,
    CategoryScale,
    LinearScale,
    Tooltip,
    Legend,
    Filler
);

// Shared defaults
Chart.defaults.font.family = "'Inter', 'Noto Sans JP', sans-serif";
Chart.defaults.color = 'rgba(255,255,255,0.75)';
Chart.defaults.plugins.legend.labels.padding = 14;
Chart.defaults.plugins.legend.labels.usePointStyle = true;

const gridColor = 'rgba(255,255,255,0.08)';

// ==============================
// 1. 支出内訳ドーナツ
// ==============================
export function createExpenseDonut(ctx, expenses) {
    return new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: expenses.map(e => e.label),
            datasets: [{
                data: expenses.map(e => e.amount),
                backgroundColor: expenses.map(e => e.color),
                borderColor: 'rgba(15,15,30,0.6)',
                borderWidth: 2,
                hoverOffset: 12,
            }],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '62%',
            plugins: {
                legend: {
                    position: 'right',
                    labels: { font: { size: 11 } },
                },
                tooltip: {
                    callbacks: {
                        label: (ctx) => {
                            const val = ctx.parsed;
                            const total = ctx.dataset.data.reduce((a, b) => a + b, 0);
                            const pct = ((val / total) * 100).toFixed(1);
                            return `${ctx.label}: ¥${val.toLocaleString()} (${pct}%)`;
                        },
                    },
                },
            },
        },
    });
}

// ==============================
// 2. 年間収支バランス棒グラフ
// ==============================
export function createAnnualBar(ctx, annualTotals) {
    return new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['年間収入', '年間支出', '年間余剰'],
            datasets: [{
                data: [annualTotals.income, annualTotals.expense, annualTotals.surplus],
                backgroundColor: [
                    'rgba(52, 211, 153, 0.8)',
                    'rgba(248, 113, 113, 0.8)',
                    'rgba(96, 165, 250, 0.8)',
                ],
                borderColor: [
                    'rgba(52, 211, 153, 1)',
                    'rgba(248, 113, 113, 1)',
                    'rgba(96, 165, 250, 1)',
                ],
                borderWidth: 1,
                borderRadius: 6,
            }],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: (ctx) => `¥${ctx.parsed.y.toLocaleString()}`,
                    },
                },
            },
            scales: {
                x: {
                    grid: { color: gridColor },
                    ticks: { font: { size: 12 } },
                },
                y: {
                    grid: { color: gridColor },
                    ticks: {
                        callback: (val) => `${(val / 10000).toFixed(0)}万`,
                    },
                },
            },
        },
    });
}

// ==============================
// 3. 二重負担 横棒グラフ
// ==============================
export function createDualBurdenBar(ctx, scenarios) {
    return new Chart(ctx, {
        type: 'bar',
        data: {
            labels: scenarios.map(s => s.label),
            datasets: [{
                label: '追加負担総額',
                data: scenarios.map(s => s.total),
                backgroundColor: [
                    'rgba(251, 191, 36, 0.8)',
                    'rgba(251, 146, 60, 0.8)',
                    'rgba(239, 68, 68, 0.8)',
                ],
                borderColor: [
                    'rgba(251, 191, 36, 1)',
                    'rgba(251, 146, 60, 1)',
                    'rgba(239, 68, 68, 1)',
                ],
                borderWidth: 1,
                borderRadius: 6,
            }],
        },
        options: {
            indexAxis: 'y',
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: (ctx) => `¥${ctx.parsed.x.toLocaleString()}  ${scenarios[ctx.dataIndex].note}`,
                    },
                },
            },
            scales: {
                x: {
                    grid: { color: gridColor },
                    ticks: {
                        callback: (val) => `${(val / 10000).toFixed(0)}万`,
                    },
                },
                y: {
                    grid: { color: gridColor },
                    ticks: { font: { size: 13 } },
                },
            },
        },
    });
}

// ==============================
// 4. 3年 収入 vs 支出
// ==============================
export function createForecastIncomeExpense(ctx, forecast) {
    return new Chart(ctx, {
        type: 'bar',
        data: {
            labels: forecast.years,
            datasets: [
                {
                    label: '年間収入',
                    data: forecast.income.annualTotal,
                    backgroundColor: 'rgba(52, 211, 153, 0.7)',
                    borderColor: 'rgba(52, 211, 153, 1)',
                    borderWidth: 1,
                    borderRadius: 6,
                },
                {
                    label: '年間支出',
                    data: forecast.expenses.annualTotal,
                    backgroundColor: 'rgba(248, 113, 113, 0.7)',
                    borderColor: 'rgba(248, 113, 113, 1)',
                    borderWidth: 1,
                    borderRadius: 6,
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { position: 'top' },
                tooltip: {
                    callbacks: {
                        label: (ctx) => `${ctx.dataset.label}: ¥${ctx.parsed.y.toLocaleString()}`,
                    },
                },
            },
            scales: {
                x: { grid: { color: gridColor } },
                y: {
                    grid: { color: gridColor },
                    ticks: { callback: (v) => `${(v / 10000).toFixed(0)}万` },
                },
            },
        },
    });
}

// ==============================
// 5. 年間余剰推移
// ==============================
export function createForecastSurplus(ctx, forecast) {
    return new Chart(ctx, {
        type: 'bar',
        data: {
            labels: forecast.years,
            datasets: [{
                label: '年間余剰',
                data: forecast.annualSurplus,
                backgroundColor: [
                    'rgba(96, 165, 250, 0.8)',
                    'rgba(129, 140, 248, 0.8)',
                    'rgba(167, 139, 250, 0.8)',
                ],
                borderColor: [
                    'rgba(96, 165, 250, 1)',
                    'rgba(129, 140, 248, 1)',
                    'rgba(167, 139, 250, 1)',
                ],
                borderWidth: 1,
                borderRadius: 6,
            }],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: (ctx) => `¥${ctx.parsed.y.toLocaleString()}`,
                    },
                },
            },
            scales: {
                x: { grid: { color: gridColor } },
                y: {
                    grid: { color: gridColor },
                    ticks: { callback: (v) => `${(v / 10000).toFixed(0)}万` },
                    beginAtZero: true,
                },
            },
        },
    });
}

// ==============================
// 6. 累積資産推移（折れ線）
// ==============================
export function createAssetTrend(ctx, forecast) {
    return new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['スタート時', ...forecast.years.map(y => y + '末')],
            datasets: [{
                label: '累積預貯金',
                data: [forecast.assets.initialSavings, ...forecast.assets.cumulativeSavings],
                borderColor: 'rgba(52, 211, 153, 1)',
                backgroundColor: 'rgba(52, 211, 153, 0.1)',
                fill: true,
                tension: 0.3,
                pointRadius: 6,
                pointHoverRadius: 9,
                pointBackgroundColor: 'rgba(52, 211, 153, 1)',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                borderWidth: 3,
            }],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: (ctx) => `¥${ctx.parsed.y.toLocaleString()}`,
                    },
                },
            },
            scales: {
                x: { grid: { color: gridColor } },
                y: {
                    grid: { color: gridColor },
                    ticks: { callback: (v) => `${(v / 10000).toFixed(0)}万` },
                },
            },
        },
    });
}

// ==============================
// 7. DC資産予測（折れ線）
// ==============================
export function createDcAssetTrend(ctx, forecast) {
    return new Chart(ctx, {
        type: 'line',
        data: {
            labels: ['現在', ...forecast.years.map(y => y + '末')],
            datasets: [{
                label: 'DC資産予測',
                data: [forecast.dc.currentValue, ...forecast.dc.projectedValue],
                borderColor: 'rgba(129, 140, 248, 1)',
                backgroundColor: 'rgba(129, 140, 248, 0.1)',
                fill: true,
                tension: 0.3,
                pointRadius: 6,
                pointHoverRadius: 9,
                pointBackgroundColor: 'rgba(129, 140, 248, 1)',
                pointBorderColor: '#fff',
                pointBorderWidth: 2,
                borderWidth: 3,
            }],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: { display: false },
                tooltip: {
                    callbacks: {
                        label: (ctx) => `¥${ctx.parsed.y.toLocaleString()}`,
                    },
                },
            },
            scales: {
                x: { grid: { color: gridColor } },
                y: {
                    grid: { color: gridColor },
                    ticks: { callback: (v) => `${(v / 10000).toFixed(0)}万` },
                },
            },
        },
    });
}

// ==============================
// 8. 3年支出内訳積み上げ棒
// ==============================
export function createExpenseBreakdown3yr(ctx, forecast) {
    const categories = [
        { key: 'rent', label: '家賃', color: 'rgba(99, 102, 241, 0.8)' },
        { key: 'electricity', label: '電気代', color: 'rgba(139, 92, 246, 0.8)' },
        { key: 'water', label: '水道代', color: 'rgba(167, 139, 250, 0.8)' },
        { key: 'insurance', label: '保険', color: 'rgba(192, 132, 252, 0.8)' },
        { key: 'nhk', label: 'NHK', color: 'rgba(216, 180, 254, 0.8)' },
        { key: 'dc', label: 'DC拠出', color: 'rgba(129, 140, 248, 0.8)' },
        { key: 'stockPurchase', label: '持株会', color: 'rgba(124, 58, 237, 0.8)' },
        { key: 'livingCost', label: '食費・通信等', color: 'rgba(244, 114, 182, 0.8)' },
        { key: 'schoolFee', label: '高校学費', color: 'rgba(251, 146, 60, 0.8)' },
    ];

    // Convert monthly to annual
    const datasets = categories.map(cat => ({
        label: cat.label,
        data: forecast.expenses[cat.key].map(v => v * 12),
        backgroundColor: cat.color,
        borderRadius: 2,
    }));

    return new Chart(ctx, {
        type: 'bar',
        data: {
            labels: forecast.years,
            datasets,
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { font: { size: 10 }, boxWidth: 12 },
                },
                tooltip: {
                    callbacks: {
                        label: (ctx) => `${ctx.dataset.label}: ¥${ctx.parsed.y.toLocaleString()}/年`,
                    },
                },
            },
            scales: {
                x: {
                    stacked: true,
                    grid: { color: gridColor },
                },
                y: {
                    stacked: true,
                    grid: { color: gridColor },
                    ticks: { callback: (v) => `${(v / 10000).toFixed(0)}万` },
                },
            },
        },
    });
}

// ==============================
// 9. 余剰資金配分ドーナツ
// ==============================
export function createAllocationDonut(ctx, items) {
    // Use absolute values for display
    const displayItems = items.filter(i => i.annual > 0);

    return new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels: displayItems.map(i => i.label),
            datasets: [{
                data: displayItems.map(i => i.annual),
                backgroundColor: displayItems.map(i => i.color),
                borderColor: 'rgba(15,15,30,0.6)',
                borderWidth: 2,
                hoverOffset: 12,
            }],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '62%',
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { font: { size: 12 } },
                },
                tooltip: {
                    callbacks: {
                        label: (ctx) => {
                            const val = ctx.parsed;
                            return `${ctx.label}: ¥${val.toLocaleString()}/年 (月¥${Math.round(val / 12).toLocaleString()})`;
                        },
                    },
                },
            },
        },
    });
}
