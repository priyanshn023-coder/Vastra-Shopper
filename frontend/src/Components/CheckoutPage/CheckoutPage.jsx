import './CheckoutPage.css';
import { useContext, useState } from 'react';
import { ShopContext } from '../../Context/ShopContext';
import remove_icon from '../../Assets/cart_cross_icon.png';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../../api/client';

const CheckoutPage = () => {
  const {
    getTotalCartAmount,
    all_products,
    cartItems,
    promo,
    clearCart,
    removeFromCart,
  } = useContext(ShopContext);

  const [billingDetails, setBillingDetails] = useState({
    fullName: '',
    phone: '',
    email: '',
    address: '',
    cityState: '',
    zipCode: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const subtotal = getTotalCartAmount();
  const discount = Math.min(subtotal, promo.discount || 0);
  const totalAmount = Number(Math.max(0, subtotal - discount).toFixed(2));

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setBillingDetails((prevDetails) => ({ ...prevDetails, [name]: value }));
  };

  const handlePlaceOrder = async () => {
    setError('');
    const cartProducts = all_products.filter((e) => cartItems[e.id] > 0);
    if (cartProducts.length === 0) {
      setError('Your cart is empty.');
      return;
    }

    const requiredFields = [
      'fullName',
      'phone',
      'email',
      'address',
      'cityState',
      'zipCode',
    ];
    for (const field of requiredFields) {
      if (!billingDetails[field].trim()) {
        setError('Please fill in all required billing details.');
        return;
      }
    }

    setSubmitting(true);
    try {
      const payload = {
        billingDetails,
        orderItems: cartProducts.map((item) => ({
          productId: item.id,
          quantity: cartItems[item.id],
          size: 'M',
        })),
        ...(promo.code ? { promoCode: promo.code } : {}),
      };

      const data = await apiRequest('/api/orders', {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      const order = data.order;
      await clearCart();

      navigate('/order-confirmation', {
        state: {
          orderId: order._id,
          ...order.billingDetails,
          orderItems: order.orderItems,
          subtotal: order.subtotal,
          discount: order.discount,
          promoCode: order.promoCode,
          totalAmount: order.totalAmount,
        },
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <>
      <div className="checkout_container">
        <div className="billing_address-container">
          <div className="billing_address-details">
            <h2>Billing Details</h2>
            <div className="billing_address-input_feilds">
              <label htmlFor="fullName">Full Name*</label>
              <input
                type="text"
                id="fullName"
                name="fullName"
                value={billingDetails.fullName}
                onChange={handleInputChange}
                required
              />
            </div>
            <div className="contact">
              <div className="billing_address-input_feilds phone">
                <label htmlFor="phone">Phone*</label>
                <input
                  type="tel"
                  id="phone"
                  name="phone"
                  value={billingDetails.phone}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="billing_address-input_feilds email">
                <label htmlFor="email">Email*</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={billingDetails.email}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>
            <div className="billing_address-input_feilds">
              <label htmlFor="address">Address*</label>
              <input
                type="text"
                id="address"
                name="address"
                value={billingDetails.address}
                onChange={handleInputChange}
                required
              />
            </div>

            <div className="contact">
              <div className="billing_address-input_feilds city">
                <label htmlFor="cityState">City/State*</label>
                <input
                  type="text"
                  id="cityState"
                  name="cityState"
                  value={billingDetails.cityState}
                  onChange={handleInputChange}
                  required
                />
              </div>
              <div className="billing_address-input_feilds zip-code">
                <label htmlFor="zipCode">Zip Code*</label>
                <input
                  type="text"
                  id="zipCode"
                  name="zipCode"
                  value={billingDetails.zipCode}
                  onChange={handleInputChange}
                  required
                />
              </div>
            </div>
          </div>
        </div>

        <div className="checkout_order_details-container">
          <h2>Order Details</h2>
          <div className="checkout_order_details">
            {all_products.map((e) => {
              const quantity = cartItems[e.id];

              if (quantity > 0) {
                return (
                  <div key={e.id}>
                    <div className="checkout_order_details-item">
                      <img
                        src={e.image}
                        alt=""
                        className="cartIcon-product_image"
                      />
                      <p>{e.name}</p>
                      <div className="checkout_order_details-price">
                        <p>{quantity}</p>
                        <img
                          className="cross_icon"
                          src={remove_icon}
                          alt=""
                          onClick={() => removeFromCart(e.id)}
                          style={{ cursor: 'pointer' }}
                        />
                        <p>${e.new_price}</p>
                      </div>
                    </div>
                    <hr />
                  </div>
                );
              }
              return null;
            })}
          </div>
          <div className="checkout_order_price-box">
            <div className="cart_items-total checkout_order_price">
              <div>
                <div className="cart_items-total_items">
                  <p>Subtotal</p>
                  <p>${subtotal}</p>
                </div>
                <hr />

                {discount > 0 && (
                  <>
                    <div className="cart_items-total_items">
                      <p>Discount ({promo.code})</p>
                      <p>-${discount}</p>
                    </div>
                    <hr />
                  </>
                )}

                <div className="cart_items-total_items">
                  <p>Shipping Fee</p>
                  <p>Free</p>
                </div>
                <hr />

                <div className="cart_items-total_items">
                  <h3>Total</h3>
                  <h3>${totalAmount}</h3>
                </div>
              </div>

              {error && (
                <p style={{ color: '#ff4141', marginBottom: '10px' }}>{error}</p>
              )}

              <button onClick={handlePlaceOrder} disabled={submitting}>
                {submitting ? 'PLACING ORDER...' : 'PLACE ORDER'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default CheckoutPage;
