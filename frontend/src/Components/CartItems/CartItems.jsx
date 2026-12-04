import './CartItems.css';
import { useContext, useState } from 'react';
import { ShopContext } from '../../Context/ShopContext';
import remove_icon from '../../Assets/cart_cross_icon.png';
import { Link } from 'react-router-dom';
import { apiRequest } from '../../api/client';

const CartItems = () => {
  const {
    getTotalCartAmount,
    all_products,
    cartItems,
    removeFromCart,
    promo,
    setPromo,
  } = useContext(ShopContext);

  const [promoInput, setPromoInput] = useState(promo.code || '');
  const [promoMessage, setPromoMessage] = useState('');
  const [promoError, setPromoError] = useState('');

  const subtotal = getTotalCartAmount();
  const discount = Math.min(subtotal, promo.discount || 0);
  const finalTotal = Number(Math.max(0, subtotal - discount).toFixed(2));

  const handleApplyPromo = async () => {
    setPromoMessage('');
    setPromoError('');
    if (!promoInput.trim()) {
      setPromo({ code: '', discount: 0 });
      return;
    }

    try {
      const data = await apiRequest('/applypromo', {
        method: 'POST',
        body: JSON.stringify({ code: promoInput.trim(), subtotal }),
      });
      setPromo({ code: data.code, discount: data.discount });
      setPromoMessage(`Promo "${data.code}" applied (-$${data.discount})`);
    } catch (err) {
      setPromo({ code: '', discount: 0 });
      setPromoError(err.message);
    }
  };

  return (
    <div className="cart_items">
      <div className="cart_items-format_main">
        <p>Products</p>
        <p>Title</p>
        <p>Price</p>
        <p>Quantity</p>
        <p>Total</p>
        <p>Remove</p>
      </div>

      <hr />

      {all_products.map((e) => {
        if (cartItems[e.id] > 0) {
          return (
            <div key={e.id}>
              <div className="cart_items-format cart_items-format_main">
                <img src={e.image} alt="" className="cartIcon-product_image" />
                <p>{e.name}</p>
                <p>${e.new_price}</p>
                <button className="cart_items-quantity_btn">
                  {cartItems[e.id]}
                </button>
                <p>${e.new_price * cartItems[e.id]}</p>
                <img
                  className="cartIcon-remove_icon"
                  src={remove_icon}
                  onClick={() => {
                    removeFromCart(e.id);
                  }}
                  alt=""
                />
              </div>
              <hr />
            </div>
          );
        }
        return null;
      })}

      <div className="cart_items-down">
        <div className="cart_items-total">
          <h1>Cart Total</h1>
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
              <h3>${finalTotal}</h3>
            </div>
          </div>
          <Link to="/checkout">
            <button> PROCEED TO CHECKOUT</button>
          </Link>
        </div>

        <div className="cart_items-promocode">
          <p>If you have a promo code, Enter it here (try SHOPPER10 or WELCOME20)</p>
          <div className="cart_items-promocode-box">
            <input
              type="text"
              placeholder="promo code"
              value={promoInput}
              onChange={(e) => setPromoInput(e.target.value)}
            />
            <button onClick={handleApplyPromo}>Submit</button>
          </div>
          {promoMessage && (
            <p style={{ color: 'green', marginTop: '8px' }}>{promoMessage}</p>
          )}
          {promoError && (
            <p style={{ color: '#ff4141', marginTop: '8px' }}>{promoError}</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default CartItems;
