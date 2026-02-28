// ============================================
// Comparison Charts: Actual vs Simulation
// ============================================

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
import { getAllRecords, calcTotals, getRecordsByYear } from './storage.js';
import { monthlyTotals, monthlyExpenses, formatCurrency } from './data.js';

const gridColor = 'rgba(255,255,255,0.08)';

// Store chart instances for cleanup
let comparisonBarChart = null;
let monthlyTrendChart = null;
let categoryCompareChart = null;

// ==============================
// Refresh all comparison charts
// ==============================
export function refreshComparison() {
    const records = getAllRecords();
    if (records.length === 0) {
        showNoData();
        return;
    }
    hideNoData();
    renderComparisonBar(records);
    renderMonthlyTrend(records);
    renderCategoryCompare(records);
    updateComparisonStats(records);
}

function showNoData() {
    const el = document.getElementById('comparisonNoData');
    if (el) el.style.display = 'flex';
    const content = document.getElementById('comparisonContent');
    if (content) content.style.display = 'none';
}

function hideNoData() {
    const el = document.getElementById('comparisonNoData');
    if (el) el.style.display = 'none';
    const content = document.getElementById('comparisonContent');
    if (content) content.style.display = '';
}

// ==============================
// 1. Actual vs Budget Bar Chart
// ==============================
function renderComparisonBar(records) {
    const ctx = document.getElementById('comparisonBarChart')?.getContext('2d');
    if (!ctx) return;

    // Get latest record
    const latest = records[0];
    const totals = calcTotals(latest);

    const simIncome = monthlyTotals.income;
    const simExpense = monthlyTotals.expense;

    if (comparisonBarChart) comparisonBarChart.destroy();

    comparisonBarChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: ['収入', '支出'],
            datasets: [
                {
                    label: 'シミュレーション',
                    data: [simIncome, simExpense],
                    backgroundColor: 'rgba(129, 140, 248, 0.6)',
                    borderColor: 'rgba(129, 140, 248, 1)',
                    borderWidth: 1,
                    borderRadius: 6,
                },
                {
                    label: `実績 (${formatYM(latest.yearMonth)})`,
                    data: [totals.totalIncome, totals.totalExpense],
                    backgroundColor: 'rgba(52, 211, 153, 0.6)',
                    borderColor: 'rgba(52, 211, 153, 1)',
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
// 2. Monthly Trend Line Chart
// ==============================
function renderMonthlyTrend(records) {
    const ctx = document.getElementById('monthlyTrendChart')?.getContext('2d');
    if (!ctx) return;

    // Sort ascending
    const sorted = [...records].sort((a, b) => a.yearMonth.localeCompare(b.yearMonth));
    const labels = sorted.map(r => formatYM(r.yearMonth));
    const incomes = sorted.map(r => calcTotals(r).totalIncome);
    const expenses = sorted.map(r => calcTotals(r).totalExpense);
    const balances = sorted.map(r => calcTotals(r).balance);

    // Simulation lines
    const simIncomeLine = sorted.map(() => monthlyTotals.income);
    const simExpenseLine = sorted.map(() => monthlyTotals.expense);

    if (monthlyTrendChart) monthlyTrendChart.destroy();

    monthlyTrendChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels,
            datasets: [
                {
                    label: '実績収入',
                    data: incomes,
                    borderColor: 'rgba(52, 211, 153, 1)',
                    backgroundColor: 'rgba(52, 211, 153, 0.1)',
                    fill: false,
                    tension: 0.3,
                    pointRadius: 5,
                    pointHoverRadius: 8,
                    borderWidth: 2.5,
                },
                {
                    label: '実績支出',
                    data: expenses,
                    borderColor: 'rgba(248, 113, 113, 1)',
                    backgroundColor: 'rgba(248, 113, 113, 0.1)',
                    fill: false,
                    tension: 0.3,
                    pointRadius: 5,
                    pointHoverRadius: 8,
                    borderWidth: 2.5,
                },
                {
                    label: '予算収入',
                    data: simIncomeLine,
                    borderColor: 'rgba(129, 140, 248, 0.5)',
                    borderDash: [8, 4],
                    fill: false,
                    pointRadius: 0,
                    borderWidth: 2,
                },
                {
                    label: '予算支出',
                    data: simExpenseLine,
                    borderColor: 'rgba(244, 114, 182, 0.5)',
                    borderDash: [8, 4],
                    fill: false,
                    pointRadius: 0,
                    borderWidth: 2,
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'top',
                    labels: { font: { size: 11 }, boxWidth: 14 },
                },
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
// 3. Category Compare (latest month)
// ==============================
function renderCategoryCompare(records) {
    const ctx = document.getElementById('categoryCompareChart')?.getContext('2d');
    if (!ctx) return;

    const latest = records[0];

    // Map categories
    const categories = [
        { key: 'rent', label: '家賃', sim: 115000 },
        { key: 'electricity', label: '電気代', sim: 26750 },
        { key: 'water', label: '水道代', sim: 11100 },
        { key: 'insurance', label: '保険', sim: 10224 },
        { key: 'nhk', label: 'NHK', sim: 2200 },
        { key: 'dc', label: 'DC拠出', sim: 25000 },
        { key: 'stockPurchase', label: '持株会', sim: 20000 },
        { key: 'livingCost', label: '食費・通信等', sim: 175000 },
        { key: 'schoolFee', label: '高校学費', sim: 35000 },
    ];

    if (categoryCompareChart) categoryCompareChart.destroy();

    categoryCompareChart = new Chart(ctx, {
        type: 'bar',
        data: {
            labels: categories.map(c => c.label),
            datasets: [
                {
                    label: 'シミュレーション',
                    data: categories.map(c => c.sim),
                    backgroundColor: 'rgba(129, 140, 248, 0.6)',
                    borderColor: 'rgba(129, 140, 248, 1)',
                    borderWidth: 1,
                    borderRadius: 4,
                },
                {
                    label: `実績 (${formatYM(latest.yearMonth)})`,
                    data: categories.map(c => latest.expenses[c.key] || 0),
                    backgroundColor: 'rgba(251, 191, 36, 0.6)',
                    borderColor: 'rgba(251, 191, 36, 1)',
                    borderWidth: 1,
                    borderRadius: 4,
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
                x: {
                    grid: { color: gridColor },
                    ticks: { font: { size: 10 }, maxRotation: 45 },
                },
                y: {
                    grid: { color: gridColor },
                    ticks: { callback: (v) => `${(v / 10000).toFixed(0)}万` },
                },
            },
        },
    });
}

// ==============================
// Stats Summary
// ==============================
function updateComparisonStats(records) {
    const latest = records[0];
    const totals = calcTotals(latest);

    const incomeDiff = totals.totalIncome - monthlyTotals.income;
    const expenseDiff = totals.totalExpense - monthlyTotals.expense;

    const incDiffEl = document.getElementById('statIncomeDiff');
    const expDiffEl = document.getElementById('statExpenseDiff');
    const monthEl = document.getElementById('statMonth');

    if (monthEl) monthEl.textContent = formatYM(latest.yearMonth);
    if (incDiffEl) {
        incDiffEl.textContent = `${incomeDiff >= 0 ? '+' : ''}${formatCurrency(incomeDiff)}`;
        incDiffEl.className = `stat-diff ${incomeDiff >= 0 ? 'positive' : 'negative'}`;
    }
    if (expDiffEl) {
        expDiffEl.textContent = `${expenseDiff >= 0 ? '+' : ''}${formatCurrency(expenseDiff)}`;
        expDiffEl.className = `stat-diff ${expenseDiff <= 0 ? 'positive' : 'negative'}`;
    }
}

function formatYM(ym) {
    const [y, m] = ym.split('-');
    return `${y}/${parseInt(m)}月`;
}
