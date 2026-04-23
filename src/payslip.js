// ============================================
// Payslip Analyzer Module
// ============================================

import { Chart } from 'chart.js';
import { formatCurrency } from './data.js';

const PAYSLIP_KEY = 'payslip_records';

const EARNINGS_FIELDS = {
    baseSalary: '基本給',
    transportAllowance: '通勤手当',
    housingAllowance: '住宅手当',
    overtimePay: '残業代',
    otherEarnings: 'その他手当',
};

const DEDUCTION_FIELDS = {
    healthInsurance: '健康保険料',
    pension: '厚生年金保険料',
    employmentInsurance: '雇用保険料',
    incomeTax: '所得税',
    residentTax: '住民税',
    dcContribution: 'DC拠出',
    stockPurchase: '持株会',
    otherDeductions: 'その他控除',
};

// Deduction colors matching app palette
const DEDUCTION_COLORS = {
    healthInsurance: '#60a5fa',
    pension: '#818cf8',
    employmentInsurance: '#a78bfa',
    incomeTax: '#f87171',
    residentTax: '#fb923c',
    dcContribution: '#fbbf24',
    stockPurchase: '#f472b6',
    otherDeductions: '#94a3b8',
};

// ============================================
// Storage
// ============================================

function getAllPayslips() {
    try {
        const data = localStorage.getItem(PAYSLIP_KEY);
        return data ? JSON.parse(data) : [];
    } catch {
        return [];
    }
}

function saveAllPayslips(records) {
    localStorage.setItem(PAYSLIP_KEY, JSON.stringify(records));
}

function getPayslip(yearMonth) {
    return getAllPayslips().find(r => r.yearMonth === yearMonth) || null;
}

