import './NewCollections.css';
import { useEffect, useState } from 'react';
import Items from '../Items/Items';
import { apiRequest } from '../../api/client';

const NewCollections = () => {
  const [newCollection, setNewCollection] = useState([]);

  useEffect(() => {
    apiRequest('/newcollections')
      .then((data) => {
        if (Array.isArray(data)) setNewCollection(data);
      })
      .catch(() => {
        setNewCollection([]);
      });
  }, []);

  return (
    <div className="new-collections">
      <h1>New Collections</h1>
      <hr />
      <div className="collections">
        {newCollection.map((item) => (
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

export default NewCollections;
