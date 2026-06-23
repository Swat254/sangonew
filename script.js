const SB_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6Inp4Zm9yaG9rcHNpcWtjZWVzYWxrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3Nzk4MTYxMjksImV4cCI6MjA5NTM5MjEyOX0.-circeJO1eayDkn3jHDC53oBxoRgDLmr5Uk2XBPYglA';
const STKPUSH_URL = 'https://zxforhokpsiqkceesalk.supabase.co/functions/v1/stkpush';
const REST_URL = 'https://zxforhokpsiqkceesalk.supabase.co/rest/v1';
const H = { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY, 'Content-Type': 'application/json', Prefer: 'return=representation' };

let selName = '', selPrice = 0, currentRef = '', pollTimer = null, isPolling = false, mdogoAccount = null, pollTries = 0;
const MAX_POLLS = 20, POLL_INTERVAL = 3000;

// ==================== NAVIGATION ====================
function goTo(p) {
    sessionStorage.setItem('chingende_page', p);
    document.querySelectorAll('.section').forEach(s => s.classList.remove('active'));
    document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('on'));
    const sec = document.getElementById('page-' + p);
    if (sec) sec.classList.add('active');
    document.querySelectorAll('.nav-link[data-page="' + p + '"]').forEach(l => l.classList.add('on'));
    window.scrollTo({ top: 0, behavior: 'smooth' });
    if (p === 'mdogo') {
        document.getElementById('mdogoLogin').classList.remove('hidden');
        document.getElementById('mdogoRegister').classList.add('hidden');
        document.getElementById('mdogoChoose').classList.add('hidden');
        document.getElementById('mdogoDashboard').classList.add('hidden');
    }
}

const savedPage = sessionStorage.getItem('chingende_page');
if (savedPage && savedPage !== 'home') { setTimeout(() => goTo(savedPage), 200); }

document.querySelectorAll('.nav-link').forEach(l => l.addEventListener('click', function(e) { e.preventDefault(); goTo(this.getAttribute('data-page')); }));
document.getElementById('navGetTickets').addEventListener('click', function(e) { e.preventDefault(); goTo('book'); });
document.getElementById('homeGetTickets').addEventListener('click', () => goTo('book'));
document.getElementById('homeMdogo').addEventListener('click', () => goTo('mdogo'));
document.getElementById('homeDonate').addEventListener('click', () => goTo('donate'));

// ==================== TICKET SELECTION ====================
document.querySelectorAll('.pcard').forEach(card => card.addEventListener('click', function() {
    document.querySelectorAll('.pcard').forEach(c => c.classList.remove('selected'));
    this.classList.add('selected');
    selName = this.getAttribute('data-ticket');
    selPrice = parseInt(this.getAttribute('data-price'));
    document.getElementById('bTicket').value = selName + '|' + selPrice;
    document.getElementById('bTicket2').value = selName + '|' + selPrice;
    updateS(); updateS2();
    document.getElementById('bookingFormSection').style.display = 'block';
    document.getElementById('bookingFormSection').scrollIntoView({ behavior: 'smooth' });
}));

function updateS() { document.getElementById('sumTotal').textContent = 'KSH ' + ((parseInt(document.getElementById('bQty').value) || 1) * selPrice).toLocaleString(); }
function updateS2() { document.getElementById('sumTotal2').textContent = 'KSH ' + ((parseInt(document.getElementById('bQty2').value) || 1) * selPrice).toLocaleString(); }
document.getElementById('bTicket').addEventListener('change', function() { if (this.value) { const [n, p] = this.value.split('|'); selName = n; selPrice = parseInt(p); } updateS(); });
document.getElementById('bTicket2').addEventListener('change', function() { if (this.value) { const [n, p] = this.value.split('|'); selName = n; selPrice = parseInt(p); } updateS2(); });
document.getElementById('bQty').addEventListener('input', updateS);
document.getElementById('bQty2').addEventListener('input', updateS2);