function savePayslip(record) {
    const records = getAllPayslips();
    const index = records.findIndex(r => r.yearMonth === record.yearMonth);
    if (index >= 0) {
        records[index] = { ...records[index], ...record, updatedAt: new Date().toISOString() };
    } else {
        records.push({ ...record, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
    }
    records.sort((a, b) => b.yearMonth.localeCompare(a.yearMonth));
    saveAllPayslips(records);
    return records;
}

function deletePayslip(yearMonth) {
    const records = getAllPayslips().filter(r => r.yearMonth !== yearMonth);
    saveAllPayslips(records);
    return records;
}

function createBlankPayslip(yearMonth) {
    return {
        yearMonth,
        earnings: { baseSalary: 0, transportAllowance: 0, housingAllowance: 0, overtimePay: 0, otherEarnings: 0 },
        deductions: { healthInsurance: 0, pension: 0, employmentInsurance: 0, incomeTax: 0, residentTax: 0, dcContribution: 0, stockPurchase: 0, otherDeductions: 0 },
        memo: '',
    };
}

function calcTotals(record) {
    const gross = Object.values(record.earnings).reduce((a, b) => a + b, 0);
    const deductions = Object.values(record.deductions).reduce((a, b) => a + b, 0);
    return {
        gross,
        deductions,
        net: gross - deductions,
        deductionRate: gross > 0 ? (deductions / gross) * 100 : 0,
    };
}

// ============================================
// State
// ============================================

let currentYearMonth = '';
let breakdownChart = null;
let trendChart = null;

// ============================================
// Init
// ============================================

export function initPayslip() {
    const now = new Date();
    currentYearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    const selector = document.getElementById('payslipYearMonthSelector');
    if (selector) {
        selector.value = currentYearMonth;
        selector.addEventListener('change', (e) => {
            currentYearMonth = e.target.value;
            loadPayslipForm();
        });
    }

    buildPayslipForm();
    loadPayslipForm();
    renderPayslipHistory();

    document.getElementById('savePayslipBtn')?.addEventListener('click', handleSave);
}

// ============================================
// Form
// ============================================

function buildPayslipForm() {
    const earningsContainer = document.getElementById('payslipEarningsFields');
    if (earningsContainer) {
        earningsContainer.innerHTML = '';
        for (const [key, label] of Object.entries(EARNINGS_FIELDS)) {
            earningsContainer.appendChild(createFieldRow(key, label, 'earnings'));
        }
    }

    const deductionContainer = document.getElementById('payslipDeductionFields');
    if (deductionContainer) {
        deductionContainer.innerHTML = '';
        for (const [key, label] of Object.entries(DEDUCTION_FIELDS)) {
            deductionContainer.appendChild(createFieldRow(key, label, 'deduction'));
        }
    }

    document.querySelectorAll('.payslip-input').forEach(input => {
        input.addEventListener('input', updateLiveSummary);
    });
}

function createFieldRow(key, label, type) {
    const row = document.createElement('div');
    row.className = 'input-field-row';
    row.innerHTML = `
        <label class="input-label" for="payslip-${type}-${key}">${label}</label>
        <div class="input-wrapper">
            <span class="input-prefix">¥</span>
            <input type="number" id="payslip-${type}-${key}" class="input-number payslip-input"
                   inputmode="numeric" pattern="[0-9]*" min="0" step="1000"
                   placeholder="0" data-type="${type}" data-key="${key}" />
        </div>
    `;
    return row;
}

function loadPayslipForm() {
    const record = getPayslip(currentYearMonth) || createBlankPayslip(currentYearMonth);

    for (const key of Object.keys(EARNINGS_FIELDS)) {
        const input = document.getElementById(`payslip-earnings-${key}`);
        if (input) input.value = record.earnings[key] || '';
    }

    for (const key of Object.keys(DEDUCTION_FIELDS)) {
        const input = document.getElementById(`payslip-deduction-${key}`);
        if (input) input.value = record.deductions[key] || '';
    }

    const memoInput = document.getElementById('payslipMemo');
    if (memoInput) memoInput.value = record.memo || '';

    updateLiveSummary();
    updateTrendChart();
}

function getFormData() {
    const earnings = {};
    for (const key of Object.keys(EARNINGS_FIELDS)) {
        earnings[key] = parseInt(document.getElementById(`payslip-earnings-${key}`)?.value) || 0;
    }

    const deductions = {};
    for (const key of Object.keys(DEDUCTION_FIELDS)) {
        deductions[key] = parseInt(document.getElementById(`payslip-deduction-${key}`)?.value) || 0;
    }

    return {
        yearMonth: currentYearMonth,
        earnings,
        deductions,
        memo: document.getElementById('payslipMemo')?.value || '',
    };
}

function handleSave() {
    const record = getFormData();
    savePayslip(record);
    showToast('保存しました ✓');
    renderPayslipHistory();
    updateTrendChart();
}

// ============================================
// Live Summary
// ============================================

function updateLiveSummary() {
    const record = getFormData();
    const totals = calcTotals(record);

    const grossEl = document.getElementById('payslipGross');
    const deductionsEl = document.getElementById('payslipDeductions');
    const netEl = document.getElementById('payslipNet');
    const rateEl = document.getElementById('payslipDeductionRate');

    if (grossEl) grossEl.textContent = formatCurrency(totals.gross);
    if (deductionsEl) deductionsEl.textContent = formatCurrency(totals.deductions);
    if (netEl) {
        netEl.textContent = formatCurrency(totals.net);
        netEl.className = `card-value ${totals.net >= 0 ? 'positive' : 'negative'}`;
    }
    if (rateEl) rateEl.textContent = `${totals.deductionRate.toFixed(1)}%`;

    updateBreakdownChart(record, totals);
}

// ============================================
// Charts
// ============================================

function updateBreakdownChart(record, totals) {
    const ctx = document.getElementById('payslipBreakdownChart')?.getContext('2d');
    if (!ctx) return;

    if (breakdownChart) {
        breakdownChart.destroy();
        breakdownChart = null;
    }

    if (totals.gross === 0) return;

    const deductionEntries = Object.entries(record.deductions).filter(([, v]) => v > 0);
    const labels = ['手取り', ...deductionEntries.map(([k]) => DEDUCTION_FIELDS[k])];
    const data = [totals.net, ...deductionEntries.map(([, v]) => v)];
    const colors = ['#34d399', ...deductionEntries.map(([k]) => DEDUCTION_COLORS[k])];

    breakdownChart = new Chart(ctx, {
        type: 'doughnut',
        data: {
            labels,
            datasets: [{
                data,
                backgroundColor: colors,
                borderColor: 'transparent',
                borderWidth: 0,
                hoverOffset: 8,
            }],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '62%',
            plugins: {
                legend: {
                    position: 'right',
                    labels: {
                        color: 'rgba(240,240,255,0.75)',
                        font: { size: 11 },
                        boxWidth: 12,
                        padding: 8,
                    },
                },
                tooltip: {
                    callbacks: {
                        label: (ctx) => {
                            const pct = ((ctx.raw / totals.gross) * 100).toFixed(1);
                            return ` ${formatCurrency(ctx.raw)} (${pct}%)`;
                        },
                    },
                },
            },
        },
    });
}

function updateTrendChart() {
    const ctx = document.getElementById('payslipTrendChart')?.getContext('2d');
    if (!ctx) return;

    if (trendChart) {
        trendChart.destroy();
        trendChart = null;
    }

    const records = getAllPayslips().slice(0, 12).reverse();
    if (records.length === 0) return;

    const labels = records.map(r => {
        const [y, m] = r.yearMonth.split('-');
        return `${y.slice(2)}/${m}`;
    });

    trendChart = new Chart(ctx, {
        type: 'line',
        data: {
            labels,
            datasets: [
                {
                    label: '総支給額',
                    data: records.map(r => calcTotals(r).gross),
                    borderColor: '#60a5fa',
                    backgroundColor: 'rgba(96,165,250,0.1)',
                    borderWidth: 2,
                    pointRadius: 4,
                    fill: true,
                    tension: 0.3,
                },
                {
                    label: '手取り額',
                    data: records.map(r => calcTotals(r).net),
                    borderColor: '#34d399',
                    backgroundColor: 'rgba(52,211,153,0.1)',
                    borderWidth: 2,
                    pointRadius: 4,
                    fill: true,
                    tension: 0.3,
                },
            ],
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    labels: {
                        color: 'rgba(240,240,255,0.75)',
                        font: { size: 12 },
                    },
                },
                tooltip: {
                    callbacks: {
                        label: (ctx) => ` ${ctx.dataset.label}: ${formatCurrency(ctx.raw)}`,
                    },
                },
            },
            scales: {
                x: {
                    ticks: { color: 'rgba(240,240,255,0.5)', font: { size: 11 } },
                    grid: { color: 'rgba(255,255,255,0.04)' },
                },
                y: {
                    ticks: {
                        color: 'rgba(240,240,255,0.5)',
                        font: { size: 11 },
                        callback: (v) => `¥${(v / 10000).toFixed(0)}万`,
                    },
                    grid: { color: 'rgba(255,255,255,0.04)' },
                },
            },
        },
    });
}

