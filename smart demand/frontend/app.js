/* =============================================
   SmartDemand Analytics — Main Application JS
   ============================================= */

let CONFIG = {
    apiUrl: 'http://localhost:8000/api',
    safetyBuffer: 0.15,
    forecastDays: 7,
    historyDays: 14
};

let CHART_DEMAND = null;
let CHART_FORECAST = null;
const PRODUCTS = ['Wireless_Earbuds', 'Smart_Watch', 'Gaming_Mouse'];

// ─── Initialization ───────────────────────────────────────────────────────────
document.addEventListener('DOMContentLoaded', async () => {
    const today = new Date().toISOString().split('T')[0];
    document.getElementById('target-date').value = today;

    // Load settings from localStorage if user saved them before
    const saved = localStorage.getItem('smartdemand_config');
    if (saved) {
        CONFIG = { ...CONFIG, ...JSON.parse(saved) };
        document.getElementById('setting-api').value = CONFIG.apiUrl;
        document.getElementById('setting-buffer').value = Math.round(CONFIG.safetyBuffer * 100);
        document.getElementById('setting-horizon').value = CONFIG.forecastDays;
        document.getElementById('setting-history').value = CONFIG.historyDays;
    }

    // Sidebar navigation
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const page = link.dataset.page;
            navigateTo(page);
        });
    });

    // Button bindings
    document.getElementById('predict-btn').addEventListener('click', runDashboardAnalysis);
    document.getElementById('run-forecast-btn').addEventListener('click', runForecastAnalysis);
    document.getElementById('run-inventory-btn').addEventListener('click', runInventorySnapshot);
    document.getElementById('save-settings-btn').addEventListener('click', saveSettings);

    // Check API health & populate products
    await checkServerStatus();
    await loadProducts();
    initDemandChart([], [], []);
});

// ─── Navigation ──────────────────────────────────────────────────────────────
function navigateTo(pageId) {
    document.querySelectorAll('.page').forEach(p => p.classList.remove('active'));
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
    document.getElementById(`page-${pageId}`).classList.add('active');
    document.querySelector(`[data-page="${pageId}"]`).classList.add('active');
}

// ─── API Health Check ─────────────────────────────────────────────────────────
async function checkServerStatus() {
    const dot = document.querySelector('.status-dot');
    const txt = document.querySelector('.status-text');
    try {
        const res = await fetch(CONFIG.apiUrl.replace('/api', '/'));
        if (res.ok) {
            dot.className = 'status-dot online';
            txt.textContent = 'API Connected';
        } else { throw new Error(); }
    } catch {
        dot.className = 'status-dot offline';
        txt.textContent = 'API Offline';
    }
}

// ─── Load Products ────────────────────────────────────────────────────────────
async function loadProducts() {
    try {
        const res = await fetch(`${CONFIG.apiUrl}/products`);
        const data = await res.json();
        const select = document.getElementById('product-select');
        select.innerHTML = '';
        data.products.forEach(p => {
            const opt = document.createElement('option');
            opt.value = p;
            opt.textContent = p.replace(/_/g, ' ');
            select.appendChild(opt);
        });
    } catch {
        document.getElementById('product-select').innerHTML = '<option value="" disabled selected>Backend Offline</option>';
    }
}

// ─── Dashboard Analysis ───────────────────────────────────────────────────────
async function runDashboardAnalysis() {
    const product = document.getElementById('product-select').value;
    const date = document.getElementById('target-date').value;
    if (!product) { alert('Please select a product. Ensure the backend is running.'); return; }

    const btn = document.getElementById('predict-btn');
    btn.textContent = 'Analyzing...'; btn.disabled = true;

    try {
        const [histRes, predRes] = await Promise.all([
            fetch(`${CONFIG.apiUrl}/historical/${product}?days=${CONFIG.historyDays}`),
            fetch(`${CONFIG.apiUrl}/predict`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ product_id: product, target_date: date })
            })
        ]);
        const histData = await histRes.json();
        const predData = await predRes.json();

        updateDashboardUI(predData.data);
        updateDemandChart(histData.history, predData);
    } catch (err) {
        alert('Cannot reach AI engine. Is the FastAPI backend running on port 8000?');
    } finally {
        btn.textContent = 'Run Analysis'; btn.disabled = false;
    }
}

function updateDashboardUI(data) {
    animateValue('val-predicted', 0, data.predicted_demand, 700);
    animateValue('val-recommended', 0, data.recommended_stock, 700);

    const riskEl = document.getElementById('val-risk');
    riskEl.textContent = data.overstock_risk;
    riskEl.setAttribute('data-risk', data.overstock_risk);

    document.getElementById('acc-badge').textContent = `${data.accuracy_score}% AI Confidence`;

    const explainEl = document.getElementById('val-explanation');
    explainEl.style.opacity = '0';
    setTimeout(() => {
        explainEl.textContent = `Insight: ${data.explanation}`;
        explainEl.style.transition = 'opacity 0.4s';
        explainEl.style.opacity = '1';
    }, 200);
}

