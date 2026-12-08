// npx tsx src/lib/split/feed.check.ts
import assert from 'node:assert/strict';
import { dayLabel, feedMonths, feedNet, filterActivity, groupByDay, monthRange, pageOf } from './feed';
import type { ActivityItem } from './types';

const a = (id: string, groupId: string, date: string, people: string[]): ActivityItem => ({
  id, groupId, groupName: groupId, groupEmoji: null, emoji: null, paidByMe: false, kind: 'expense', title: id, who: '',
  amount: 10, myImpact: 0, at: `${date}T10:00:00Z`, date, people,
});
const items = [
  a('hotel', 'goa', '2026-11-03', ['s@x.com']),
  a('bus', 'goa', '2026-11-12', ['s@x.com']),
  a('rent', 'flat', '2026-10-01', ['name:bo']),
  { ...a('paid', 'flat', '2026-02-14', ['name:bo']), kind: 'settlement' as const },
];
const ids = (f: Parameters<typeof filterActivity>[1]) => filterActivity(items, f).map(i => i.id);

assert.deepEqual(ids({}), ['hotel', 'bus', 'rent', 'paid']);
assert.deepEqual(ids({ groupId: 'goa' }), ['hotel', 'bus']);
assert.deepEqual(ids({ person: 'name:bo' }), ['rent', 'paid']); // settlements count for either party
assert.deepEqual(ids({ from: '2026-11-05' }), ['bus']);
assert.deepEqual(ids({ to: '2026-10-01' }), ['rent', 'paid']);
assert.deepEqual(ids({ from: '2026-10-01', to: '2026-11-03' }), ['hotel', 'rent']);
assert.deepEqual(ids({ groupId: 'flat', person: 'name:bo', ...monthRange('2026-02') }), ['paid']);

assert.deepEqual(feedMonths(items), ['2026-11', '2026-10', '2026-02']);
assert.deepEqual(monthRange('2026-02'), { from: '2026-02-01', to: '2026-02-28' });
assert.deepEqual(monthRange('2028-02'), { from: '2028-02-01', to: '2028-02-29' });
assert.deepEqual(monthRange('2026-12'), { from: '2026-12-01', to: '2026-12-31' });

// net: I paid 100 split with Bo (+50 lent), then Bo paid me back 50 → square, not "lent 100"
const meal = { ...a('meal', 'flat', '2026-03-01', ['name:bo']), myImpact: 50 };
const back = { ...a('back', 'flat', '2026-03-02', ['name:bo']), kind: 'settlement' as const, myImpact: 50 };
assert.equal(feedNet([meal, back]), 0);
assert.equal(feedNet([{ ...meal, myImpact: -50 }, { ...back, myImpact: -50 }]), 0); // I owed 50, then I paid it back
assert.equal(feedNet([meal]), 50);

// month pages: 50 a page, page clamped into range
const many = Array.from({ length: 120 }, (_, i) => i);
assert.deepEqual(pageOf(many, 0).items, many.slice(0, 50));
assert.deepEqual([pageOf(many, 2).items.length, pageOf(many, 2).pages, pageOf(many, 2).page], [20, 3, 2]);
assert.equal(pageOf(many, 9).page, 2); // past the end (e.g. after deletes) → last page
assert.equal(pageOf(many, -1).page, 0);
assert.deepEqual(pageOf([], 0), { items: [], page: 0, pages: 1 });

// day grouping: runs of same-day items, order preserved
const days = groupByDay([
  a('x', 'goa', '2026-11-03', []), a('y', 'goa', '2026-11-03', []),
  { ...a('z', 'flat', '2026-11-01', []), kind: 'event' as const },
  a('w', 'goa', '2026-10-30', []),
]);
assert.deepEqual(days.map(d => [d.day, d.items.map(i => i.id)]), [
  ['2026-11-03', ['x', 'y']], ['2026-11-01', ['z']], ['2026-10-30', ['w']],
]);
assert.deepEqual(groupByDay([]), []);

// day labels: relative near today, absolute otherwise
assert.equal(dayLabel('2026-12-08', '2026-12-08'), 'Today');
assert.equal(dayLabel('2026-12-07', '2026-12-08'), 'Yesterday');
const older = dayLabel('2026-11-30', '2026-12-08');
assert.ok(!['Today', 'Yesterday'].includes(older) && older.includes('30'), older);

console.log('ok');
