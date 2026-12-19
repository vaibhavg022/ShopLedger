const test = require('node:test');
const assert = require('node:assert/strict');
const orders = require('../lib/orders');
const dates = require('../lib/dates');
const ledger = require('../lib/ledger');

function history(filters) {
  const db = { orders: [
    { id: 1004, date: '30/01/2022' },
    { id: 1008, date: '15/03/2022' },
    { id: 1001, date: '28/12/2021' },
    { id: 1002, date: '05/01/2022' }
  ] };
  return orders.list(db, filters).map(order => order.id);
}

function account() {
  return {
    customers: [{
      id: 1, name: 'Demo Customer', openingBalance: 450, totalBilled: 1982.01,
      totalSettled: 1200, balance: 1232.01
    }],
    nextSettlementId: 501,
    settlements: []
  };
}

test('CURRENT BEHAVIOUR: default order history', () => {
  assert.deepEqual(history(), [1008, 1004, 1002, 1001]);
});

test('CURRENT BEHAVIOUR: picker range across months', () => {
  assert.deepEqual(history({ from: '2022-01-30', to: '2022-03-15' }), [1008, 1004]);
});

test('CURRENT BEHAVIOUR: open-ended picker ranges', () => {
  assert.deepEqual(history({ from: '2022-03-15' }), [1008]);
  assert.deepEqual(history({ to: '2021-12-28' }), [1001]);
});

test('CURRENT BEHAVIOUR: normalizeDateKey for both formats', () => {
  assert.equal(dates.normalizeDateKey('15/03/2022'), '2022-03-15');
  assert.equal(dates.normalizeDateKey('2022-03-15'), '2022-03-15');
  assert.equal(dates.normalizeDateKey(''), '');
});

test('CURRENT BEHAVIOUR: numeric 500', () => {
  const db = account();
  const result = ledger.recordSettlement(db, 1, 500);
  assert.equal(result.ok, true);
  assert.equal(db.customers[0].totalSettled, 1700);
  assert.equal(db.customers[0].balance, 732.01);
  assert.equal(db.settlements[0].amount, 500);
  assert.equal(db.nextSettlementId, 502);
});

test('CURRENT BEHAVIOUR: string "500"', () => {
  const db = account();
  const result = ledger.recordSettlement(db, 1, '500');
  assert.equal(result.ok, true);
  assert.equal(db.customers[0].totalSettled, 1700);
  assert.equal(db.customers[0].balance, 732.01);
  assert.equal(db.settlements[0].amount, 500);
  assert.equal(db.nextSettlementId, 502);
});

for (const amount of [0, -500, 'abc']) {
  test('CURRENT BEHAVIOUR: settlement ' + amount, () => {
    const db = account();
    const result = ledger.recordSettlement(db, 1, amount);
    assert.equal(result.ok, false);
    assert.deepEqual(db, account());
  });
}

test('December to January includes both endpoints, newest first', () => {
  assert.deepEqual(history({ from: '2021-12-28', to: '2022-01-05' }), [1002, 1001]);
  assert.equal(dates.getFiscalYear('31/03/2022'), 'FY21-22');
  assert.equal(dates.getFiscalYear('2022-04-01'), 'FY22-23');
});

test('Payment from a JSON form leaves the customer owing 732.01', () => {
  const db = account();
  const result = ledger.recordSettlement(db, 1, '500.00');
  assert.equal(result.ok, true);
  assert.equal(ledger.listCustomers(db)[0].balance, 732.01);
  assert.equal(result.customer.totalSettled, 1700);
  assert.equal(result.settlement.amount, 500);
});

test('Invalid amounts leave the entire ledger untouched', () => {
  for (const amount of ['500abc', '', ' ', '0', '-1', NaN, Infinity, null, true, []]) {
    const db = account();
    assert.equal(ledger.recordSettlement(db, 1, amount).ok, false);
    assert.deepEqual(db, account());
  }
});
