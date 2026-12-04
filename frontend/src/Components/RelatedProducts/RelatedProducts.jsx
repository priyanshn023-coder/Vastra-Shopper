import './RelatedProducts.css';
import PropTypes from 'prop-types';
import { useEffect, useState } from 'react';
import Items from '../Items/Items';
import { apiRequest } from '../../api/client';

const RelatedProducts = ({ productId }) => {
  const [related, setRelated] = useState([]);

  useEffect(() => {
    if (!productId) return;
    apiRequest(`/api/products/${productId}/related`)
      .then((data) => {
        if (Array.isArray(data?.products)) setRelated(data.products);
      })
      .catch(() => {
        setRelated([]);
      });
  }, [productId]);

  return (
    <div className="related_products">
      <h1>Related Products</h1>
      <hr />
      <div className="related_products-items">
        {related.map((item) => (
          <Items
            key={item.id}
            id={item.id}
            image={item.image}
            name={item.name}
            new_price={item.new_price}
            old_price={item.old_price}
          />
        ))}
      </div>
    </div>
  );
};

RelatedProducts.propTypes = {
  productId: PropTypes.oneOfType([PropTypes.string, PropTypes.number]),
};

export default RelatedProducts;