// ==================== COUNTDOWN ====================
setInterval(() => {
    const d = new Date('October 10, 2026 18:00:00').getTime() - Date.now();
    if (d < 0) return;
    document.getElementById('cd-d').textContent = String(Math.floor(d / 86400000)).padStart(2, '0');
    document.getElementById('cd-h').textContent = String(Math.floor((d % 86400000) / 3600000)).padStart(2, '0');
    document.getElementById('cd-m').textContent = String(Math.floor((d % 3600000) / 60000)).padStart(2, '0');
    document.getElementById('cd-s').textContent = String(Math.floor((d % 60000) / 1000)).padStart(2, '0');
}, 1000);

// ==================== HELPERS ====================
function fmtPhone(p) { let x = p.replace(/[\s\-\(\)]/g, '').replace(/^0/, '254').replace(/^\+/, ''); return x.startsWith('254') ? x : '254' + x; }
function stopPolling() { isPolling = false; if (pollTimer) { clearInterval(pollTimer); pollTimer = null; } pollTries = 0; }

// ==================== TICKET DISPLAY ====================
function showTicketInline(ref, name, ticket, phone, email, qty, total) {
    const qrData = JSON.stringify({ ref, name, ticket, phone, event: "CHINGENDE", date: "2026-10-10" });
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(qrData)}&color=059669&bgcolor=ffffff&margin=10`;
    return `<div class="ticket-display" id="ticketPrint">
        <div class="ticket-header"><div style="font-size:30px">🫘</div><h2>CHING'ENDE</h2><p style="font-size:12px">Album Launch • Mansango | Oct 10, 2026 • 6PM</p></div>
        <div style="padding:10px"><div style="background:#f0fdf4;padding:8px;border-radius:8px;margin-bottom:10px"><span style="font-size:10px;color:#6b7280">REFERENCE</span><br><span style="font-family:Courier New,monospace;font-weight:700;color:#059669">${ref}</span></div>
        <div style="display:grid;grid-template-columns:1fr 1fr;gap:6px;font-size:12px;margin-bottom:10px"><div><span style="color:#6b7280">Name</span><br><strong>${name}</strong></div><div><span style="color:#6b7280">Phone</span><br><strong>${phone}</strong></div><div><span style="color:#6b7280">Ticket</span><br><strong>${ticket}</strong></div><div><span style="color:#6b7280">Qty</span><br><strong>${qty}</strong></div></div>
        <div class="qr-box"><img src="${qrUrl}" width="140" height="140" alt="QR" style="display:block" crossorigin="anonymous"></div>
        <p style="font-weight:700;color:#059669;font-size:1.1rem;margin-top:8px">Total: KSH ${total.toLocaleString()}</p>
        <button class="btn-download-ticket" onclick="downloadTicket('${ref}')">📥 Download Ticket</button></div></div>`;
}

window.downloadTicket = async function(ref) {
    const el = document.getElementById('ticketPrint'); if (!el) return;
    try { const c = await html2canvas(el, { scale: 2, backgroundColor: '#ffffff', logging: false }); const a = document.createElement('a'); a.download = 'CHINGENDE-Ticket-' + ref + '.png'; a.href = c.toDataURL('image/png'); document.body.appendChild(a); a.click(); document.body.removeChild(a); } catch (e) {}
};

// ==================== DATABASE CHECK ====================
async function checkDB(ref, btn, msg, isDonation, name, email, qty, total) {
    try {
        const res = await fetch(`${REST_URL}/bookings?booking_reference=eq.${ref}&select=*`, { headers: H });
        const bookings = await res.json();
        if (bookings && bookings.length > 0) {
            const b = bookings[0];
            if (b.payment_status === 'completed' || b.mpesa_status === 'completed' || b.status === 'paid') {
                stopPolling();
                if (isDonation) { msg.className = 'msg-box show love'; msg.innerHTML = '<div style="font-size:3rem;">💛</div><h3>Asante Goika Ebe Ebuse!</h3><p>Donation received! God bless you! 🫘</p>'; }
                else { const ticketHTML = showTicketInline(ref, name || b.full_name, selName || b.ticket_type, b.phone || phone, b.email || email, qty || b.quantity, total || b.total_amount); msg.className = 'msg-box show ok'; msg.innerHTML = '<div style="font-size:3rem;">✅</div><h3>Payment Successful!</h3><p>You should receive an email with your ticket shortly.</p>' + ticketHTML; }
                btn.style.display = 'none'; return true;
            }
            if (b.payment_status === 'failed' || b.payment_status === 'cancelled') { stopPolling(); msg.className = 'msg-box show warn'; msg.innerHTML = '<h3>Payment ' + (b.payment_status === 'cancelled' ? 'Cancelled' : 'Failed') + '</h3><p>Till: <strong>3626261</strong></p><button class="btn-retry" onclick="location.reload()">🔄 Try Again</button>'; btn.disabled = false; btn.innerHTML = '📱 Pay Now'; return true; }
        }
        return false;
    } catch (e) { return false; }
}

function startPoll(ref, btn, msg, isDonation, name, email, qty, total) {
    isPolling = true; pollTries = 0;
    checkDB(ref, btn, msg, isDonation, name, email, qty, total);
    pollTimer = setInterval(async () => { if (!isPolling) return; pollTries++; const done = await checkDB(ref, btn, msg, isDonation, name, email, qty, total); if (!done && pollTries >= MAX_POLLS) { stopPolling(); msg.className = 'msg-box show warn'; msg.innerHTML = '<h3>Still Waiting...</h3><p>If you paid, ticket will be sent to email.</p><p>Till: <strong>3626261</strong></p><button class="btn-retry" onclick="location.reload()">🔄 Try Again</button>'; btn.disabled = false; btn.innerHTML = '📱 Pay Now'; } }, POLL_INTERVAL);
}

// ==================== BOOKING SUBMIT ====================
async function handleBooking(btn, msg, name, phone, email, qty, total) {
    if (!selName) { alert('Select a ticket!'); return; }
    if (!name || !phone || !email) { alert('Fill all fields!'); return; }
    stopPolling(); btn.disabled = true; btn.innerHTML = '<span class="spinner"></span> Sending...'; msg.className = 'msg-box show info'; msg.innerHTML = '<span class="spinner"></span> Sending M-PESA prompt...';
    try {
        const res = await fetch(STKPUSH_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone: fmtPhone(phone), amount: total, name, email, ticketType: selName, quantity: qty, pricePerTicket: selPrice }) });
        const data = await res.json(); currentRef = data.reference || ('CHG-' + Date.now().toString(36).toUpperCase());
        if (data.success) { msg.innerHTML = '<h3>📱 Check Your Phone!</h3><p>Enter M-PESA PIN for <strong>KSH ' + total.toLocaleString() + '</strong></p><div class="ref">' + currentRef + '</div>'; btn.innerHTML = '⏳ Waiting...'; startPoll(currentRef, btn, msg, false, name, email, qty, total); }
        else { msg.className = 'msg-box show warn'; msg.innerHTML = '<h3>STK Push Failed</h3><p>' + (data.message || 'Try again') + '</p><p>Till: <strong>3626261</strong></p><button class="btn-retry" onclick="location.reload()">🔄 Try Again</button>'; btn.disabled = false; btn.innerHTML = '📱 Pay Now'; }
    } catch (e) { msg.className = 'msg-box show err'; msg.innerHTML = '<h3>Connection Error</h3><p>Till: <strong>3626261</strong></p><button class="btn-retry" onclick="location.reload()">🔄 Try Again</button>'; btn.disabled = false; btn.innerHTML = '📱 Pay Now'; }
}

document.getElementById('bookingForm').addEventListener('submit', function(e) { e.preventDefault(); handleBooking(document.getElementById('payBtn'), document.getElementById('msgBox'), document.getElementById('bName').value.trim(), document.getElementById('bPhone').value.trim(), document.getElementById('bEmail').value.trim(), parseInt(document.getElementById('bQty').value), selPrice * parseInt(document.getElementById('bQty').value)); });
document.getElementById('bookingForm2').addEventListener('submit', function(e) { e.preventDefault(); handleBooking(document.getElementById('payBtn2'), document.getElementById('msgBox2'), document.getElementById('bName2').value.trim(), document.getElementById('bPhone2').value.trim(), document.getElementById('bEmail2').value.trim(), parseInt(document.getElementById('bQty2').value), selPrice * parseInt(document.getElementById('bQty2').value)); });
document.getElementById('mdogoPayBtnForm').addEventListener('click', () => goTo('mdogo'));
document.getElementById('mdogoPayBtnForm2').addEventListener('click', () => goTo('mdogo'));

// ==================== DONATION ====================
document.getElementById('donateForm').addEventListener('submit', async function(e) {
    e.preventDefault(); const btn = document.getElementById('donateBtn'), msg = document.getElementById('donateMsg'); const phone = document.getElementById('dPhone').value.trim(), amount = parseInt(document.getElementById('dAmount').value);
    if (!phone || amount < 10) { alert('Phone & min KSH 10!'); return; }
    stopPolling(); btn.disabled = true; btn.innerHTML = '<span class="spinner"></span> Sending...'; msg.className = 'msg-box show info'; msg.innerHTML = '<span class="spinner"></span> Sending...';
    try {
        const res = await fetch(STKPUSH_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone: fmtPhone(phone), amount, isDonation: true }) });
        const data = await res.json(); currentRef = data.reference || ('DON-' + Date.now().toString(36).toUpperCase());
        if (data.success) { msg.innerHTML = '<h3>📱 Check Your Phone!</h3><p>Enter M-PESA PIN for <strong>KSH ' + amount.toLocaleString() + '</strong></p><div class="ref">' + currentRef + '</div>'; btn.innerHTML = '⏳ Waiting...'; startPoll(currentRef, btn, msg, true); }
        else { msg.className = 'msg-box show love'; msg.innerHTML = '<div style="font-size:3rem;">💛</div><h3>Till: 3626261</h3><p>Caleb Sangara</p>'; btn.style.display = 'none'; }
    } catch (e) { msg.className = 'msg-box show love'; msg.innerHTML = '<h3>Till: 3626261</h3>'; btn.style.display = 'none'; }
});

// ==================== PATA TIKETI ====================
document.getElementById('mdogoLoginBtn').addEventListener('click', async function() {
    const phone = document.getElementById('mdogoPhone').value.trim(); if (!phone) { alert('Enter phone!'); return; }
    const fPhone = fmtPhone(phone); const msg = document.getElementById('mdogoLoginMsg'); msg.className = 'msg-box show info'; msg.innerHTML = '<span class="spinner"></span> Checking...';
    try {
        const res = await fetch(`${REST_URL}/lipa_mdogo_accounts?phone=eq.${fPhone}&select=*`, { headers: H }); const accounts = await res.json();
        if (accounts && accounts.length > 0) { mdogoAccount = accounts[0]; if (mdogoAccount.target_ticket) { loadMdogoDashboard(); } else { document.getElementById('mdogoLogin').classList.add('hidden'); document.getElementById('mdogoChoose').classList.remove('hidden'); } }
        else { mdogoAccount = { phone: fPhone }; document.getElementById('mdogoLogin').classList.add('hidden'); document.getElementById('mdogoRegister').classList.remove('hidden'); }
    } catch (e) { msg.className = 'msg-box show err'; msg.innerHTML = 'Connection error'; }
});

document.getElementById('mdogoRegisterBtn').addEventListener('click', async function() {
    const name = document.getElementById('mdogoFullName').value.trim(), email = document.getElementById('mdogoEmail').value.trim(); if (!name || !email) { alert('Fill all fields!'); return; }
    const an = 'LMM-' + Date.now().toString(36).toUpperCase();
    try { const res = await fetch(`${REST_URL}/lipa_mdogo_accounts`, { method: 'POST', headers: H, body: JSON.stringify({ account_number: an, phone: mdogoAccount.phone, full_name: name, email: email, status: 'active', target_amount: 0, total_paid: 0 }) }); const created = await res.json(); mdogoAccount = Array.isArray(created) ? created[0] : created; document.getElementById('mdogoRegister').classList.add('hidden'); document.getElementById('mdogoChoose').classList.remove('hidden'); } catch (e) {}
});

document.getElementById('mdogoTicket').addEventListener('change', function() { document.getElementById('mdogoTargetDisplay').textContent = 'KSH ' + parseInt(this.value.split('|')[1]).toLocaleString(); });

document.getElementById('mdogoCreateBtn').addEventListener('click', async function() {
    if (!mdogoAccount || !mdogoAccount.account_number) return; const v = document.getElementById('mdogoTicket').value; const [n, p] = v.split('|');
    await fetch(`${REST_URL}/lipa_mdogo_accounts?account_number=eq.${mdogoAccount.account_number}`, { method: 'PATCH', headers: H, body: JSON.stringify({ target_ticket: n, target_amount: parseInt(p), total_paid: 0 }) });
    mdogoAccount.target_ticket = n; mdogoAccount.target_amount = parseInt(p); mdogoAccount.total_paid = 0; document.getElementById('mdogoChoose').classList.add('hidden'); loadMdogoDashboard();
});

document.getElementById('mdogoPayBtn').addEventListener('click', async function() {
    const amount = parseInt(document.getElementById('mdogoPayAmount').value) || 50; const msg = document.getElementById('mdogoPayMsg'); if (!mdogoAccount || !mdogoAccount.phone) return;
    stopPolling(); msg.className = 'msg-box show info'; msg.innerHTML = '<span class="spinner"></span> Sending STK Push...';
    try {
        const res = await fetch(STKPUSH_URL, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ phone: mdogoAccount.phone, amount: amount, name: mdogoAccount.full_name || 'Customer', email: mdogoAccount.email || '', ticketType: mdogoAccount.target_ticket || 'Regular', quantity: 1, pricePerTicket: amount }) });
        const data = await res.json();
        if (data.success) {
            const txnId = data.checkoutRequestId || data.transactionId || ('TXN-' + Date.now()); const balanceBefore = mdogoAccount.total_paid || 0;
            try { await fetch(`${REST_URL}/lipa_mdogo_payments`, { method: 'POST', headers: H, body: JSON.stringify({ account_id: mdogoAccount.id, account_number: mdogoAccount.account_number, phone: mdogoAccount.phone.startsWith('254') ? mdogoAccount.phone : '254' + mdogoAccount.phone.replace(/^0+/, ''), amount_paid: amount, transaction_id: txnId, balance_before: balanceBefore, balance_after: balanceBefore + amount, status: 'pending', mpesa_status: 'pending' }) }); } catch (e) {}
            msg.innerHTML = '<h3>📱 Check Your Phone!</h3><p>Enter M-PESA PIN for <strong>KSH ' + amount.toLocaleString() + '</strong></p>'; isPolling = true; pollTries = 0;
            pollTimer = setInterval(async () => { if (!isPolling) return; pollTries++; try {
                const payRes = await fetch(`${REST_URL}/lipa_mdogo_payments?account_number=eq.${mdogoAccount.account_number}&order=created_at.desc&limit=1`, { headers: H }); const payments = await payRes.json();
                if (payments && payments.length > 0) { const last = payments[0];
                    if ((last.status === 'paid' || last.mpesa_status === 'completed') && last.balance_before === balanceBefore) { stopPolling();
                        const accRes = await fetch(`${REST_URL}/lipa_mdogo_accounts?account_number=eq.${mdogoAccount.account_number}&select=*`, { headers: H }); const accounts = await accRes.json();
                        if (accounts && accounts.length > 0 && accounts[0].status === 'completed') { msg.className = 'msg-box show ok'; msg.innerHTML = '<div style="font-size:3rem;">🎉</div><h3>Payment Received! Target Reached!</h3><p>Your ticket has been sent to your email.</p>'; setTimeout(() => loadMdogoDashboard(), 1500); }
                        else { msg.className = 'msg-box show ok'; msg.innerHTML = '✅ Payment of KSH ' + amount.toLocaleString() + ' received!<br><p style="margin-top:0.5rem">Keep going! You\'re getting closer to your target.</p>'; setTimeout(() => loadMdogoDashboard(), 1000); }
                        return; }
                    if (last.status === 'failed' || last.status === 'cancelled') { stopPolling(); msg.innerHTML = '<p>Payment ' + last.status + '</p><p>Till: <strong>3626261</strong></p>'; return; } }
                if (pollTries >= MAX_POLLS) { stopPolling(); msg.innerHTML = '<p>Payment being processed. Balance will update shortly.</p><p>Till: <strong>3626261</strong></p>'; }
            } catch (e) { if (pollTries >= MAX_POLLS) stopPolling(); } }, POLL_INTERVAL);
        } else { msg.className = 'msg-box show err'; msg.innerHTML = '❌ ' + (data.message || 'Failed'); }
    } catch (e) { msg.className = 'msg-box show err'; msg.innerHTML = '❌ Connection error'; }
});

document.getElementById('mdogoLogoutBtn').addEventListener('click', function() { mdogoAccount = null; stopPolling(); document.getElementById('mdogoDashboard').classList.add('hidden'); document.getElementById('mdogoLogin').classList.remove('hidden'); sessionStorage.removeItem('chingende_page'); });

async function loadMdogoDashboard() {
    if (!mdogoAccount || !mdogoAccount.account_number) return;
    document.getElementById('mdogoLogin').classList.add('hidden'); document.getElementById('mdogoRegister').classList.add('hidden'); document.getElementById('mdogoChoose').classList.add('hidden'); document.getElementById('mdogoDashboard').classList.remove('hidden');
    try {
        const accRes = await fetch(`${REST_URL}/lipa_mdogo_accounts?account_number=eq.${mdogoAccount.account_number}&select=*`, { headers: H }); const accounts = await accRes.json(); if (!accounts || !accounts.length) return;
        const a = accounts[0]; mdogoAccount = a;
        document.getElementById('mdogoDispName').textContent = a.full_name || 'User'; document.getElementById('mdogoDispPhone').textContent = a.phone || '-'; document.getElementById('mdogoDispEmail').textContent = a.email || '-';
        const rem = Math.max(0, (a.remaining_balance || 0)); const pct = a.target_amount > 0 ? Math.min(100, Math.round(((a.total_paid || 0) / (a.target_amount || 1)) * 100)) : 0;
        document.getElementById('mdogoRemaining').textContent = 'KSH ' + rem.toLocaleString(); document.getElementById('mdogoTotalPaid').textContent = (a.total_paid || 0).toLocaleString(); document.getElementById('mdogoTarget').textContent = (a.target_amount || 0).toLocaleString();
        document.getElementById('mdogoProgressFill').style.width = pct + '%'; document.getElementById('mdogoPercent').textContent = pct + '%';
        const payRes = await fetch(`${REST_URL}/lipa_mdogo_payments?account_number=eq.${a.account_number}&order=created_at.desc&limit=50`, { headers: H });
        if (payRes.ok) { const payments = await payRes.json(); if (payments && payments.length > 0) { document.getElementById('mdogoHistory').innerHTML = payments.map(p => `<div class="payment-row"><div><div style="font-weight:600">+KSH ${(p.amount_paid || 0).toLocaleString()}</div><div style="font-size:0.75rem;color:#6b7280">${new Date(p.created_at).toLocaleString()}</div></div><div><span class="badge ${p.status === 'paid' ? 'paid' : p.status === 'failed' ? 'failed' : 'pending'}">${p.status || 'pending'}</span></div></div>`).join(''); } }
        if (a.status === 'completed') { document.getElementById('mdogoTicketReady').classList.remove('hidden'); }
    } catch (e) { console.error(e); }
}

// ==================== INIT ====================
updateS(); updateS2(); document.getElementById('mdogoTicket').dispatchEvent(new Event('change'));
console.log('🫘 CHING\'ENDE Ready! | Felix Nyabuto 0716 625 790');
