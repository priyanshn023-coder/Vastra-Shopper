import './CSS/LoginSignup.css';
import { useContext, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { apiRequest } from '../api/client';
import { ShopContext } from '../Context/ShopContext';

const LoginSignup = () => {
  const [state, setState] = useState('Sign Up');
  const [formData, setFormData] = useState({
    username: '',
    email: '',
    password: '',
  });
  const [agreed, setAgreed] = useState(false);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const navigate = useNavigate();
  const { onAuthSuccess } = useContext(ShopContext);

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async () => {
    setError('');
    if (state === 'Sign Up' && !agreed) {
      setError('Please agree to the Terms and Privacy Policy');
      return;
    }

    setLoading(true);
    try {
      const endpoint = state === 'Login' ? '/login' : '/signup';
      const payload =
        state === 'Login'
          ? { email: formData.email, password: formData.password }
          : {
              username: formData.username,
              email: formData.email,
              password: formData.password,
            };

      const data = await apiRequest(endpoint, {
        method: 'POST',
        body: JSON.stringify(payload),
      });

      if (data.success && data.token) {
        await onAuthSuccess(data.token);
        navigate('/');
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login_signup">
      <div className="login_signup-container">
        <h1>{state}</h1>
        <div className="login_signup-feilds">
          {state === 'Sign Up' && (
            <input
              name="username"
              value={formData.username}
              onChange={handleChange}
              type="text"
              placeholder="Your Name"
            />
          )}
          <input
            name="email"
            value={formData.email}
            onChange={handleChange}
            type="email"
            placeholder="Email Address"
          />
          <input
            name="password"
            value={formData.password}
            onChange={handleChange}
            type="password"
            placeholder="Password"
          />
          {error && (
            <p style={{ color: '#ff4141', fontSize: '14px', margin: 0 }}>
              {error}
            </p>
          )}
          <button onClick={handleSubmit} disabled={loading}>
            {loading ? 'Please wait...' : 'Continue'}
          </button>
        </div>

        {state === 'Sign Up' ? (
          <p className="login_signup-login">
            Already have an account?{' '}
            <span
              onClick={() => {
                setError('');
                setState('Login');
              }}
            >
              Login here
            </span>
          </p>
        ) : (
          <p className="login_signup-login">
            Create an account?{' '}
            <span
              onClick={() => {
                setError('');
                setState('Sign Up');
              }}
            >
              Click here
            </span>
          </p>
        )}

        {state === 'Sign Up' && (
          <div className="login_signup-agree">
            <input
              type="checkbox"
              checked={agreed}
              onChange={(e) => setAgreed(e.target.checked)}
            />
            <p>I agree to the Terms and Privacy Policy</p>
          </div>
        )}
      </div>
    </div>
  );
};

export default LoginSignup;
