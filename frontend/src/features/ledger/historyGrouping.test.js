import assert from 'node:assert/strict';
import { test } from 'node:test';
import { groupHistoryTransactions } from './historyGrouping.js';

test('all-time history includes transactions older than the weekly view', () => {
  const now = new Date(2026, 11, 16, 12);
  const transactions = [
    { id: 'today', rawDate: new Date(2026, 11, 16, 10) },
    { id: 'yesterday', rawDate: new Date(2026, 11, 15, 10) },
    { id: 'week', rawDate: new Date(2026, 11, 12, 10) },
    { id: 'older', rawDate: new Date(2026, 11, 1, 10) },
  ];

  const groups = groupHistoryTransactions(transactions, now);

  assert.deepEqual(groups.all, transactions);
  assert.deepEqual(groups.today.map(({ id }) => id), ['today']);
  assert.deepEqual(groups.yesterday.map(({ id }) => id), ['yesterday']);
  assert.deepEqual(groups.week.map(({ id }) => id), ['week']);
});
