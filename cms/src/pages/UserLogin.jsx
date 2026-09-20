import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { Link } from 'react-router-dom';

const UserLogin = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState('');

  const handleSubmit = async (event) => {
    event.preventDefault();
    setErr('');
    setLoading(true);
    try {
      await login(username, password, 'user');
      navigate('/student/library');
    } catch (error) {
      setErr(error.message || 'Login failed. Please check your credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="user-login-container">
      <div className="user-login-card">
        <div className="login-header">
          <div className="login-logo">📚</div>
          <h1 className="login-title">AP Fisheries Library</h1>
          <p className="login-subtitle">Sign in to browse and borrow publications</p>
        </div>
        {err && <div className="user-login-error">{err}</div>}
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label htmlFor="user-username">Username</label>
            <input id="user-username" className="form-control" value={username} onChange={(e) => setUsername(e.target.value)} required autoFocus />
          </div>
          <div className="form-group" style={{ marginBottom: '2rem' }}>
            <label htmlFor="user-password">Password</label>
            <input id="user-password" type="password" className="form-control" value={password} onChange={(e) => setPassword(e.target.value)} required />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%' }} disabled={loading}>
            {loading ? 'Signing In...' : 'Open Library'}
          </button>
        </form>
        <p className="user-login-help">
          New student? <Link to="/user/request-access">Request access</Link>
        </p>
      </div>
    </div>
  );
};

export default UserLogin;
