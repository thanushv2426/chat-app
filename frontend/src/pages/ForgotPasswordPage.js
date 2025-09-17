import React, { useState } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import './ForgotPasswordPage.css';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage('');
    setError('');

    // Optional: Check for password strength
    if (newPassword.length < 6) {
        setError('Password must be at least 6 characters long.');
        return;
    }

    try {
      // Call the backend endpoint
      const { data } = await axios.post('http://localhost:5000/api/users/reset-password', {
        email,
        password: newPassword,
      });

      // Handle success
      setMessage(data.message);
      // Redirect to login page after 3 seconds
      setTimeout(() => {
        navigate('/login');
      }, 3000);

    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong.');
    }
  };

  return (
    <div className="forgot-password-body">
      <div className="forgot-password-container">
        <form onSubmit={handleSubmit}>
          <h1>Reset Ur Password</h1>
          <p>Enter your account email and your new password.</p>
          
          <input
            type="email"
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />
          <input
            type="password"
            placeholder="New Password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            required
          />

          {message && <div className="success-message">{message}</div>}
          {error && <div className="error-message">{error}</div>}

          <button type="submit">Reset Password</button>
        </form>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
