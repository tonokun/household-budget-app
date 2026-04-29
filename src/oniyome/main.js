// 鬼嫁発見アプリ メインロジック
import { QUESTIONS, CATEGORIES } from './questions.js';
import { analyzeAnswers } from './analyzer.js';

const state = {
    currentIndex: 0,
    answers: {}, // { q1: optionIndex, ... }
};

// ===== DOM helpers =====
const $ = (sel) => document.querySelector(sel);
const $$ = (sel) => document.querySelectorAll(sel);

// ===== Screen control =====
function showScreen(name) {
    $$('.screen').forEach(s => s.classList.remove('active'));
    $(`#screen${name}`).classList.add('active');
    window.scrollTo({ top: 0, behavior: 'instant' });
}

// ===== Intro =====
function initIntro() {
    $('#btnStart').addEventListener('click', startQuiz);
}

function startQuiz() {
    state.currentIndex = 0;
    state.answers = {};
    renderQuestion();
    showScreen('Question');
}

// ===== Question rendering =====
function renderQuestion() {
    const q = QUESTIONS[state.currentIndex];
    if (!q) return;

    const total = QUESTIONS.length;
    const current = state.currentIndex + 1;

    // Progress
    $('#qCurrent').textContent = current;
    $('#qTotal').textContent = total;
    $('#progressFill').style.width = `${(current / total) * 100}%`;

    // Back button
    const backBtn = $('#btnBack');
    backBtn.disabled = state.currentIndex === 0;

    // Category badge
    const cat = CATEGORIES[q.category];
    const badge = $('#qCategoryBadge');
    badge.textContent = `${cat.icon} ${cat.label}`;
    badge.style.color = cat.color;
    badge.style.borderColor = `${cat.color}55`;

    // Question text
    $('#qText').textContent = q.text;

    // Options
    const optsEl = $('#qOptions');
    optsEl.innerHTML = '';
    q.options.forEach((opt, idx) => {
        const btn = document.createElement('button');
        btn.className = 'q-option';
        if (state.answers[q.id] === idx) btn.classList.add('selected');
        const letter = String.fromCharCode(65 + idx); // A, B, C, D
        btn.innerHTML = `<span class="q-option-letter">${letter}</span>${opt.text}`;
        btn.addEventListener('click', () => selectOption(q.id, idx));
        optsEl.appendChild(btn);
    });

    // Re-trigger animation
    const body = $('.q-body');
    body.style.animation = 'none';
    body.offsetHeight;
    body.style.animation = '';
}

function selectOption(qid, idx) {
    state.answers[qid] = idx;
    // Visual feedback
    $$('.q-option').forEach((el, i) => {
        el.classList.toggle('selected', i === idx);
    });
    // Auto-advance
    setTimeout(() => {
        if (state.currentIndex < QUESTIONS.length - 1) {
            state.currentIndex++;
            renderQuestion();
        } else {
            finishQuiz();
        }
    }, 280);
}

function goBack() {
    if (state.currentIndex > 0) {
        state.currentIndex--;
        renderQuestion();
    }
}

// ===== Result =====
function finishQuiz() {
    const result = analyzeAnswers(state.answers);
    renderResult(result);
    showScreen('Result');
}

function renderResult(result) {
    const { overall, type, categoryPercent, detailedAnalysis, advice, survivalGuide } = result;

    // Hero
    $('#resultEmoji').textContent = type.emoji;
    $('#resultTypeTitle').textContent = type.title;
    $('#resultTypeName').textContent = type.name;
    $('#resultCatchphrase').textContent = type.catchphrase;

    // Theme color from type
    const hero = $('#resultHero');
    hero.style.background = `linear-gradient(180deg, ${type.color}33 0%, rgba(45, 8, 18, 0.6) 100%)`;
    hero.style.borderColor = `${type.color}55`;

    // Animate percentage
    animatePercent(overall);

    // Category bars
    renderCatBars(categoryPercent);

    // Radar chart
    drawRadar(categoryPercent);

    // Detailed analysis
    const detailEl = $('#detailCard');
    detailEl.innerHTML = detailedAnalysis.map(s => `<p>${s}</p>`).join('');

    // Advice
    const adviceEl = $('#adviceList');
    adviceEl.innerHTML = advice.map(a => `<li>${a}</li>`).join('');

    // Survival
    $('#survivalCard').textContent = survivalGuide;

    // Share buttons
    setupShare(overall, type);
}

