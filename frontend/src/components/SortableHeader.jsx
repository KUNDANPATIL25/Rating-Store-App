export default function SortableHeader({ label, field, sortBy, order, onSort }) {
  const isActive = sortBy === field;
  return (
    <th onClick={() => onSort(field)}>
      {label}
      {isActive && (
        <span className="sort-arrow">{order === 'ASC' ? '▲' : '▼'}</span>
      )}
    </th>
  );
}
