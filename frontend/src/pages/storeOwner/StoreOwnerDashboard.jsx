import { useEffect, useState } from 'react';
import api from '../../api/axios.js';

export default function StoreOwnerDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const [sortBy, setSortBy] = useState('name');
  const [sortOrder, setSortOrder] = useState('ASC');

  const handleSort = (field) => {
    if (sortBy === field) {
      setSortOrder((prev) => (prev === 'ASC' ? 'DESC' : 'ASC'));
    } else {
      setSortBy(field);
      setSortOrder('ASC');
    }
  };

  const sortedRaters = (() => {
    if (!data?.raters) return [];

    const dir = sortOrder === 'DESC' ? -1 : 1;
    const getField = (r) => {
      if (sortBy === 'name') return r.user?.name || '';
      if (sortBy === 'email') return r.user?.email || '';
      if (sortBy === 'address') return r.user?.address || '';
      if (sortBy === 'rating') return r.rating ?? 0;
      return '';
    };

    return [...data.raters].sort((a, b) => {
      const av = getField(a);
      const bv = getField(b);
      if (typeof av === 'number' && typeof bv === 'number') return (av - bv) * dir;
      return String(av).localeCompare(String(bv)) * dir;
    });
  })();


  useEffect(() => {
    api
      .get('/store-owner/dashboard')
      .then((res) => setData(res.data))
      .catch((err) => setError(err.response?.data?.message || 'Failed to load dashboard.'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <p>Loading…</p>;

  if (error) {
    return (
      <div>
        <div className="page-header">
          <div>
            <h1 className="page-title">My store</h1>
          </div>
        </div>
        <div className="alert alert-error">{error}</div>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{data.store.name}</h1>
          <p className="page-subtitle">{data.store.address}</p>
        </div>
      </div>

      <div className="stat-grid" style={{ gridTemplateColumns: 'repeat(2, 1fr)', marginBottom: 28 }}>
        <div className="stat-card">
          <div className="stat-label">Average rating</div>
          <div className="stat-value">{data.averageRating ? `${data.averageRating} ★` : '—'}</div>
        </div>
        <div className="stat-card">
          <div className="stat-label">Total ratings</div>
          <div className="stat-value">{data.raters.length}</div>
        </div>
      </div>

      <h2 style={{ fontSize: 16, marginBottom: 14 }}>Users who rated this store</h2>



      <div className="table-wrap">
        <table>
          <thead>
            <tr>
              {/* Sorting is handled client-side for this table */}
              <th onClick={() => handleSort('name')} style={{ cursor: 'pointer' }}>
                Name
                {sortBy === 'name' && <span className="sort-arrow">{sortOrder === 'ASC' ? '▲' : '▼'}</span>}
              </th>
              <th onClick={() => handleSort('email')} style={{ cursor: 'pointer' }}>
                Email
                {sortBy === 'email' && <span className="sort-arrow">{sortOrder === 'ASC' ? '▲' : '▼'}</span>}
              </th>
              <th onClick={() => handleSort('address')} style={{ cursor: 'pointer' }}>
                Address
                {sortBy === 'address' && <span className="sort-arrow">{sortOrder === 'ASC' ? '▲' : '▼'}</span>}
              </th>
              <th onClick={() => handleSort('rating')} style={{ cursor: 'pointer' }}>
                Rating
                {sortBy === 'rating' && <span className="sort-arrow">{sortOrder === 'ASC' ? '▲' : '▼'}</span>}
              </th>
            </tr>
          </thead>
          <tbody>
            {sortedRaters.length === 0 ? (
              <tr><td colSpan={4} style={{ textAlign: 'center', padding: 30 }}>No ratings submitted yet.</td></tr>
            ) : (
              sortedRaters.map((r) => (
                <tr key={r.ratingId}>
                  <td>{r.user.name}</td>
                  <td>{r.user.email}</td>
                  <td>{r.user.address || '—'}</td>
                  <td><span className="rating-pill">{r.rating} ★</span></td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

    </div>
  );
}