function animatePercent(target) {
    const el = $('#resultPercent');
    const span = '<span>%</span>';
    let current = 0;
    const duration = 1400;
    const start = performance.now();

    function tick(now) {
        const t = Math.min((now - start) / duration, 1);
        const eased = 1 - Math.pow(1 - t, 3);
        current = Math.round(target * eased);
        el.innerHTML = `${current}${span}`;
        if (t < 1) requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
}

function renderCatBars(catPercent) {
    const container = $('#catBars');
    container.innerHTML = '';
    Object.entries(catPercent)
        .sort((a, b) => b[1] - a[1])
        .forEach(([catId, pct]) => {
            const cat = CATEGORIES[catId];
            const bar = document.createElement('div');
            bar.className = 'cat-bar';
            bar.innerHTML = `
                <div class="cat-bar-header">
                    <span class="cat-bar-label">${cat.icon} ${cat.label}</span>
                    <span class="cat-bar-value">${pct}%</span>
                </div>
                <div class="cat-bar-track">
                    <div class="cat-bar-fill" style="width:0%; background: linear-gradient(90deg, ${cat.color}, ${cat.color}cc);"></div>
                </div>
            `;
            container.appendChild(bar);
            // Trigger width animation after insert
            requestAnimationFrame(() => {
                bar.querySelector('.cat-bar-fill').style.width = `${pct}%`;
            });
        });
}

// ===== Radar Chart (custom canvas drawing) =====
function drawRadar(catPercent) {
    const canvas = $('#radarChart');
    const dpr = window.devicePixelRatio || 1;
    const cssSize = Math.min(canvas.parentElement.clientWidth, 400);
    canvas.style.width = cssSize + 'px';
    canvas.style.height = cssSize + 'px';
    canvas.width = cssSize * dpr;
    canvas.height = cssSize * dpr;

    const ctx = canvas.getContext('2d');
    ctx.scale(dpr, dpr);

    const cx = cssSize / 2;
    const cy = cssSize / 2;
    const radius = cssSize * 0.36;

    const cats = Object.keys(CATEGORIES);
    const n = cats.length;
    const angleStep = (Math.PI * 2) / n;
    const startAngle = -Math.PI / 2;

    // Background grid
    const levels = 4;
    ctx.strokeStyle = 'rgba(212, 38, 58, 0.2)';
    ctx.lineWidth = 1;
    for (let l = 1; l <= levels; l++) {
        const r = (radius * l) / levels;
        ctx.beginPath();
        for (let i = 0; i < n; i++) {
            const a = startAngle + i * angleStep;
            const x = cx + r * Math.cos(a);
            const y = cy + r * Math.sin(a);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        }
        ctx.closePath();
        ctx.stroke();
    }

    // Axes
    ctx.strokeStyle = 'rgba(212, 38, 58, 0.25)';
    ctx.lineWidth = 1;
    cats.forEach((_, i) => {
        const a = startAngle + i * angleStep;
        ctx.beginPath();
        ctx.moveTo(cx, cy);
        ctx.lineTo(cx + radius * Math.cos(a), cy + radius * Math.sin(a));
        ctx.stroke();
    });

    // Data polygon (animated)
    const startTime = performance.now();
    const duration = 1000;

    function frame(now) {
        const t = Math.min((now - startTime) / duration, 1);
        const eased = 1 - Math.pow(1 - t, 3);

        // Clear and redraw grid
        ctx.clearRect(0, 0, cssSize, cssSize);

        // Re-draw grid
        ctx.strokeStyle = 'rgba(212, 38, 58, 0.2)';
        ctx.lineWidth = 1;
        for (let l = 1; l <= levels; l++) {
            const r = (radius * l) / levels;
            ctx.beginPath();
            for (let i = 0; i < n; i++) {
                const a = startAngle + i * angleStep;
                const x = cx + r * Math.cos(a);
                const y = cy + r * Math.sin(a);
                if (i === 0) ctx.moveTo(x, y);
                else ctx.lineTo(x, y);
            }
            ctx.closePath();
            ctx.stroke();
        }
        // Re-draw axes
        ctx.strokeStyle = 'rgba(212, 38, 58, 0.25)';
        cats.forEach((_, i) => {
            const a = startAngle + i * angleStep;
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(cx + radius * Math.cos(a), cy + radius * Math.sin(a));
            ctx.stroke();
        });

        // Data polygon
        ctx.beginPath();
        cats.forEach((catId, i) => {
            const value = (catPercent[catId] || 0) / 100 * eased;
            const a = startAngle + i * angleStep;
            const r = radius * value;
            const x = cx + r * Math.cos(a);
            const y = cy + r * Math.sin(a);
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
        });
        ctx.closePath();

        const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, radius);
        grad.addColorStop(0, 'rgba(255, 215, 0, 0.35)');
        grad.addColorStop(1, 'rgba(212, 38, 58, 0.55)');
        ctx.fillStyle = grad;
        ctx.fill();
        ctx.strokeStyle = '#ffd700';
        ctx.lineWidth = 2;
        ctx.stroke();

        // Data points
        cats.forEach((catId, i) => {
            const value = (catPercent[catId] || 0) / 100 * eased;
            const a = startAngle + i * angleStep;
            const r = radius * value;
            const x = cx + r * Math.cos(a);
            const y = cy + r * Math.sin(a);
            ctx.fillStyle = '#ffd700';
            ctx.beginPath();
            ctx.arc(x, y, 3.5, 0, Math.PI * 2);
            ctx.fill();
        });

        // Labels
        ctx.font = '600 12px "Zen Maru Gothic", "Noto Sans JP", sans-serif';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        cats.forEach((catId, i) => {
            const cat = CATEGORIES[catId];
            const a = startAngle + i * angleStep;
            const lr = radius + 22;
            const x = cx + lr * Math.cos(a);
            const y = cy + lr * Math.sin(a);
            ctx.fillStyle = cat.color;
            ctx.fillText(`${cat.icon} ${cat.label}`, x, y);
        });

        if (t < 1) requestAnimationFrame(frame);
    }

    requestAnimationFrame(frame);
}

