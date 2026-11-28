import { toCents, fromCents, balances, settle, totalSpent, shares } from './src/split.js';
const $ = s => document.querySelector(s), esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
const members = ['Nadia', 'Omar', 'Lina', 'Karim'], COLORS = ['#06b6d4', '#ff6b6b', '#8b5cf6', '#f59f00'];
let expenses = [
  { what: 'Eco-lodge, 2 nights', paidBy: 'Nadia', cents: toCents(240), among: [...members] },
  { what: 'Car rental', paidBy: 'Omar', cents: toCents(132.5), among: [...members] },
  { what: 'Groceries', paidBy: 'Lina', cents: toCents(58.2), among: ['Nadia', 'Lina', 'Karim'] },
  { what: 'Salt lake entry', paidBy: 'Karim', cents: toCents(24), among: [...members] }];
let sel = new Set(members);
const ini = n => `<i class="av" style="background:${COLORS[members.indexOf(n) % 4]}">${n[0]}</i>`;
const money = c => (c < 0 ? '-' : '') + '$' + (Math.abs(c) / 100).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
$('#who').innerHTML = members.map(m => `<option>${m}</option>`).join('');
$('#among').innerHTML = members.map(m => `<button type="button" class="chip on" data-m="${m}">${ini(m)}${m}</button>`).join('');
$('#mem').innerHTML = members.map(ini).join('');
function render() {
  $('#tot').textContent = money(totalSpent(expenses)); $('#cnt').textContent = `${expenses.length} expenses`;
  $('#list').innerHTML = expenses.map((e, i) => `<li>${ini(e.paidBy)}<div><b>${esc(e.what)}</b><small>${esc(e.paidBy)} paid · split ${e.among.length} ways</small></div><span>${money(e.cents)}</span><button data-d="${i}" aria-label="Delete">×</button></li>`).join('');
  const bal = balances(members, expenses), max = Math.max(1, ...Object.values(bal).map(Math.abs));
  $('#bal').innerHTML = members.map(m => { const v = bal[m], w = Math.abs(v) / max * 50; return `<div class="b">${ini(m)}<span class="n">${m}</span><div class="bar"><u style="${v >= 0 ? `left:50%;width:${w}%` : `right:50%;width:${w}%`};background:${v >= 0 ? 'var(--ok)' : 'var(--bad)'}"></u></div><b class="${v >= 0 ? 'pos' : 'neg'}">${v >= 0 ? '+' : ''}${money(v)}</b></div>`; }).join('');
  const tx = settle(bal);
  $('#tx').innerHTML = tx.length ? tx.map(t => `<div class="t">${ini(t.from)}<span>${t.from}</span><em>pays</em><b>${money(t.cents)}</b><em>to</em>${ini(t.to)}<span>${t.to}</span></div>`).join('') : '<p class="ok">Everyone is settled.</p>';
}
$('#among').onclick = e => { const b = e.target.closest('.chip'); if (!b) return; const m = b.dataset.m; sel.has(m) ? sel.delete(m) : sel.add(m); b.classList.toggle('on', sel.has(m)); };
$('#f').onsubmit = e => { e.preventDefault(); const c = toCents($('#amt').value); if (!(c > 0) || !sel.size) return; expenses.push({ what: $('#what').value.trim() || 'Expense', paidBy: $('#who').value, cents: c, among: members.filter(m => sel.has(m)) }); $('#what').value = ''; $('#amt').value = ''; render(); };
$('#list').onclick = e => { const b = e.target.closest('[data-d]'); if (b) { expenses.splice(+b.dataset.d, 1); render(); } };
$('#theme').onclick = () => { const r = document.documentElement; r.dataset.theme = r.dataset.theme === 'dark' ? 'light' : 'dark'; };
render(); window.__ready = true;
