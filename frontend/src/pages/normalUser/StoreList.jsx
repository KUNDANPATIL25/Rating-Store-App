import { useEffect, useState, useCallback } from 'react';
import api from '../../api/axios.js';
import StarRating from '../../components/StarRating.jsx';

export default function StoreList() {
  const [stores, setStores] = useState([]);
  const [name, setName] = useState('');
  const [address, setAddress] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [savingStoreId, setSavingStoreId] = useState(null);

  const fetchStores = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (name) params.name = name;
      if (address) params.address = address;
      const res = await api.get('/stores', { params });
      setStores(res.data.stores);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load stores.');
    } finally {
      setLoading(false);
    }
  }, [name, address]);

  useEffect(() => {
    fetchStores();
  }, [fetchStores]);

  const handleRate = async (store, value) => {
    setSavingStoreId(store.id);
    try {
      if (store.userSubmittedRating) {
        await api.put(`/stores/${store.id}/ratings`, { rating: value });
      } else {
        await api.post(`/stores/${store.id}/ratings`, { rating: value });
      }
      await fetchStores();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit rating.');
    } finally {
      setSavingStoreId(null);
    }
  };

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Browse stores</h1>
          <p className="page-subtitle">Search registered stores and submit your rating.</p>
        </div>
      </div>

      <div className="filters-bar">
        <div className="field">
          <label>Search by name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} placeholder="Store name" />
        </div>
        <div className="field">
          <label>Search by address</label>
          <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Address" />
        </div>
      </div>

      {error && <div className="alert alert-error">{error}</div>}

      {loading ? (
        <p>Loading stores…</p>
      ) : stores.length === 0 ? (
        <div className="empty-state">No stores match your search.</div>
      ) : (
        <div className="store-grid">
          {stores.map((store) => (
            <div className="store-card" key={store.id}>
              <div className="store-card-name">{store.name}</div>
              <div className="store-card-address">{store.address}</div>
              <div className="store-card-ratings">
                <span>
                  Overall:{' '}
                  <span className="rating-pill">
                    {store.overallRating ? `${store.overallRating} ★` : 'No ratings yet'}
                  </span>
                </span>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 600, color: 'var(--color-ink-soft)', display: 'block', marginBottom: 6 }}>
                  {store.userSubmittedRating ? 'Your rating (tap to change)' : 'Submit your rating'}
                </label>
                <StarRating
                  value={store.userSubmittedRating || 0}
                  onChange={(val) => handleRate(store, val)}
                  readOnly={savingStoreId === store.id}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
