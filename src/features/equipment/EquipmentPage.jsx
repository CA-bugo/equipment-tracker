import { useEffect, useRef, useState } from 'react';
import EquipmentForm from './components/EquipmentForm.jsx';
import InventoryTable from './components/InventoryTable.jsx';
import { loadInventory, saveInventory, filterInventory, toCsv } from './inventory.js';

export default function EquipmentPage() {
  const [loaded] = useState(loadInventory);
  const [equipment, setEquipment] = useState(loaded.items);
  const [storageError, setStorageError] = useState(loaded.error);
  const [message, setMessage] = useState('');
  const [query, setQuery] = useState('');
  const [status, setStatus] = useState('All');
  const [category, setCategory] = useState('All');
  const [editing, setEditing] = useState(null);
  const [action, setAction] = useState(null);
  const [assignee, setAssignee] = useState('');
  const [actionError, setActionError] = useState('');
  const dialog = useRef(null);

  useEffect(() => {
    // Preserve unreadable saved data rather than replacing it with sample data.
    if (!loaded.error) setStorageError(saveInventory(equipment));
  }, [equipment, loaded.error]);
  useEffect(() => {
    if (action) dialog.current.showModal();
  }, [action]);

  const visible = filterInventory(equipment, query, status, category);
  const assigned = equipment.filter((item) => item.status === 'Assigned').length;
  const categories = [...new Set(['Laptop', 'Monitor', 'Accessory', 'Printer', 'Other', ...equipment.map((item) => item.category)])];

  function saveEquipment(details) {
    if (editing) {
      setEquipment((items) => items.map((item) => item.id === editing.id ? { ...item, ...details } : item));
      setMessage(`${details.name} updated.`);
      setEditing(null);
    } else {
      setEquipment((items) => [...items, { ...details, id: `EQ-${crypto.randomUUID()}`, status: 'Available', assignee: '' }]);
      setMessage(`${details.name} added.`);
    }
  }

  function closeAction() {
    dialog.current.close();
    setAction(null);
    setAssignee('');
    setActionError('');
  }

  function confirmAction(event) {
    event.preventDefault();
    const { type, item } = action;
    if (type === 'assign' && !assignee.trim()) {
      setActionError('Enter the employee’s name.');
      return;
    }
    setEquipment((items) => type === 'delete'
      ? items.filter((entry) => entry.id !== item.id)
      : items.map((entry) => entry.id === item.id
        ? { ...entry, status: type === 'assign' ? 'Assigned' : 'Available', assignee: type === 'assign' ? assignee.trim() : '' }
        : entry));
    if (editing?.id === item.id && type === 'delete') setEditing(null);
    setMessage(`${item.name} ${type === 'assign' ? `assigned to ${assignee.trim()}` : type === 'return' ? 'returned' : 'deleted'}.`);
    closeAction();
  }

  function exportCsv() {
    const url = URL.createObjectURL(new Blob(['\uFEFF', toCsv(visible)], { type: 'text/csv;charset=utf-8;' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'equipment-inventory.csv';
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
    setMessage(`Exported ${visible.length} items.`);
  }

  return (
    <main className="page">
      <header className="app-header">
        <div><p className="eyebrow">WORKSPACE / ASSET MANAGEMENT</p><h1>Equipment Tracker</h1>
          <p className="description">Every asset accounted for. Every team equipped.</p></div>
        <span className="local-label">Local workspace</span>
      </header>
      {storageError && <p className="storage-error" role="alert">{storageError} Changes are only available in this tab. Export a CSV before closing it.</p>}
      <div className="stats" aria-label="Inventory summary">
        <div className="stat"><span>Total equipment</span><strong>{equipment.length}</strong></div>
        <div className="stat"><span>Available</span><strong>{equipment.length - assigned}</strong></div>
        <div className="stat"><span>Assigned</span><strong>{assigned}</strong></div>
      </div>
      <EquipmentForm key={editing?.id ?? 'new'} item={editing} onSave={saveEquipment} onCancel={() => setEditing(null)} />
      <p className="feedback" role="status">{message}</p>
      <section className="panel" aria-labelledby="equipment-heading">
        <div className="section-heading"><div><h2 id="equipment-heading">Equipment inventory</h2><p className="sample-note">{visible.length} of {equipment.length} items</p></div>
          <button className="secondary" onClick={exportCsv}>Export CSV</button></div>
        <div className="filters">
          <div className="field"><label htmlFor="search">Search inventory</label><input id="search" type="search" placeholder="Name, asset ID, or employee…" value={query} onChange={(event) => setQuery(event.target.value)} /></div>
          <div className="field"><label htmlFor="status-filter">Status</label><select id="status-filter" value={status} onChange={(event) => setStatus(event.target.value)}><option>All</option><option>Available</option><option>Assigned</option></select></div>
          <div className="field"><label htmlFor="category-filter">Category</label><select id="category-filter" value={category} onChange={(event) => setCategory(event.target.value)}><option>All</option>{categories.map((value) => <option key={value}>{value}</option>)}</select></div>
        </div>
        <InventoryTable items={visible} onAction={setAction} onEdit={(item) => { setEditing(item); window.scrollTo({ top: 0, behavior: 'smooth' }); }} />
        {visible.length === 0 && <div className="empty-state"><h3>{equipment.length ? 'No matching equipment' : 'Your inventory is empty'}</h3><p>{equipment.length ? 'Try a different search or clear the filters.' : 'Add your first piece of equipment using the form above.'}</p>{equipment.length > 0 && <button className="secondary" onClick={() => { setQuery(''); setStatus('All'); setCategory('All'); }}>Clear filters</button>}</div>}
      </section>
      <footer>Saved in this browser on this device. Export regularly to keep a copy. No shared database or accounts are connected.</footer>
      <dialog ref={dialog} onCancel={closeAction} aria-labelledby="action-title">
        {action && <form onSubmit={confirmAction}><h2 id="action-title">{action.type === 'delete' ? 'Delete equipment?' : action.type === 'return' ? 'Record return?' : 'Assign equipment'}</h2>
          <p>{action.item.name}</p>
          {action.type === 'assign' && <div className="field"><label htmlFor="assignee">Employee name</label><input autoFocus id="assignee" value={assignee} onChange={(event) => { setAssignee(event.target.value); setActionError(''); }} maxLength={100} required aria-describedby={actionError ? 'assignment-error' : undefined} aria-invalid={Boolean(actionError)} />{actionError && <p id="assignment-error" className="form-error" role="alert">{actionError}</p>}</div>}
          {action.type === 'delete' && <p>This removes the asset and its current assignment. This cannot be undone.</p>}
          {action.type === 'return' && <p>Returned by {action.item.assignee}. This equipment will become available.</p>}
          <div className="dialog-actions"><button type="button" className="secondary" onClick={closeAction}>Cancel</button><button className={action.type === 'delete' ? 'delete-button' : ''} type="submit">{action.type === 'delete' ? 'Delete equipment' : action.type === 'return' ? 'Confirm return' : 'Assign equipment'}</button></div>
        </form>}
      </dialog>
    </main>
  );
}