// ============================================
// History
// ============================================

export function renderPayslipHistory() {
    const container = document.getElementById('payslipHistoryList');
    if (!container) return;

    const records = getAllPayslips();
    if (records.length === 0) {
        container.innerHTML = '<p class="history-empty">まだデータがありません。上のフォームから入力してください。</p>';
        return;
    }

    container.innerHTML = '';
    records.forEach(record => {
        const totals = calcTotals(record);
        const el = document.createElement('div');
        el.className = 'history-item';
        el.innerHTML = `
            <div class="history-month">${formatYearMonth(record.yearMonth)}</div>
            <div class="history-data">
                <span class="history-income">総支給 ${formatCurrency(totals.gross)}</span>
                <span class="history-expense">控除 ${formatCurrency(totals.deductions)}</span>
                <span class="history-balance positive">手取り ${formatCurrency(totals.net)}</span>
                <span class="payslip-rate-badge">${totals.deductionRate.toFixed(1)}%控除</span>
            </div>
            <div class="history-actions">
                <button class="history-edit-btn" data-ym="${record.yearMonth}" title="編集">📝</button>
                <button class="history-delete-btn" data-ym="${record.yearMonth}" title="削除">🗑️</button>
            </div>
        `;
        container.appendChild(el);
    });

    container.querySelectorAll('.history-edit-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            currentYearMonth = btn.dataset.ym;
            document.getElementById('payslipYearMonthSelector').value = currentYearMonth;
            loadPayslipForm();
        });
    });

    container.querySelectorAll('.history-delete-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const ym = btn.dataset.ym;
            if (confirm(`${formatYearMonth(ym)}の給与明細データを削除しますか？`)) {
                deletePayslip(ym);
                renderPayslipHistory();
                updateTrendChart();
                showToast('削除しました');
            }
        });
    });
}

// ============================================
// Helpers
// ============================================

function formatYearMonth(ym) {
    const [y, m] = ym.split('-');
    return `${y}年${parseInt(m)}月`;
}

function showToast(message, isError = false) {
    document.querySelectorAll('.toast').forEach(t => t.remove());
    const toast = document.createElement('div');
    toast.className = `toast ${isError ? 'toast-error' : 'toast-success'}`;
    toast.textContent = message;
    document.body.appendChild(toast);
    requestAnimationFrame(() => {
        toast.classList.add('toast-show');
        setTimeout(() => {
            toast.classList.remove('toast-show');
            setTimeout(() => toast.remove(), 300);
        }, 2000);
    });
}
