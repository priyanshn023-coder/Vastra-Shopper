import PropTypes from 'prop-types';
import { createContext, useCallback, useEffect, useState } from 'react';
import { apiRequest, getAuthToken } from '../api/client';

export const ShopContext = createContext(null);

const ShopContextProvider = ({ children }) => {
  const [allProducts, setAllProducts] = useState([]);
  const [cartItems, setCartItems] = useState({});
  const [promo, setPromo] = useState({ code: '', discount: 0 });
  const [isAuthenticated, setIsAuthenticated] = useState(Boolean(getAuthToken()));

  const loadCart = useCallback(async () => {
    if (!getAuthToken()) {
      setCartItems({});
      setIsAuthenticated(false);
      return;
    }
    setIsAuthenticated(true);
    try {
      const data = await apiRequest('/getcart', { method: 'POST' });
      setCartItems(data && typeof data === 'object' ? data : {});
    } catch {
      setCartItems({});
    }
  }, []);

  const loadProducts = useCallback(async () => {
    try {
      const data = await apiRequest('/allproducts');
      if (Array.isArray(data)) setAllProducts(data);
    } catch {
      setAllProducts([]);
    }
  }, []);

  useEffect(() => {
    loadProducts();
    loadCart();
  }, [loadProducts, loadCart]);

  const addToCart = async (itemId) => {
    setCartItems((prev) => ({
      ...prev,
      [itemId]: (prev[itemId] || 0) + 1,
    }));

    if (getAuthToken()) {
      try {
        await apiRequest('/addtocart', {
          method: 'POST',
          body: JSON.stringify({ itemId }),
        });
      } catch {
        // Keep optimistic state if network temporarily fails
      }
    }
  };

  const removeFromCart = async (itemId) => {
    setCartItems((prev) => {
      const next = { ...prev };
      const current = next[itemId] || 0;
      if (current <= 1) {
        delete next[itemId];
      } else {
        next[itemId] = current - 1;
      }
      return next;
    });

    if (getAuthToken()) {
      try {
        await apiRequest('/removefromcart', {
          method: 'POST',
          body: JSON.stringify({ itemId }),
        });
      } catch {
        // Ignore error on optimistic decrement
      }
    }
  };

  const clearCart = async () => {
    setCartItems({});
    setPromo({ code: '', discount: 0 });
    if (getAuthToken()) {
      try {
        await apiRequest('/api/cart', { method: 'DELETE' });
      } catch {
        // Ignore if already cleared server-side
      }
    }
  };

  const logout = () => {
    localStorage.removeItem('auth-token');
    setIsAuthenticated(false);
    setCartItems({});
    setPromo({ code: '', discount: 0 });
  };

  const onAuthSuccess = async (token) => {
    localStorage.setItem('auth-token', token);
    setIsAuthenticated(true);
    await loadCart();
  };

  const getTotalCartAmount = () => {
    let totalAmount = 0;
    for (const item in cartItems) {
      if (cartItems[item] > 0) {
        const itemInfo = allProducts.find(
          (product) => product.id === Number(item)
        );
        if (itemInfo) {
          totalAmount += itemInfo.new_price * cartItems[item];
        }
      }
    }
    return Number(totalAmount.toFixed(2));
  };

  const getTotalCartItems = () => {
    let totalItems = 0;
    for (const item in cartItems) {
      if (cartItems[item] > 0) {
        totalItems += cartItems[item];
      }
    }
    return totalItems;
  };

  const contextValue = {
    all_products: allProducts,
    cartItems,
    promo,
    setPromo,
    isAuthenticated,
    addToCart,
    removeFromCart,
    clearCart,
    logout,
    onAuthSuccess,
    refreshProducts: loadProducts,
    getTotalCartAmount,
    getTotalCartItems,
  };

  return (
    <ShopContext.Provider value={contextValue}>{children}</ShopContext.Provider>
  );
};

ShopContextProvider.propTypes = {
  children: PropTypes.node.isRequired,
};

export default ShopContextProvider;
