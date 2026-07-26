import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../services/api';
// @ts-ignore
import '../styles/RegisterPage.css';

export const RegisterPage: React.FC = () => {
  const navigate = useNavigate();

  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    try {
      await api.post('register/', {
        username,
        email,
        password,
      });

      alert('Registration Successful! Please login.');
      navigate('/');
    } catch (err: any) {
      console.error('Registration failed', err);

      const errorMsg =
        err.response?.data?.username?.[0] ||
        err.response?.data?.email?.[0] ||
        err.response?.data?.password?.[0] ||
        err.response?.data?.detail ||
        'Registration failed. Please check your details.';

      setError(errorMsg);
    }
  };

  return (
    <div className="register-container">
      <div className="register-card">
        <h2 className="register-title">Register</h2>

        {error && <p className="register-error">{error}</p>}

        <form onSubmit={handleSubmit} className="register-form">
          <input
            type="text"
            placeholder="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            required
            className="register-input"
          />

          <input
            type="email"
            placeholder="Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="register-input"
          />

          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="register-input"
          />

          <button type="submit" className="register-button">
            Register
          </button>
        </form>

        <p className="register-footer-text">
          Already have an account?{' '}
          <span
            onClick={() => navigate('/')}
            className="register-link"
          >
            Login
          </span>
        </p>
      </div>
    </div>
  );
};