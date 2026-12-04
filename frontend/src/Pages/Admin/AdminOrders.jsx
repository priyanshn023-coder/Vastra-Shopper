import PropTypes from 'prop-types';
import { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../../api/client';

const ORDER_STATUSES = [
  'placed',
  'processing',
  'shipped',
  'delivered',
  'cancelled',
];

const AdminOrders = ({ token }) => {
  const [orders, setOrders] = useState([]);
  const [error, setError] = useState('');

  const fetchOrders = useCallback(async () => {
    setError('');
    try {
      const data = await apiRequest('/api/orders', {
        headers: { 'auth-token': token },
      });
      setOrders(Array.isArray(data.orders) ? data.orders : []);
    } catch (err) {
      setError(err.message);
    }
  }, [token]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleStatusChange = async (orderId, orderStatus) => {
    try {
      await apiRequest(`/api/orders/${orderId}/status`, {
        method: 'PATCH',
        headers: { 'auth-token': token },
        body: JSON.stringify({ orderStatus }),
      });
      await fetchOrders();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="admin-card">
      <h3>Orders ({orders.length})</h3>
      {error && (
        <div className="admin-alert error" style={{ marginBottom: '12px' }}>
          {error}
        </div>
      )}

      {orders.length === 0 ? (
        <p style={{ color: '#6b7280' }}>No orders placed yet.</p>
      ) : (
        <div className="admin-orders-list">
          {orders.map((order) => (
            <div className="admin-order-card" key={order._id}>
              <div>
                <p style={{ margin: '0 0 6px', fontWeight: 700 }}>
                  Order #{order._id.slice(-6).toUpperCase()}
                </p>
                {order.orderItems.map((item, idx) => (
                  <p key={idx} style={{ margin: '2px 0' }}>
                    {item.name} x {item.quantity} ({item.size || 'M'})
                  </p>
                ))}
                <p style={{ margin: '10px 0 2px', fontWeight: 600 }}>
                  {order.billingDetails?.fullName}
                </p>
                <p style={{ margin: 0, color: '#4b5563' }}>
                  {order.billingDetails?.address},{' '}
                  {order.billingDetails?.cityState}{' '}
                  {order.billingDetails?.zipCode}
                </p>
                <p style={{ margin: '2px 0 0', color: '#4b5563' }}>
                  {order.billingDetails?.phone} &bull;{' '}
                  {order.billingDetails?.email}
                </p>
              </div>

              <div>
                <p style={{ margin: '0 0 4px' }}>
                  <strong>Items:</strong> {order.orderItems.length}
                </p>
                <p style={{ margin: '0 0 4px' }}>
                  <strong>Method:</strong> {order.paymentMethod?.toUpperCase()}
                </p>
                <p style={{ margin: '0 0 4px' }}>
                  <strong>Payment:</strong> {order.paymentStatus}
                </p>
                <p style={{ margin: 0 }}>
                  <strong>Date:</strong>{' '}
                  {new Date(order.createdAt).toLocaleDateString()}
                </p>
              </div>

              <div>
                <p style={{ margin: 0, fontSize: '16px', fontWeight: 700 }}>
                  ${order.totalAmount}
                </p>
                {order.promoCode && (
                  <p style={{ margin: '4px 0 0', color: '#15803d' }}>
                    Promo: {order.promoCode} (-${order.discount})
                  </p>
                )}
              </div>

              <div>
                <select
                  value={order.orderStatus}
                  onChange={(e) =>
                    handleStatusChange(order._id, e.target.value)
                  }
                  style={{
                    width: '100%',
                    padding: '8px',
                    borderRadius: '6px',
                    border: '1px solid #d1d5db',
                    fontWeight: 600,
                    textTransform: 'capitalize',
                  }}
                >
                  {ORDER_STATUSES.map((status) => (
                    <option key={status} value={status}>
                      {status}
                    </option>
                  ))}
                </select>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

AdminOrders.propTypes = {
  token: PropTypes.string.isRequired,
};

export default AdminOrders;