function initDemandChart(labels, demands, stocks) {
    const ctx = document.getElementById('demandChart').getContext('2d');
    Chart.defaults.color = '#8b949e';
    Chart.defaults.font.family = "'Inter', sans-serif";
    CHART_DEMAND = new Chart(ctx, {
        type: 'line',
        data: {
            labels,
            datasets: [
                {
                    label: 'Actual Demand',
                    data: demands,
                    borderColor: '#58a6ff',
                    backgroundColor: 'rgba(88,166,255,0.08)',
                    borderWidth: 2.5,
                    tension: 0.4, fill: true,
                    pointBackgroundColor: '#0B0F19', pointBorderColor: '#58a6ff'
                },
                {
                    label: 'Stock Level',
                    data: stocks,
                    borderColor: '#4ade80',
                    borderWidth: 2, borderDash: [5, 5],
                    tension: 0.4, pointRadius: 0
                }
            ]
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: {
                legend: { position: 'top', align: 'end' },
                tooltip: { backgroundColor: 'rgba(22,27,34,0.9)', titleColor: '#fff', bodyColor: '#8b949e', borderColor: 'rgba(255,255,255,0.1)', borderWidth: 1 }
            },
            scales: {
                y: { grid: { color: 'rgba(255,255,255,0.04)' }, beginAtZero: true },
                x: { grid: { display: false } }
            }
        }
    });
}

function updateDemandChart(history, pred) {
    const labels = history.map(h => h.date).slice(-CONFIG.historyDays);
    labels.push(pred.date + ' (AI)');
    const demands = history.map(h => h.demand).slice(-CONFIG.historyDays);
    demands.push(pred.data.predicted_demand);
    const stocks = history.map(h => h.stock_level).slice(-CONFIG.historyDays);
    stocks.push(pred.data.recommended_stock);
    CHART_DEMAND.data.labels = labels;
    CHART_DEMAND.data.datasets[0].data = demands;
    CHART_DEMAND.data.datasets[1].data = stocks;
    CHART_DEMAND.update();
}

// ─── Forecasting Page ─────────────────────────────────────────────────────────
async function runForecastAnalysis() {
    const btn = document.getElementById('run-forecast-btn');
    btn.textContent = 'Generating...'; btn.disabled = true;

    try {
        // Build next N days
        const today = new Date();
        const days = [];
        for (let i = 1; i <= CONFIG.forecastDays; i++) {
            const d = new Date(today);
            d.setDate(today.getDate() + i);
            days.push(d.toISOString().split('T')[0]);
        }

        // Fetch prediction for each product and each day in parallel
        const allPreds = {};
        for (const product of PRODUCTS) {
            allPreds[product] = await Promise.all(
                days.map(date =>
                    fetch(`${CONFIG.apiUrl}/predict`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ product_id: product, target_date: date })
                    }).then(r => r.json())
                )
            );
        }

        // Render Table
        const tbody = document.querySelector('#forecast-table tbody');
        tbody.innerHTML = '';
        days.forEach((day, i) => {
            const tr = document.createElement('tr');
            const dayObj = new Date(day + 'T00:00:00');
            const isWeekend = dayObj.getDay() === 0 || dayObj.getDay() === 6;
            tr.innerHTML = `
                <td style="font-weight:500;">${day} ${isWeekend ? '<span style="color:var(--accent);font-size:11px;">WKD</span>' : ''}</td>
                <td>${allPreds['Wireless_Earbuds'][i].data.predicted_demand} units</td>
                <td>${allPreds['Smart_Watch'][i].data.predicted_demand} units</td>
                <td>${allPreds['Gaming_Mouse'][i].data.predicted_demand} units</td>
            `;
            tbody.appendChild(tr);
        });

        // Render Forecast Chart
        renderForecastChart(days, allPreds);
    } catch (err) {
        console.error(err);
        alert('Could not fetch forecast. Is the backend running?');
    } finally {
        btn.textContent = 'Generate Forecast'; btn.disabled = false;
    }
}

