import './Popular.css';
import { useEffect, useState } from 'react';
import Items from '../Items/Items';
import { apiRequest } from '../../api/client';

const Popular = () => {
  const [popularProducts, setPopularProducts] = useState([]);

  useEffect(() => {
    apiRequest('/popularinwomen')
      .then((data) => {
        if (Array.isArray(data)) setPopularProducts(data);
      })
      .catch(() => {
        setPopularProducts([]);
      });
  }, []);

  return (
    <div className="popular">
      <h1>POPULAR IN WOMEN</h1>
      <hr />
      <div className="popular-items">
        {popularProducts.map((product) => (
          <Items
            key={product.id}
            id={product.id}
            image={product.image}
            name={product.name}
            new_price={product.new_price}
            old_price={product.old_price}
          />
        ))}
      </div>
    </div>
  );
};

export default Popular;
