import { equipment } from './data/equipment.js';

export const STORAGE_KEY = 'equipment-tracker.inventory.v1';
export function loadInventory(storage) {
  try {
    const raw = (storage ?? window.localStorage).getItem(STORAGE_KEY);
    if (raw === null) return { items: equipment, error: '' };
    const items = JSON.parse(raw);
    if (!Array.isArray(items) || items.some((item) => !item ||
      !['id', 'name', 'category', 'assignee'].every((key) => typeof item[key] === 'string') ||
      !item.id || !item.name.trim() || !item.category.trim() ||
      !['Available', 'Assigned'].includes(item.status) ||
      (item.status === 'Assigned' && !item.assignee.trim())) ||
      new Set(items.map((item) => item.id)).size !== items.length) throw new Error('Invalid inventory');
    return { items, error: '' };
  } catch {
    return { items: equipment, error: 'Saved inventory could not be read. Original stored data has not been overwritten.' };
  }
}
export function saveInventory(items, storage) {
  try {
    (storage ?? window.localStorage).setItem(STORAGE_KEY, JSON.stringify(items));
    return '';
  } catch {
    return 'Your browser could not save the inventory.';
  }
}
export function filterInventory(items, query, status, category) {
  const search = query.trim().toLowerCase();
  return items.filter((item) => (status === 'All' || item.status === status) &&
    (category === 'All' || item.category === category) &&
    [item.id, item.name, item.assignee, item.category].some((value) => value.toLowerCase().includes(search)));
}
export function toCsv(items) {
  function cell(value) {
    const safe = /^\s*[=+@-]/.test(value) ? `'${value}` : value;
    return `"${safe.replaceAll('"', '""')}"`;
  }
  return [['Asset ID', 'Equipment', 'Category', 'Status', 'Assigned to'],
    ...items.map((item) => [item.id, item.name, item.category, item.status, item.assignee])]
    .map((row) => row.map(cell).join(',')).join('\r\n');
}
