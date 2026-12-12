import { useState } from 'react';

export default function EquipmentForm({ item, onSave, onCancel }) {
  const [name, setName] = useState(item?.name ?? '');
  const [category, setCategory] = useState(item?.category ?? 'Laptop');
  const [error, setError] = useState('');

  function handleSubmit(event) {
    event.preventDefault();

    if (!name.trim()) {
      setError('Enter an equipment name. Spaces alone do not count.');
      return;
    }

    onSave({ name: name.trim(), category });
    setName('');
    setCategory('Laptop');
    setError('');
  }

  return (
    <section className="panel" aria-labelledby="add-equipment-heading">
      <h2 id="add-equipment-heading">{item ? 'Edit equipment' : 'Add equipment'}</h2>
      <p className="sample-note">{item ? 'Update the name or category. The assignment is kept.' : 'Register an asset to make it available to your team.'}</p>
      <form className="equipment-form" onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="equipment-name">Equipment name</label>
          <input
            id="equipment-name"
            value={name}
            onChange={(event) => {
              setName(event.target.value);
              setError('');
            }}
            placeholder="e.g. Lenovo ThinkPad"
            maxLength={100}
            required
            aria-invalid={Boolean(error)}
            aria-describedby={error ? 'equipment-name-error' : undefined}
          />
          {error && <p id="equipment-name-error" className="form-error" role="alert">{error}</p>}
        </div>
        <div className="field">
          <label htmlFor="equipment-category">Category</label>
          <select id="equipment-category" value={category} onChange={(event) => setCategory(event.target.value)}>
            <option>Laptop</option>
            <option>Monitor</option>
            <option>Accessory</option>
            <option>Printer</option>
            <option>Other</option>
            {!['Laptop', 'Monitor', 'Accessory', 'Printer', 'Other'].includes(category) && <option>{category}</option>}
          </select>
        </div>
        <button type="submit">{item ? 'Save changes' : 'Add equipment'}</button>
        {item && <button type="button" className="secondary" onClick={onCancel}>Cancel edit</button>}
      </form>
    </section>
  );
}
