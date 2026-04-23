import './style.css';
import {
    monthlyExpenses,
    monthlyTotals,
    annualTotals,
    rentRatio,
    dualBurden,
    forecast3yr,
    allocation,
    actionPlan,
    formatCurrency,
} from './data.js';
import {
    createExpenseDonut,
    createAnnualBar,
    createDualBurdenBar,
    createForecastIncomeExpense,
    createForecastSurplus,
    createAssetTrend,
    createDcAssetTrend,
    createExpenseBreakdown3yr,
    createAllocationDonut,
} from './charts.js';
import { initInput, attachLiveUpdates } from './input.js';
import { refreshComparison } from './comparison.js';
import { initPayslip } from './payslip.js';

// ===================================
// Navigation
// ===================================
function initNavigation() {
    // Desktop tabs
    const tabs = document.querySelectorAll('.nav-tab');
    // Mobile bottom nav
    const mobileBtns = document.querySelectorAll('.mobile-nav-btn');
    const sections = document.querySelectorAll('.dashboard-section');
    const moreMenu = document.getElementById('mobileMoreMenu');
    const moreMenuBackdrop = document.getElementById('moreMenuBackdrop');
    const moreMenuItems = document.querySelectorAll('.more-menu-item');

    function switchSection(target) {
        // Close more menu if open
        moreMenu?.classList.remove('open');

        // Update desktop tabs
        tabs.forEach(t => t.classList.remove('active'));
        const activeTab = document.querySelector(`.nav-tab[data-section="${target}"]`);
        if (activeTab) activeTab.classList.add('active');

        // Update mobile buttons
        mobileBtns.forEach(b => b.classList.remove('active'));
        const activeMobileBtn = document.querySelector(`.mobile-nav-btn[data-section="${target}"]`);
        if (activeMobileBtn) activeMobileBtn.classList.add('active');
        // If it's a "more" submenu item, keep "more" highlighted
        if (['dual-burden', 'allocation', 'action-plan', 'payslip'].includes(target)) {
            const moreBtn = document.querySelector('.mobile-nav-btn[data-section="more"]');
            if (moreBtn) moreBtn.classList.add('active');
        }

        // Switch sections
        sections.forEach(s => {
            s.classList.remove('active');
            if (s.id === `section-${target}`) {
                s.classList.add('active');
                s.style.animation = 'none';
                s.offsetHeight;
                s.style.animation = '';
            }
        });

        // Refresh comparison charts when switching to comparison tab
        if (target === 'comparison') {
            refreshComparison();
        }

        // Scroll to top
        window.scrollTo({ top: 0, behavior: 'smooth' });
    }

    // Desktop tab clicks
    tabs.forEach(tab => {
        tab.addEventListener('click', () => switchSection(tab.dataset.section));
    });

    // Mobile nav clicks
    mobileBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            const section = btn.dataset.section;
            if (section === 'more') {
                moreMenu?.classList.toggle('open');
            } else {
                switchSection(section);
            }
        });
    });

    // More menu items
    moreMenuItems.forEach(item => {
        item.addEventListener('click', () => {
            switchSection(item.dataset.section);
        });
    });

    // Close more menu on backdrop click
    moreMenuBackdrop?.addEventListener('click', () => {
        moreMenu?.classList.remove('open');
    });
}

// ===================================
// Animated Counter
// ===================================
function animateValue(element, targetValue, duration = 1200) {
    const start = performance.now();
    const isNegative = targetValue < 0;
    const absTarget = Math.abs(targetValue);

    function update(currentTime) {
        const elapsed = currentTime - start;
        const progress = Math.min(elapsed / duration, 1);
        const eased = 1 - Math.pow(1 - progress, 3);
        const current = Math.round(absTarget * eased);
        const formatted = current.toLocaleString('ja-JP');
        element.textContent = `${isNegative ? '-' : ''}¥${formatted}`;
        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }
    requestAnimationFrame(update);
}

// ===================================
// Section 1: Overview
// ===================================
function initOverview() {
    setTimeout(() => {
        animateValue(document.getElementById('monthly-income'), monthlyTotals.income);
        animateValue(document.getElementById('monthly-expense'), monthlyTotals.expense);
        animateValue(document.getElementById('monthly-balance'), monthlyTotals.balance);
        animateValue(document.getElementById('annual-surplus'), annualTotals.surplus);
        document.getElementById('balance-note').textContent = monthlyTotals.balanceNote;
    }, 300);

    const donutCtx = document.getElementById('expenseDonut').getContext('2d');
    createExpenseDonut(donutCtx, monthlyExpenses);

    const barCtx = document.getElementById('annualBar').getContext('2d');
    createAnnualBar(barCtx, annualTotals);

    // Rent Ratio Gauge
    const pct = rentRatio.value * 100;
    const fill = document.getElementById('rentGaugeFill');
    const marker = document.getElementById('rentGaugeMarker');
    const valueEl = document.getElementById('rentRatioValue');

    setTimeout(() => {
        fill.style.width = `${(pct / 50) * 100}%`;
        marker.style.left = `${(pct / 50) * 100}%`;
        valueEl.textContent = `${pct.toFixed(1)}%`;
        valueEl.classList.add(pct <= 30 ? 'safe' : 'warning');
    }, 500);
}

