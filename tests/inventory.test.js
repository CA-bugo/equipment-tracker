import { test } from 'node:test';
import assert from 'node:assert/strict';
import { loadInventory, saveInventory, filterInventory, toCsv } from '../src/features/equipment/inventory.js';

function memoryStorage(initial = null) {
  let value = initial;
  return { getItem: () => value, setItem: (_key, next) => { value = next; } };
}
const item = { id: 'EQ-test', name: 'Test laptop', category: 'Laptop', status: 'Assigned', assignee: 'Maria' };

test('saved inventory survives reload, including an intentionally empty inventory', () => {
  const storage = memoryStorage();
  assert.equal(saveInventory([item], storage), '');
  assert.deepEqual(loadInventory(storage).items, [item]);
  saveInventory([], storage);
  assert.deepEqual(loadInventory(storage).items, []);
});
test('corrupted and invalid saved records report an error without changing stored data', () => {
  for (const raw of ['broken json', '{}', '[null]', JSON.stringify([{ ...item, assignee: '' }]), JSON.stringify([item, item])]) {
    const storage = memoryStorage(raw);
    assert.ok(loadInventory(storage).error);
    assert.equal(storage.getItem(), raw);
  }
});
test('storage access failures are reported', () => {
  const storage = { getItem() { throw new Error('Denied'); }, setItem() { throw new Error('Full'); } };
  assert.ok(loadInventory(storage).error);
  assert.ok(saveInventory([item], storage));
});
test('search is case insensitive and combines with status and category filters', () => {
  assert.deepEqual(filterInventory([item], ' MARIA ', 'Assigned', 'Laptop'), [item]);
  assert.deepEqual(filterInventory([item], 'test', 'Available', 'All'), []);
  assert.deepEqual(filterInventory([item], '', 'All', 'Monitor'), []);
});
test('CSV escapes quotes, commas, line breaks, and spreadsheet formulas', () => {
  const csv = toCsv([{ ...item, name: 'Laptop, "A"\nOffice', assignee: '=1+1' }]);
  assert.ok(csv.includes('"Laptop, ""A""\nOffice"'));
  assert.ok(csv.includes('"\'=1+1"'));
  assert.equal(toCsv([]).split('\r\n').length, 1);
});
