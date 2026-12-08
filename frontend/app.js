const NEST_API = 'http://localhost:3000/cuentas';
const PYTHON_API = 'http://localhost:8000/analytics';

const formatCOP = (value) =>
    new Intl.NumberFormat('es-CO', {
        style: 'currency' ,
        currency: 'COP',
        maximumFractionDigits: 0,
    }).format(Number(value));

async function loadDashboard() {
    try {
        const [accountsRes, historyRes, summaryRes, alertsRes] = await Promise.all([
            fetch(NEST_API),
            fetch(`${NEST_API}/historial`),
            fetch(`${PYTHON_API}/summary`),
            fetch(`${PYTHON_API}/alerts`),
        ]);

        const accounts = await accountsRes.json();
        const history = await historyRes.json();
        const summary = await summaryRes.json();
        const alerts = await alertsRes.json();

        renderSumary(summary, alerts);
        renderAccounts(accounts);
        renderHistory(history)
    } catch (err) {
        console.error('Error loading dashboard:', err);
    }
}

function renderSumary(summary, alerts) {
    document.getElementById('total-balance').textContent = formatCOP(summary.total_balance_cop || 0);
    document.getElementById('alerts-count').textContent = `${alerts.alerts_found || 0} alerts`;
}

function renderAccounts(accounts) {
    const container = document.getElementById('accounts-container');
    const sourceSelect = document.getElementById('source-account');
    const targetSelect = document.getElementById('target-account');

    container.innerHTML = '';
    sourceSelect.innerHTML = '';
    targetSelect.innerHTML = '';

    accounts.forEach((acc) => {
        container.innerHTML += `
            <div class="account-card">
                <span class="account-type">${acc.tipoCuenta}</span>
                <div class="account-number">No. ${acc.numeroCuenta}</div>
                <div class="account-balance">${formatCOP(acc.saldo)}</div>
                <div class="overdraft">Overdraft limit: ${formatCOP(acc.limiteSobregiro)}</div>
            </div>
        `;
        
        const option = `<option value="${acc.numeroCuenta}">${acc.tipoCuenta} - ${acc.numeroCuenta}</option>`;
        sourceSelect.innerHTML += option;
        targetSelect.innerHTML += option;
    });

    if (accounts.length > 1) targetSelect.selectIndex = 1;
}

function renderHistory(history) {
    const tbody = document.getElementById('history-body');
    tbody.innerHTML = history
        .map(
            (tx) => `
            <tr>
                <td><strong>${tx.tipo}</strong></td>
                <td>${formatCOP(tx.monto)}</td>
                <td>${tx.saldoPosterior ? formatCOP(tx.saldoPosterior) : '-'}</td>
                <td>${tx.descripcion || '-'}</td>
                <td>${new Date(tx.fecha).toLocaleString('es-CO')}</td>
            </tr>
        `
    )
    .join('');
}

document.getElementById('op-type').addEventListener('change', (e) => {
    const targetGroup = document.getElementById('target-group');
    targetGroup.style.display = e.target.value === 'TRANSFERENCIA' ? 'block' : 'none';
});

document.getElementById('transaction-form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const feedback = document.getElementById('feedback-msg');
    const type = document.getElementById('op-type').value;
    const source = document.getElementById('source-account').value;
    const target = document.getElementById('target-account').value;
    const amount = Number(document.getElementById('amount').value);
    const descripcion = document.getElementById('description').value;

    let endpoint = `${NEST_API}/transferir`;
    let payload = { cuentaOrigen: source, cuentaDestino: target, monto: amount, descripcion: description };

    if (type === 'DEPOSITO') {
        endpoint = `${NEST_API}/depositar`;
        payload = { numeroCuenta: source, monto: amount, descripcion: description }
        endpoint = `${NEST_API}/retirar`;
        payload = { numeroCuenta: source, monto: amount, descripcion: description };
    }

    try {
        const res = await fetch(endpoint, {
            method: 'POST',
            headers: { 'Content-Type': 'applicarion/json' },
            body: JSON.stringify(payload),
        });
        const data = await res.json();

        if (!res.ok) throw new Error(data.message || 'operation failed');

        feedback.style.color = '#10b981';
        feedback.textContent = data.message || 'Operation completed!';
        e.target.reset();
        loadDashboard();
        } catch (err) {
            feedback.style.color = '#f87171';
            feedback.textContent = err.message;
        } 
});

loadDashboard();