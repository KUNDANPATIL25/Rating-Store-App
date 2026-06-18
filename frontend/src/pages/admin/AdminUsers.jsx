import { useEffect, useState, useCallback } from 'react';
import api from '../../api/axios.js';
import SortableHeader from '../../components/SortableHeader.jsx';

const ROLE_LABEL = {
  ADMIN: 'Admin',
  NORMAL_USER: 'Normal User',
  STORE_OWNER: 'Store Owner',
};

const emptyForm = { name: '', email: '', password: '', address: '', role: 'NORMAL_USER' };

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [sortBy, setSortBy] = useState('name');
  const [order, setOrder] = useState('ASC');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [showAddModal, setShowAddModal] = useState(false);
  const [form, setForm] = useState(emptyForm);
  const [formErrors, setFormErrors] = useState({});
  const [formGeneralError, setFormGeneralError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [detailUser, setDetailUser] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = { sortBy, order };
      if (filters.name) params.name = filters.name;
      if (filters.email) params.email = filters.email;
      if (filters.address) params.address = filters.address;
      if (filters.role) params.role = filters.role;
      const res = await api.get('/admin/users', { params });
      setUsers(res.data.users);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load users.');
    } finally {
      setLoading(false);
    }
  }, [filters, sortBy, order]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleSort = (field) => {
    if (sortBy === field) {
      setOrder(order === 'ASC' ? 'DESC' : 'ASC');
    } else {
      setSortBy(field);
      setOrder('ASC');
    }
  };

  const handleAddUser = async (e) => {
    e.preventDefault();
    setFormErrors({});
    setFormGeneralError('');
    setSubmitting(true);
    try {
      await api.post('/admin/users', form);
      setShowAddModal(false);
      setForm(emptyForm);
      fetchUsers();
    } catch (err) {
      if (err.response?.data?.errors) {
        setFormErrors(err.response.data.errors);
      } else {
        setFormGeneralError(err.response?.data?.message || 'Failed to create user.');
      }
    } finally {
      setSubmitting(false);
    }
  };

  const openDetail = async (id) => {
    setDetailLoading(true);
    setDetailUser({});
    try {
      const res = await api.get(`/admin/users/${id}`);
      setDetailUser(res.data.user);
    } catch (err) {
      setDetailUser(null);
      setError(err.response?.data?.message || 'Failed to load user details.');
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Users</h1>
          <p className="page-subtitle">Normal users, admins, and store owners on the platform.</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowAddModal(true)}>
          + Add user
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
        <div className="field">
          <label>Role</label>
          <select value={filters.role} onChange={(e) => setFilters({ ...filters, role: e.target.value })}>
            <option value="">All roles</option>
            <option value="ADMIN">Admin</option>
            <option value="NORMAL_USER">Normal User</option>
            <option value="STORE_OWNER">Store Owner</option>
          </select>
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
              <SortableHeader label="Role" field="role" sortBy={sortBy} order={order} onSort={handleSort} />
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={4} style={{ textAlign: 'center', padding: 30 }}>Loading…</td></tr>
            ) : users.length === 0 ? (
              <tr><td colSpan={4} style={{ textAlign: 'center', padding: 30 }}>No users found.</td></tr>
            ) : (
              users.map((u) => (
                <tr key={u.id} onClick={() => openDetail(u.id)} style={{ cursor: 'pointer' }}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.address || '—'}</td>
                  <td><span className={`role-badge role-${u.role}`}>{ROLE_LABEL[u.role]}</span></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {showAddModal && (
        <div className="modal-overlay" onClick={() => setShowAddModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">Add user</h2>
            {formGeneralError && <div className="alert alert-error">{formGeneralError}</div>}
            <form onSubmit={handleAddUser}>
              <div className="field">
                <label>Name</label>
                <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
                {formErrors.name && <div className="field-error">{formErrors.name}</div>}
              </div>
              <div className="field">
                <label>Email</label>
                <input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
                {formErrors.email && <div className="field-error">{formErrors.email}</div>}
              </div>
              <div className="field">
                <label>Password</label>
                <input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
                {formErrors.password && <div className="field-error">{formErrors.password}</div>}
              </div>
              <div className="field">
                <label>Address</label>
                <textarea rows={2} value={form.address} onChange={(e) => setForm({ ...form, address: e.target.value })} />
                {formErrors.address && <div className="field-error">{formErrors.address}</div>}
              </div>
              <div className="field">
                <label>Role</label>
                <select value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                  <option value="NORMAL_USER">Normal User</option>
                  <option value="ADMIN">Admin</option>
                  <option value="STORE_OWNER">Store Owner</option>
                </select>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={submitting}>
                  {submitting ? 'Adding…' : 'Add user'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {detailUser !== null && (
        <div className="modal-overlay" onClick={() => setDetailUser(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <h2 className="modal-title">User details</h2>
            {detailLoading ? (
              <p>Loading…</p>
            ) : detailUser && (
              <div>
                <p><strong>Name:</strong> {detailUser.name}</p>
                <p><strong>Email:</strong> {detailUser.email}</p>
                <p><strong>Address:</strong> {detailUser.address || '—'}</p>
                <p><strong>Role:</strong> {ROLE_LABEL[detailUser.role]}</p>
                {detailUser.role === 'STORE_OWNER' && (
                  <p><strong>Store rating:</strong> {detailUser.rating ? `${detailUser.rating} ★` : 'No ratings yet'}</p>
                )}
              </div>
            )}
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={() => setDetailUser(null)}>Close</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
