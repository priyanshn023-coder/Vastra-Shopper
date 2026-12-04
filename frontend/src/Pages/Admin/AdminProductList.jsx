import PropTypes from 'prop-types';
import { useCallback, useEffect, useState } from 'react';
import { apiRequest } from '../../api/client';

const AdminProductList = ({ token, onProductChanged }) => {
  const [products, setProducts] = useState([]);
  const [filterCategory, setFilterCategory] = useState('all');
  const [error, setError] = useState('');

  const fetchProducts = useCallback(async () => {
    setError('');
    try {
      const query =
        filterCategory !== 'all' ? `?category=${filterCategory}` : '';
      const data = await apiRequest(`/allproducts${query}`);
      setProducts(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.message);
    }
  }, [filterCategory]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleDelete = async (id) => {
    setError('');
    try {
      await apiRequest(`/api/products/${id}`, {
        method: 'DELETE',
        headers: { 'auth-token': token },
      });
      await fetchProducts();
      if (onProductChanged) await onProductChanged();
    } catch (err) {
      setError(err.message);
    }
  };

  return (
    <div className="admin-card">
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          marginBottom: '16px',
          gap: '12px',
          flexWrap: 'wrap',
        }}
      >
        <h3 style={{ margin: 0 }}>All Products ({products.length})</h3>
        <select
          value={filterCategory}
          onChange={(e) => setFilterCategory(e.target.value)}
          style={{ padding: '7px 12px', borderRadius: '6px', border: '1px solid #d1d5db' }}
        >
          <option value="all">All Categories</option>
          <option value="women">Women</option>
          <option value="men">Men</option>
          <option value="kid">Kids</option>
        </select>
      </div>

      {error && (
        <div className="admin-alert error" style={{ marginBottom: '12px' }}>
          {error}
        </div>
      )}

      <div style={{ overflowX: 'auto' }}>
        <table className="admin-table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Image</th>
              <th>Name</th>
              <th>Category</th>
              <th>Old Price</th>
              <th>New Price</th>
              <th>Stock</th>
              <th>Remove</th>
            </tr>
          </thead>
          <tbody>
            {products.map((item) => (
              <tr key={item.id}>
                <td>#{item.id}</td>
                <td>
                  <img className="admin-thumb" src={item.image} alt={item.name} />
                </td>
                <td>{item.name}</td>
                <td style={{ textTransform: 'capitalize' }}>{item.category}</td>
                <td>${item.old_price}</td>
                <td>${item.new_price}</td>
                <td>{item.stock}</td>
                <td>
                  <button
                    type="button"
                    className="admin-delete-btn"
                    onClick={() => handleDelete(item.id)}
                  >
                    X
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

AdminProductList.propTypes = {
  token: PropTypes.string.isRequired,
  onProductChanged: PropTypes.func,
};

export default AdminProductList;