function renderForecastChart(days, allPreds) {
    if (CHART_FORECAST) CHART_FORECAST.destroy();
    const ctx = document.getElementById('forecastChart').getContext('2d');
    const colors = ['#58a6ff', '#4ade80', '#f0c040'];
    CHART_FORECAST = new Chart(ctx, {
        type: 'line',
        data: {
            labels: days,
            datasets: PRODUCTS.map((p, idx) => ({
                label: p.replace(/_/g, ' '),
                data: allPreds[p].map(r => r.data.predicted_demand),
                borderColor: colors[idx],
                backgroundColor: colors[idx].replace(')', ', 0.08)').replace('rgb', 'rgba'),
                borderWidth: 2, tension: 0.4,
                fill: idx === 0,
                pointBorderColor: colors[idx], pointBackgroundColor: '#0B0F19'
            }))
        },
        options: {
            responsive: true, maintainAspectRatio: false,
            plugins: { legend: { position: 'top', align: 'end' }, tooltip: { backgroundColor: 'rgba(22,27,34,0.9)', borderColor: 'rgba(255,255,255,0.1)', borderWidth: 1 } },
            scales: { y: { grid: { color: 'rgba(255,255,255,0.04)' }, beginAtZero: true }, x: { grid: { display: false } } }
        }
    });
}

// ─── Inventory Control Page ───────────────────────────────────────────────────
async function runInventorySnapshot() {
    const btn = document.getElementById('run-inventory-btn');
    btn.textContent = 'Refreshing...'; btn.disabled = true;

    try {
        const today = new Date().toISOString().split('T')[0];
        const results = await Promise.all(
            PRODUCTS.map(p =>
                Promise.all([
                    fetch(`${CONFIG.apiUrl}/historical/${p}?days=3`).then(r => r.json()),
                    fetch(`${CONFIG.apiUrl}/predict`, {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ product_id: p, target_date: today })
                    }).then(r => r.json())
                ]).then(([hist, pred]) => ({ product: p, hist, pred }))
            )
        );

        let actionCount = 0, optimalCount = 0, overstockCount = 0;
        const container = document.getElementById('inventory-cards');
        container.innerHTML = '';

        results.forEach(({ product, hist, pred }) => {
            const latest = hist.history[hist.history.length - 1];
            const currentStock = latest ? latest.stock_level : 0;
            const recommended = pred.data.recommended_stock;
            const ratio = currentStock / recommended;
            let status = 'ok', statusText = 'Optimal', fillColor = '#4ade80';
            let badgeClass = 'ok';

            if (ratio < 0.8) { status = 'low'; statusText = 'Reorder Needed'; fillColor = '#f0c040'; badgeClass = 'low'; actionCount++; }
            else if (ratio > 1.3) { status = 'high'; statusText = 'Overstock Alert'; fillColor = '#ff7b72'; badgeClass = 'high'; overstockCount++; }
            else { optimalCount++; }

            const fillPct = Math.min(100, Math.round(ratio * 100));

            const card = document.createElement('div');
            card.className = 'inv-product-card';
            card.innerHTML = `
                <span class="inv-product-name">${product.replace(/_/g, ' ')}</span>
                <div class="inv-stats">
                    <div class="inv-stat">
                        <span class="s-label">Current Stock</span>
                        <span class="s-val">${currentStock}</span>
                    </div>
                    <div class="inv-stat">
                        <span class="s-label">Recommended</span>
                        <span class="s-val">${recommended}</span>
                    </div>
                </div>
                <div class="inv-progress-bar">
                    <div class="inv-progress-fill" style="width:${fillPct}%; background:${fillColor};"></div>
                </div>
                <span class="inv-badge ${badgeClass}">${statusText}</span>
            `;
            container.appendChild(card);
        });

        document.getElementById('inv-action').textContent = actionCount;
        document.getElementById('inv-optimal').textContent = optimalCount;
        document.getElementById('inv-overstock').textContent = overstockCount;

    } catch (err) {
        console.error(err);
        alert('Could not load inventory data. Is the backend running?');
    } finally {
        btn.textContent = 'Refresh Snapshot'; btn.disabled = false;
    }
}

// ─── Settings Page ────────────────────────────────────────────────────────────
function saveSettings() {
    CONFIG.apiUrl = document.getElementById('setting-api').value.trim();
    CONFIG.safetyBuffer = parseInt(document.getElementById('setting-buffer').value) / 100;
    CONFIG.forecastDays = parseInt(document.getElementById('setting-horizon').value);
    CONFIG.historyDays = parseInt(document.getElementById('setting-history').value);
    localStorage.setItem('smartdemand_config', JSON.stringify(CONFIG));
    checkServerStatus();
    const status = document.getElementById('settings-status');
    status.textContent = '✓ Settings saved successfully.';
    setTimeout(() => { status.textContent = ''; }, 3000);
}

// ─── Utilities ────────────────────────────────────────────────────────────────
function animateValue(id, start, end, duration) {
    if (start === end) { document.getElementById(id).textContent = end; return; }
    const range = Math.abs(end - start);
    const increment = end > start ? 1 : -1;
    const stepTime = Math.max(1, Math.floor(duration / range));
    const obj = document.getElementById(id);
    let current = start;
    const timer = setInterval(() => {
        current += increment;
        obj.textContent = current;
        if (current === end) clearInterval(timer);
    }, stepTime);
}