// ===================================
// Section 2: Dual Burden
// ===================================
function initDualBurden() {
    document.getElementById('dual-loan').textContent = formatCurrency(dualBurden.monthlyExtra[0].amount);
    document.getElementById('dual-tax').textContent = formatCurrency(dualBurden.monthlyExtra[1].amount);
    document.getElementById('dual-utility').textContent = formatCurrency(dualBurden.monthlyExtra[2].amount);
    document.getElementById('dual-total').textContent = formatCurrency(dualBurden.monthlyTotal);

    const barCtx = document.getElementById('dualBurdenBar').getContext('2d');
    createDualBurdenBar(barCtx, dualBurden.scenarios);

    document.getElementById('fund-surplus').textContent = formatCurrency(dualBurden.funding.annualSurplus);
    document.getElementById('fund-burden').textContent = `-${formatCurrency(dualBurden.funding.sixMonthBurden)}`;
    document.getElementById('fund-net').textContent = formatCurrency(dualBurden.funding.netSurplus);
    const netEl = document.getElementById('fund-net');
    netEl.classList.add(dualBurden.funding.netSurplus >= 0 ? 'positive' : 'negative');
}

// ===================================
// Section 3: 3-Year Forecast
// ===================================
function initForecast() {
    const ctx1 = document.getElementById('forecastIncomeExpense').getContext('2d');
    createForecastIncomeExpense(ctx1, forecast3yr);

    const ctx2 = document.getElementById('forecastSurplus').getContext('2d');
    createForecastSurplus(ctx2, forecast3yr);

    const ctx3 = document.getElementById('assetTrend').getContext('2d');
    createAssetTrend(ctx3, forecast3yr);

    const ctx4 = document.getElementById('dcAssetTrend').getContext('2d');
    createDcAssetTrend(ctx4, forecast3yr);

    const ctx5 = document.getElementById('expenseBreakdown3yr').getContext('2d');
    createExpenseBreakdown3yr(ctx5, forecast3yr);
}

// ===================================
// Section 4: Allocation
// ===================================
function initAllocation() {
    const ctx = document.getElementById('allocationDonut').getContext('2d');
    createAllocationDonut(ctx, allocation.items);

    const container = document.getElementById('allocationCards');
    allocation.items.forEach(item => {
        const card = document.createElement('div');
        card.className = 'alloc-card';
        card.innerHTML = `
      <div class="alloc-icon">${item.icon}</div>
      <div class="alloc-info">
        <div class="alloc-label">${item.label}</div>
        <div class="alloc-amounts">
          <span class="alloc-annual">${formatCurrency(item.annual)}/年</span>
          <span class="alloc-monthly">(月 ${formatCurrency(item.monthly)})</span>
        </div>
        <div class="alloc-note">${item.note}</div>
      </div>
      <div class="alloc-color" style="background:${item.color}"></div>
    `;
        container.appendChild(card);
    });

    const notesList = document.getElementById('notesList');
    allocation.notes.forEach(note => {
        const li = document.createElement('li');
        li.textContent = note;
        notesList.appendChild(li);
    });
}

// ===================================
// Section 5: Action Plan
// ===================================
function initActionPlan() {
    renderActionList('shortTermActions', actionPlan.shortTerm.items);
    renderActionList('midTermActions', actionPlan.midTerm.items);
}

function renderActionList(containerId, items) {
    const container = document.getElementById(containerId);
    items.forEach((item, index) => {
        const el = document.createElement('div');
        el.className = `action-item ${item.done ? 'done' : ''}`;
        el.style.animationDelay = `${index * 0.08}s`;
        el.innerHTML = `
      <div class="action-check">
        <input type="checkbox" id="action-${containerId}-${index}" ${item.done ? 'checked' : ''} />
        <label for="action-${containerId}-${index}"></label>
      </div>
      <div class="action-content">
        <div class="action-task">${item.task}</div>
        <div class="action-meta">
          <span class="action-deadline">📅 ${item.deadline}</span>
          ${item.note ? `<span class="action-note">💡 ${item.note}</span>` : ''}
        </div>
      </div>
    `;

        const checkbox = el.querySelector('input[type="checkbox"]');
        checkbox.addEventListener('change', () => {
            el.classList.toggle('done', checkbox.checked);
        });

        container.appendChild(el);
    });
}

// ===================================
// Initialize
// ===================================
document.addEventListener('DOMContentLoaded', () => {
    initNavigation();
    initOverview();
    initDualBurden();
    initForecast();
    initAllocation();
    initActionPlan();

    // Initialize input form
    initInput(() => {
        // Callback when records change — refresh comparison
        refreshComparison();
    });

    // Attach live total updates after form is built
    setTimeout(() => attachLiveUpdates(), 100);

    // Initialize payslip analyzer
    initPayslip();

    // Intersection observer for scroll animations
    const observer = new IntersectionObserver(
        (entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('visible');
                }
            });
        },
        { threshold: 0.1 }
    );

    document.querySelectorAll('.card, .chart-card, .action-item').forEach(el => {
        observer.observe(el);
    });
});
