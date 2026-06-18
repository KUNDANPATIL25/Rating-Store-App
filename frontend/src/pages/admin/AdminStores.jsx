import { useEffect, useState, useCallback } from 'react';
import api from '../../api/axios.js';
import SortableHeader from '../../components/SortableHeader.jsx';

const emptyForm = { storeName: '', email: '', address: '', ownerId: '' };

export default function AdminStores() {
  const [stores, setStores] = useState([]);
  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
  const [sortBy, setSortBy] = useState('name');
  const [order, setOrder] = useState('ASC');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showAddModal, setShowAddModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});
  const [formGeneralError, setFormGeneralError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const fetchStores = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { sortBy, order };
      if (filters.name) params.name = filters.name;
      if (filters.email) params.email = filters.email;
      if (filters.address) params.address = filters.address;
      const res = await api.get('/admin/stores', { params });
      setStores(res.data.stores);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load stores.');
    } finally {
      setLoading(false);
    }
  }, [filters, sortBy, order]);

  useEffect(() => {
    fetchStores();
  }, [fetchStores]);

  const handleSort = (field) => {
    if (sortBy === field) {
      setOrder(order === 'ASC' ? 'DESC' : 'ASC');
    } else {
      setSortBy(field);
      setOrder('ASC');
    }
  };

  const handleAddStore = async (e) => {
    e.preventDefault();
    setFormErrors({});
    setFormGeneralError('');
    setSubmitting(true);
    try {
      const payload = { ...form, name: form.storeName };
      delete payload.storeName;
      if (!payload.ownerId) delete payload.ownerId;
      await api.post('/admin/stores', payload);
      setShowAddModal(false);
      setForm(emptyForm);
      fetchStores();
    } catch (err) {
      if (err.response?.data?.errors) {
        setFormErrors(err.response.data.errors);
      } else {
        setFormGeneralError(err.response?.data?.message || 'Failed to create store.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Stores</h1>
          <p className="page-subtitle">All stores registered on the platform.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
          + Add store
        </button>
      </div>

      <div className="filters-bar">
        <div className="field">
          <label>Name</label>
          <input
            value={filters.name}
            onChange={(e) => setFilters({ ...filters, name: e.target.value })}
            placeholder="Filter by name"
          />
        </div>
        <div className="field">
          <label>Email</label>
          <input
            value={filters.email}
            onChange={(e) => setFilters({ ...filters, email: e.target.value })}
            placeholder="Filter by email"
          />
        </div>
        <div className="field">
          <label>Address</label>
          <input
            value={filters.address}
            onChange={(e) => setFilters({ ...filters, address: e.target.value })}
            placeholder="Filter by address"
          />
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              <SortableHeader label="Name" field="name" sortBy={sortBy} order={order} onSort={handleSort} />
              <SortableHeader label="Email" field="email" sortBy={sortBy} order={order} onSort={handleSort} />
              <SortableHeader label="Address" field="address" sortBy={sortBy} order={order} onSort={handleSort} />
              <SortableHeader label="Rating" field="rating" sortBy={sortBy} order={order} onSort={handleSort} />
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={4} style={{ textAlign: 'center', padding: 30 }}>Loading…</td></tr>
            ) : stores.length === 0 ? (
              <tr><td colSpan={4} style={{ textAlign: 'center', padding: 30 }}>No stores found.</td></tr>
            ) : (
              stores.map((s) => (
                <tr key={s.id}>
                  <td>{s.name}</td>
                  <td>{s.email}</td>
                  <td>{s.address || '—'}</td>
                  <td>
                    {s.averageRating ? (
                      <span className="rating-pill">{s.averageRating} ★</span>
                    ) : (
                      <span style={{ color: 'var(--color-ink-soft)' }}>No ratings yet</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">Add store</h2>
            {formGeneralError && <div className="alert alert-error">{formGeneralError}</div>}
            <form onSubmit={handleAddStore}>
              <div className="field">
                <label>Store name</label>
                <input value={form.storeName} onChange={(e) => setForm({ ...form, storeName: e.target.value })} required />
                {formErrors.name && <div className="field-error">{formErrors.name}</div>}
                <div className="field-hint">20–60 characters.</div>
              </div>
              <div className="field">
                <label>Email</label>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                {formErrors.email && <div className="field-error">{formErrors.email}</div>}
              </div>
              <div className="field">
                <label>Address</label>
                <textarea rows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
                {formErrors.address && <div className="field-error">{formErrors.address}</div>}
              </div>
              <div className="field">
                <label>Owner user ID (optional)</label>
                <input
                  value={form.ownerId}
                  onChange={(e) => setForm({ ...form, ownerId: e.target.value })}
                  placeholder="ID of a Store Owner user"
                />
                <div className="field-hint">Must be the ID of an existing user with the Store Owner role.</div>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Adding…' : 'Add store'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
