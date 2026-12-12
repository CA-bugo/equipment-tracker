export default function InventoryTable({ items, onEdit, onAction }) {
  return (
    <div className="table-scroll"><table>
      <caption className="sr-only">Equipment and current employee assignments</caption>
      <thead><tr><th scope="col">Equipment / Asset ID</th><th scope="col">Category</th><th scope="col">Status</th><th scope="col">Assigned to</th><th scope="col">Actions</th></tr></thead>
      <tbody>{items.map((item) => <tr key={item.id}>
        <td><strong>{item.name}</strong><small className="asset-id">{item.id}</small></td><td>{item.category}</td>
        <td><span className={`status ${item.status.toLowerCase()}`}>{item.status}</span></td><td>{item.assignee || '—'}</td>
        <td><div className="row-actions">
          <button className="text-button" aria-label={`Edit ${item.name}`} onClick={() => onEdit(item)}>Edit</button>
          <button className="text-button" aria-label={`${item.status === 'Assigned' ? 'Return' : 'Assign'} ${item.name}`} onClick={() => onAction({ type: item.status === 'Assigned' ? 'return' : 'assign', item })}>{item.status === 'Assigned' ? 'Return' : 'Assign'}</button>
          <button className="text-button danger" aria-label={`Delete ${item.name}`} onClick={() => onAction({ type: 'delete', item })}>Delete</button>
        </div></td>
      </tr>)}</tbody>
    </table></div>
  );
}
