import './NewsLetter.css';
import { useState } from 'react';
import { apiRequest } from '../../api/client';

const NewsLetter = () => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState({ type: '', message: '' });

  const handleSubscribe = async () => {
    setStatus({ type: '', message: '' });
    try {
      const data = await apiRequest('/subscribe', {
        method: 'POST',
        body: JSON.stringify({ email }),
      });
      setStatus({ type: 'success', message: data.message });
      setEmail('');
    } catch (err) {
      setStatus({ type: 'error', message: err.message });
    }
  };

  return (
    <div className="newsletter">
      <h1>Get Exclusive Offers On Your Email</h1>
      <p>Subscribe to our newsletter and stay updated</p>
      <div>
        <input
          type="email"
          placeholder="Enter Your Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <button onClick={handleSubscribe}>Subscribe</button>
      </div>
      {status.message && (
        <p
          style={{
            color: status.type === 'error' ? '#ff4141' : 'green',
            fontSize: '15px',
          }}
        >
          {status.message}
        </p>
      )}
    </div>
  );
};

export default NewsLetter;
