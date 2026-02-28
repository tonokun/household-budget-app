// ============================================
// Input Form Controller
// ============================================

import { getRecord, saveRecord, deleteRecord, getAllRecords, createBlankRecord, calcTotals, exportData, importData } from './storage.js';
import { formatCurrency } from './data.js';

let currentYearMonth = '';
let onRecordChange = null; // callback

const EXPENSE_LABELS = {
    rent: '家賃',
    electricity: '電気代',
    water: '水道代',
    insurance: '保険',
    nhk: 'NHK',
    dc: '企業型DC拠出',
    stockPurchase: '持株会',
    livingCost: '食費・通信・その他',
    schoolFee: '高校学費',
    other: 'その他支出',
};

const INCOME_LABELS = {
    salary: '給与手取り',
    bonus: 'ボーナス',
    other: 'その他収入',
};

export function initInput(recordChangeCallback) {
    onRecordChange = recordChangeCallback;

    // Set default year-month to current
    const now = new Date();
    currentYearMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;

    const selector = document.getElementById('yearMonthSelector');
    if (selector) {
        selector.value = currentYearMonth;
        selector.addEventListener('change', (e) => {
            currentYearMonth = e.target.value;
            loadFormData();
        });
    }

    // Build form fields
    buildFormFields();
    loadFormData();
    renderHistory();

    // Save button
    document.getElementById('saveRecordBtn')?.addEventListener('click', handleSave);

    // Export / Import
    document.getElementById('exportBtn')?.addEventListener('click', () => {
        exportData();
        showToast('データをエクスポートしました');
    });

    document.getElementById('importBtn')?.addEventListener('click', () => {
        document.getElementById('importFile')?.click();
    });

    document.getElementById('importFile')?.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (evt) => {
            const result = importData(evt.target.result);
            if (result.success) {
                showToast(`${result.count}件のデータをインポートしました`);
                renderHistory();
                if (onRecordChange) onRecordChange();
            } else {
                showToast('インポート失敗: ' + result.error, true);
            }
        };
        reader.readAsText(file);
    });
}

function buildFormFields() {
    // Income fields
    const incomeContainer = document.getElementById('incomeFields');
    if (incomeContainer) {
        incomeContainer.innerHTML = '';
        for (const [key, label] of Object.entries(INCOME_LABELS)) {
            incomeContainer.appendChild(createFieldRow(key, label, 'income'));
        }
    }

    // Expense fields
    const expenseContainer = document.getElementById('expenseFields');
    if (expenseContainer) {
        expenseContainer.innerHTML = '';
        for (const [key, label] of Object.entries(EXPENSE_LABELS)) {
            expenseContainer.appendChild(createFieldRow(key, label, 'expense'));
        }
    }
}

function createFieldRow(key, label, type) {
    const row = document.createElement('div');
    row.className = 'input-field-row';
    row.innerHTML = `
    <label class="input-label" for="${type}-${key}">${label}</label>
    <div class="input-wrapper">
      <span class="input-prefix">¥</span>
      <input type="number" id="${type}-${key}" class="input-number"
             inputmode="numeric" pattern="[0-9]*" min="0" step="1000"
             placeholder="0" data-type="${type}" data-key="${key}" />
    </div>
  `;
    return row;
}

function loadFormData() {
    const record = getRecord(currentYearMonth) || createBlankRecord(currentYearMonth);

    // Fill income
    for (const key of Object.keys(INCOME_LABELS)) {
        const input = document.getElementById(`income-${key}`);
        if (input) input.value = record.income[key] || '';
    }

    // Fill expense
    for (const key of Object.keys(EXPENSE_LABELS)) {
        const input = document.getElementById(`expense-${key}`);
        if (input) input.value = record.expenses[key] || '';
    }

    // Memo
    const memoInput = document.getElementById('recordMemo');
    if (memoInput) memoInput.value = record.memo || '';

    updateLiveTotals();
}

function getFormData() {
    const income = {};
    for (const key of Object.keys(INCOME_LABELS)) {
        income[key] = parseInt(document.getElementById(`income-${key}`)?.value) || 0;
    }

    const expenses = {};
    for (const key of Object.keys(EXPENSE_LABELS)) {
        expenses[key] = parseInt(document.getElementById(`expense-${key}`)?.value) || 0;
    }

    return {
        yearMonth: currentYearMonth,
        income,
        expenses,
        memo: document.getElementById('recordMemo')?.value || '',
    };
}

function handleSave() {
    const record = getFormData();
    saveRecord(record);
    showToast('保存しました ✓');
    renderHistory();
    updateLiveTotals();
    if (onRecordChange) onRecordChange();
}

function updateLiveTotals() {
    const record = getFormData();
    const totals = calcTotals(record);

    const incTotal = document.getElementById('liveIncomeTotal');
    const expTotal = document.getElementById('liveExpenseTotal');
    const balTotal = document.getElementById('liveBalance');

    if (incTotal) incTotal.textContent = formatCurrency(totals.totalIncome);
    if (expTotal) expTotal.textContent = formatCurrency(totals.totalExpense);
    if (balTotal) {
        balTotal.textContent = formatCurrency(totals.balance);
        balTotal.className = `live-total-value ${totals.balance >= 0 ? 'positive' : 'negative'}`;
    }
}

// Attach live update to all inputs
export function attachLiveUpdates() {
    document.querySelectorAll('.input-number').forEach(input => {
        input.addEventListener('input', updateLiveTotals);
    });
}

export function renderHistory() {
    const container = document.getElementById('historyList');
    if (!container) return;

    const records = getAllRecords();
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
        <span class="history-income">収入 ${formatCurrency(totals.totalIncome)}</span>
        <span class="history-expense">支出 ${formatCurrency(totals.totalExpense)}</span>
        <span class="history-balance ${totals.balance >= 0 ? 'positive' : 'negative'}">
          収支 ${formatCurrency(totals.balance)}
        </span>
      </div>
      <div class="history-actions">
        <button class="history-edit-btn" data-ym="${record.yearMonth}" title="編集">📝</button>
        <button class="history-delete-btn" data-ym="${record.yearMonth}" title="削除">🗑️</button>
      </div>
    `;
        container.appendChild(el);
    });

    // Event listeners
    container.querySelectorAll('.history-edit-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const ym = btn.dataset.ym;
            currentYearMonth = ym;
            document.getElementById('yearMonthSelector').value = ym;
            loadFormData();
            // Scroll to top of form
            document.getElementById('section-input')?.scrollTo({ top: 0, behavior: 'smooth' });
        });
    });

    container.querySelectorAll('.history-delete-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const ym = btn.dataset.ym;
            if (confirm(`${formatYearMonth(ym)}のデータを削除しますか？`)) {
                deleteRecord(ym);
                renderHistory();
                showToast('削除しました');
                if (onRecordChange) onRecordChange();
            }
        });
    });
}

function formatYearMonth(ym) {
    const [y, m] = ym.split('-');
    return `${y}年${parseInt(m)}月`;
}

function showToast(message, isError = false) {
    // Remove existing toast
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
