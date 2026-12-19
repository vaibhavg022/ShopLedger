const test = require('node:test');
const assert = require('node:assert/strict');
const invoice = require('../lib/invoice');
const pricing = require('../lib/pricing');

// Stored lines usually omit gstRate, so checkout resolves the HSN slab.
function item(hsn, price, qty, gstRate) {
  return { hsn, price, qty, gstRate };
}

const cases = [
  {
    name: '#1001 mixed HSN slabs without a coupon',
    items: [item('0713', 165, 2), item('0405', 260, 1)],
    coupon: '',
    billed: { subtotal: 590, discount: 0, tax: 47.70, total: 637.70 },
    lines: [[5, 16.50], [12, 31.20]]
  },
  {
    name: '#1002 SAVE10 on two 5% lines',
    items: [item('1006', 640, 1), item('1512', 190, 2)],
    coupon: 'SAVE10',
    billed: { subtotal: 1020, discount: 102, tax: 45.90, total: 963.90 },
    lines: [[5, 28.80], [5, 17.10]]
  },
  {
    name: '#1004 SAVE10 on Rs 2240',
    items: [item('1508', 1120, 2)],
    coupon: 'SAVE10',
    billed: { subtotal: 2240, discount: 150, tax: 104.50, total: 2194.50 },
    lines: [[5, 104.50]]
  },
  {
    name: '#1008 all 18% without a coupon',
    items: [item('0902', 140, 1, 18), item('2106', 180, 2)],
    coupon: '',
    billed: { subtotal: 500, discount: 0, tax: 90, total: 590 },
    lines: [[18, 25.20], [18, 64.80]]
  }
];

function amounts({ subtotal, discount, tax, total }) {
  return { subtotal, discount, tax, total };
}

for (const order of cases) {
  test('CURRENT BEHAVIOUR: ' + order.name, () => {
    const checkout = pricing.computeTotals(order.items, order.coupon);
    const printed = invoice.computeInvoiceFigures(order);
    assert.deepEqual(amounts(checkout), order.billed);
    assert.deepEqual(amounts(printed), order.billed);
    assert.deepEqual(printed.rows.map(row => [row.gstPercent, row.lineTax]), order.lines);
    assert.equal(printed.cgst, checkout.cgst);
    assert.equal(printed.sgst, checkout.sgst);
  });
}

test('Capped SAVE10 is allocated before GST across mixed slabs', () => {
  const order = {
    items: [item('1006', 500, 2), item('0405', 800, 1)],
    coupon: 'SAVE10'
  };
  const checkout = pricing.computeTotals(order.items, order.coupon);
  const printed = invoice.computeInvoiceFigures(order);

  assert.deepEqual(amounts(checkout), {
    subtotal: 1800, discount: 150, tax: 133.83, total: 1783.83
  });
  assert.deepEqual(amounts(printed), amounts(checkout));
  assert.deepEqual(printed.rows.map(row => [row.gstPercent, row.lineTax]),
    [[5, 45.83], [12, 88]]);
  assert.equal(printed.cgst, 66.92);
  assert.equal(printed.sgst, 66.91);
});
