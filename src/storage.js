// ============================================
// LocalStorage CRUD for Monthly Records
// ============================================

const STORAGE_KEY = 'household_budget_records';

// Get all records
export function getAllRecords() {
    try {
        const data = localStorage.getItem(STORAGE_KEY);
        return data ? JSON.parse(data) : [];
    } catch {
        return [];
    }
}

// Save all records
function saveAllRecords(records) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

// Get record by year-month (e.g., "2026-03")
export function getRecord(yearMonth) {
    const records = getAllRecords();
    return records.find(r => r.yearMonth === yearMonth) || null;
}

// Save or update a record
export function saveRecord(record) {
    const records = getAllRecords();
    const index = records.findIndex(r => r.yearMonth === record.yearMonth);
    if (index >= 0) {
        records[index] = { ...records[index], ...record, updatedAt: new Date().toISOString() };
    } else {
        records.push({ ...record, createdAt: new Date().toISOString(), updatedAt: new Date().toISOString() });
    }
    // Sort by yearMonth descending
    records.sort((a, b) => b.yearMonth.localeCompare(a.yearMonth));
    saveAllRecords(records);
    return records;
}

// Delete a record
export function deleteRecord(yearMonth) {
    const records = getAllRecords().filter(r => r.yearMonth !== yearMonth);
    saveAllRecords(records);
    return records;
}

// Create a blank record template
export function createBlankRecord(yearMonth) {
    return {
        yearMonth,
        income: {
            salary: 0,
            bonus: 0,
            other: 0,
        },
        expenses: {
            rent: 0,
            electricity: 0,
            water: 0,
            insurance: 0,
            nhk: 0,
            dc: 0,
            stockPurchase: 0,
            livingCost: 0,
            schoolFee: 0,
            other: 0,
        },
        memo: '',
    };
}

// Calculate totals for a record
export function calcTotals(record) {
    const totalIncome = Object.values(record.income).reduce((a, b) => a + b, 0);
    const totalExpense = Object.values(record.expenses).reduce((a, b) => a + b, 0);
    return {
        totalIncome,
        totalExpense,
        balance: totalIncome - totalExpense,
    };
}

// Get records for a given year
export function getRecordsByYear(year) {
    return getAllRecords().filter(r => r.yearMonth.startsWith(String(year)));
}

// Export data as JSON
export function exportData() {
    const data = getAllRecords();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `household_budget_${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
}

// Import data from JSON
export function importData(jsonString) {
    try {
        const data = JSON.parse(jsonString);
        if (Array.isArray(data)) {
            saveAllRecords(data);
            return { success: true, count: data.length };
        }
        return { success: false, error: 'Invalid format' };
    } catch (e) {
        return { success: false, error: e.message };
    }
}
