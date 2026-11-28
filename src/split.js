export const toCents = x => Math.round(Number(x) * 100);
export const fromCents = c => (c / 100).toFixed(2);
export function shares(total, ids, weights) {
  if (!ids.length) throw new Error('no participants');
  const w = weights || ids.map(() => 1), sum = w.reduce((a, b) => a + b, 0);
  if (sum <= 0) throw new Error('weights must be positive');
  const raw = w.map(x => total * x / sum), out = raw.map(Math.floor);
  let rem = total - out.reduce((a, b) => a + b, 0);
  const order = raw.map((r, i) => [r - out[i], i]).sort((a, b) => b[0] - a[0] || a[1] - b[1]);
  for (let k = 0; rem > 0; k++, rem--) out[order[k % order.length][1]]++;
  return Object.fromEntries(ids.map((id, i) => [id, out[i]]));
}
export function balances(members, expenses) {
  const b = Object.fromEntries(members.map(m => [m, 0]));
  for (const e of expenses) {
    const sh = shares(e.cents, e.among, e.weights);
    b[e.paidBy] += e.cents; for (const [id, c] of Object.entries(sh)) b[id] -= c;
  }
  return b;
}
export function settle(bal) {
  const cr = [], de = [];
  for (const [id, c] of Object.entries(bal)) { if (c > 0) cr.push([id, c]); else if (c < 0) de.push([id, -c]); }
  cr.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])); de.sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const tx = []; let i = 0, j = 0;
  while (i < cr.length && j < de.length) {
    const amt = Math.min(cr[i][1], de[j][1]); tx.push({ from: de[j][0], to: cr[i][0], cents: amt });
    cr[i][1] -= amt; de[j][1] -= amt; if (!cr[i][1]) i++; if (!de[j][1]) j++;
  }
  return tx;
}
export function totalSpent(expenses) { return expenses.reduce((s, e) => s + e.cents, 0); }
export function perPerson(members, expenses) {
  const p = Object.fromEntries(members.map(m => [m, { paid: 0, owes: 0 }]));
  for (const e of expenses) { p[e.paidBy].paid += e.cents; for (const [id, c] of Object.entries(shares(e.cents, e.among, e.weights))) p[id].owes += c; }
  return p;
}