// ===== Share =====
function setupShare(overall, type) {
    const baseText = `私の鬼嫁度は ${overall}%！\n診断結果：${type.emoji} ${type.name}\n「${type.catchphrase}」\n\nあなたも診断してみる？👹`;
    const url = window.location.href.split('?')[0].split('#')[0];
    const hashtags = '鬼嫁発見,鬼嫁度診断';

    $('#shareX').onclick = () => {
        const tweetUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(baseText)}&url=${encodeURIComponent(url)}&hashtags=${encodeURIComponent(hashtags)}`;
        window.open(tweetUrl, '_blank', 'noopener');
    };

    $('#shareLine').onclick = () => {
        const lineUrl = `https://social-plugins.line.me/lineit/share?url=${encodeURIComponent(url)}&text=${encodeURIComponent(baseText)}`;
        window.open(lineUrl, '_blank', 'noopener');
    };

    const copyBtn = $('#shareCopy');
    copyBtn.onclick = async () => {
        try {
            await navigator.clipboard.writeText(`${baseText}\n${url}`);
            copyBtn.classList.add('copied');
            showToast('コピーしました！');
            setTimeout(() => copyBtn.classList.remove('copied'), 2000);
        } catch (e) {
            showToast('コピーに失敗しました');
        }
    };
}

function showToast(msg) {
    let toast = $('.toast');
    if (!toast) {
        toast = document.createElement('div');
        toast.className = 'toast';
        document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 2000);
}

// ===== Retry =====
function initRetry() {
    $('#btnRetry').addEventListener('click', () => {
        startQuiz();
    });
}

// ===== Init =====
function init() {
    initIntro();
    initRetry();
    $('#btnBack').addEventListener('click', goBack);
}

if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
