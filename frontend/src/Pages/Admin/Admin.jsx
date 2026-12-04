import './Admin.css';
import { useContext, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import logo from '../../Assets/logo.png';
import { apiRequest } from '../../api/client';
import { ShopContext } from '../../Context/ShopContext';
import AdminLogin from './AdminLogin';
import AdminAddProduct from './AdminAddProduct';
import AdminProductList from './AdminProductList';
import AdminOrders from './AdminOrders';
import AdminMarketing from './AdminMarketing';

const ADMIN_TOKEN_KEY = 'admin-token';

const Admin = () => {
  const { refreshProducts } = useContext(ShopContext);
  const [token, setToken] = useState(
    () => localStorage.getItem(ADMIN_TOKEN_KEY) || ''
  );
  const [adminUser, setAdminUser] = useState(null);
  const [verifying, setVerifying] = useState(Boolean(token));
  const [activeTab, setActiveTab] = useState('list');

  useEffect(() => {
    if (!token) {
      setAdminUser(null);
      setVerifying(false);
      return;
    }

    setVerifying(true);
    apiRequest('/api/auth/me', { headers: { 'auth-token': token } })
      .then((data) => {
        if (data?.user?.role === 'admin') {
          setAdminUser(data.user);
        } else {
          localStorage.removeItem(ADMIN_TOKEN_KEY);
          setToken('');
        }
      })
      .catch(() => {
        localStorage.removeItem(ADMIN_TOKEN_KEY);
        setToken('');
      })
      .finally(() => setVerifying(false));
  }, [token]);

  const handleLoginSuccess = (newToken, user) => {
    localStorage.setItem(ADMIN_TOKEN_KEY, newToken);
    setToken(newToken);
    setAdminUser(user);
  };

  const handleLogout = () => {
    localStorage.removeItem(ADMIN_TOKEN_KEY);
    setToken('');
    setAdminUser(null);
  };

  if (verifying) {
    return (
      <div className="admin-login-wrap">
        <div className="admin-login-card" style={{ textAlign: 'center' }}>
          Verifying admin session...
        </div>
      </div>
    );
  }

  if (!token || !adminUser) {
    return <AdminLogin onLoginSuccess={handleLoginSuccess} />;
  }

  return (
    <div className="admin-shell">
      <header className="admin-navbar">
        <div className="admin-brand">
          <img src={logo} alt="Shopper" />
          <h2>SHOPPER</h2>
          <span className="admin-badge">Admin Panel</span>
        </div>

        <div className="admin-nav-actions">
          <Link to="/" className="admin-store-link">
            View Store
          </Link>
          <button
            type="button"
            className="admin-logout-btn"
            onClick={handleLogout}
          >
            Logout
          </button>
        </div>
      </header>

      <div className="admin-body">
        <aside className="admin-sidebar">
          <button
            type="button"
            className={`admin-sidebar-btn ${activeTab === 'add' ? 'active' : ''}`}
            onClick={() => setActiveTab('add')}
          >
            + Add Product
          </button>
          <button
            type="button"
            className={`admin-sidebar-btn ${activeTab === 'list' ? 'active' : ''}`}
            onClick={() => setActiveTab('list')}
          >
            Product List
          </button>
          <button
            type="button"
            className={`admin-sidebar-btn ${activeTab === 'orders' ? 'active' : ''}`}
            onClick={() => setActiveTab('orders')}
          >
            Orders
          </button>
          <button
            type="button"
            className={`admin-sidebar-btn ${activeTab === 'marketing' ? 'active' : ''}`}
            onClick={() => setActiveTab('marketing')}
          >
            Promos & Newsletter
          </button>
        </aside>

        <main className="admin-content">
          {activeTab === 'add' && (
            <AdminAddProduct token={token} onProductAdded={refreshProducts} />
          )}
          {activeTab === 'list' && (
            <AdminProductList
              token={token}
              onProductChanged={refreshProducts}
            />
          )}
          {activeTab === 'orders' && <AdminOrders token={token} />}
          {activeTab === 'marketing' && <AdminMarketing token={token} />}
        </main>
      </div>
    </div>
  );
};

export default Admin;
