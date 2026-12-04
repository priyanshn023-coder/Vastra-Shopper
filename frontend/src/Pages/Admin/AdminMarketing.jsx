import PropTypes from 'prop-types';
import { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../../api/client';

const AdminMarketing = ({ token }) => {
  const [promos, setPromos] = useState([]);
  const [subscribers, setSubscribers] = useState([]);
  const [code, setCode] = useState('');
  const [discountType, setDiscountType] = useState('percentage');
  const [discountValue, setDiscountValue] = useState('');
  const [minOrderAmount, setMinOrderAmount] = useState('0');
  const [feedback, setFeedback] = useState({ type: '', message: '' });

  const loadData = useCallback(async () => {
    try {
      const [promoData, subData] = await Promise.all([
        apiRequest('/api/promos', { headers: { 'auth-token': token } }),
        apiRequest('/api/newsletter', { headers: { 'auth-token': token } }),
      ]);
      setPromos(Array.isArray(promoData.promoCodes) ? promoData.promoCodes : []);
      setSubscribers(
        Array.isArray(subData.subscribers) ? subData.subscribers : []
      );
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    }
  }, [token]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleCreatePromo = async (e) => {
    e.preventDefault();
    setFeedback({ type: '', message: '' });
    try {
      await apiRequest('/api/promos', {
        method: 'POST',
        headers: { 'auth-token': token },
        body: JSON.stringify({
          code,
          discountType,
          discountValue: Number(discountValue),
          minOrderAmount: Number(minOrderAmount || 0),
        }),
      });
      setCode('');
      setDiscountValue('');
      setMinOrderAmount('0');
      setFeedback({ type: 'success', message: 'Promo code created.' });
      await loadData();
    } catch (err) {
      setFeedback({ type: 'error', message: err.message });
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
      <div className="admin-card">
        <h3>Promo Codes</h3>
        <form className="admin-form" onSubmit={handleCreatePromo}>
          <div className="admin-row">
            <div className="admin-field">
              <label htmlFor="promo-code">Code</label>
              <input
                id="promo-code"
                type="text"
                placeholder="SAVE15"
                value={code}
                onChange={(e) => setCode(e.target.value)}
                required
              />
            </div>
            <div className="admin-field">
              <label htmlFor="promo-type">Type</label>
              <select
                id="promo-type"
                value={discountType}
                onChange={(e) => setDiscountType(e.target.value)}
              >
                <option value="percentage">Percentage (%)</option>
                <option value="fixed">Fixed ($)</option>
              </select>
            </div>
            <div className="admin-field">
              <label htmlFor="promo-val">Value</label>
              <input
                id="promo-val"
                type="number"
                min="1"
                value={discountValue}
                onChange={(e) => setDiscountValue(e.target.value)}
                required
              />
            </div>
            <div className="admin-field">
              <label htmlFor="promo-min">Min Order ($)</label>
              <input
                id="promo-min"
                type="number"
                min="0"
                value={minOrderAmount}
                onChange={(e) => setMinOrderAmount(e.target.value)}
              />
            </div>
          </div>

          {feedback.message && (
            <div className={`admin-alert ${feedback.type}`}>
              {feedback.message}
            </div>
          )}

          <button type="submit" className="admin-primary-btn">
            Create Promo Code
          </button>
        </form>

        <table className="admin-table" style={{ marginTop: '18px' }}>
          <thead>
            <tr>
              <th>Code</th>
              <th>Discount</th>
              <th>Min Order</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody>
            {promos.map((p) => (
              <tr key={p._id}>
                <td>
                  <strong>{p.code}</strong>
                </td>
                <td>
                  {p.discountType === 'percentage'
                    ? `${p.discountValue}%`
                    : `$${p.discountValue}`}
                </td>
                <td>${p.minOrderAmount}</td>
                <td>{p.isActive ? 'Active' : 'Inactive'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="admin-card">
        <h3>Newsletter Subscribers ({subscribers.length})</h3>
        {subscribers.length === 0 ? (
          <p style={{ color: '#6b7280' }}>No subscribers yet.</p>
        ) : (
          <table className="admin-table">
            <thead>
              <tr>
                <th>Email</th>
                <th>Subscribed At</th>
              </tr>
            </thead>
            <tbody>
              {subscribers.map((s) => (
                <tr key={s._id}>
                  <td>{s.email}</td>
                  <td>{new Date(s.subscribedAt).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
};

AdminMarketing.propTypes = {
  token: PropTypes.string.isRequired,
};

export default AdminMarketing;
