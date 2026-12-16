import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api';
import { GraduationCap, AlertCircle, RefreshCw } from 'lucide-react';

function Login() {
  const [isRegister, setIsRegister] = useState(false);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('admin');
  const [phone, setPhone] = useState('');
  const [className, setClassName] = useState('');
  const [rollNumber, setRollNumber] = useState('');

  const [alreadyLoggedIn, setAlreadyLoggedIn] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async (forceLogin = false) => {
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await API.post('/auth/login', {
        email,
        password,
        force: forceLogin
      });
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data));
      navigate('/dashboard');
    } catch (err) {
      if (err.response?.data?.alreadyLoggedIn) {
        setAlreadyLoggedIn(true);
      }
      setError(err.response?.data?.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegister = async () => {
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      const response = await API.post('/auth/register', {
        name,
        email,
        password,
        role,
        phone,
        className,
        rollNumber
      });
      localStorage.setItem('token', response.data.token);
      localStorage.setItem('user', JSON.stringify(response.data));
      setSuccess('Account created successfully! Redirecting...');
      setTimeout(() => {
        navigate('/dashboard');
      }, 600);
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (isRegister) {
      handleRegister();
    } else {
      handleLogin(false);
    }
  };

  const toggleMode = () => {
    setIsRegister(!isRegister);
    setError('');
    setSuccess('');
    setAlreadyLoggedIn(false);
  };

  return (
    <div className="login-wrapper">
      <div className="login-card">
        <div className="login-header">
          <div className="login-icon">
            <GraduationCap size={28} />
          </div>
          <h2 className="login-title">
            {isRegister ? 'Register Account' : 'Coaching Portal Login'}
          </h2>
          <p className="login-subtitle">
            {isRegister
              ? 'Create your Admin, Teacher, or Student account'
              : 'Sign in to access your dashboard'}
          </p>
        </div>

        {error && (
          <div className="alert alert-danger" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertCircle size={16} />
            <span>{error}</span>
          </div>
        )}

        {alreadyLoggedIn && (
          <div style={{ marginBottom: '14px' }}>
            <button
              type="button"
              onClick={() => handleLogin(true)}
              className="btn btn-warning"
              style={{ width: '100%', justifyContent: 'center' }}
              disabled={loading}
            >
              <RefreshCw size={14} /> Force Sign In & Clear Other Session
            </button>
          </div>
        )}

        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit}>
          {isRegister && (
            <>
              <div className="form-group">
                <label className="form-label">Full Name *</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter your real full name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Account Role *</label>
                <select
                  className="form-control"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                  required
                >
                  <option value="admin">Admin</option>
                  <option value="teacher">Teacher</option>
                  <option value="student">Student</option>
                </select>
              </div>

              {role === 'student' && (
                <div className="form-row">
                  <div className="form-group">
                    <label className="form-label">Class</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. Class 10"
                      value={className}
                      onChange={(e) => setClassName(e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label">Roll Number</label>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="e.g. 101"
                      value={rollNumber}
                      onChange={(e) => setRollNumber(e.target.value)}
                    />
                  </div>
                </div>
              )}

              <div className="form-group">
                <label className="form-label">Phone Number</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="Enter mobile number"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                />
              </div>
            </>
          )}

          <div className="form-group">
            <label className="form-label">Email Address *</label>
            <input
              type="email"
              className="form-control"
              placeholder="e.g. user@gmail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Password *</label>
            <input
              type="password"
              className="form-control"
              placeholder="Enter your password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center', marginTop: '12px' }}
            disabled={loading}
          >
            {loading ? 'Please wait...' : isRegister ? 'Register & Continue' : 'Sign In'}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '18px', fontSize: '13px', color: '#64748b' }}>
          {isRegister ? (
            <div>
              Already have an account?{' '}
              <button
                type="button"
                onClick={toggleMode}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#2563eb',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Sign In
              </button>
            </div>
          ) : (
            <div>
              Need an account?{' '}
              <button
                type="button"
                onClick={toggleMode}
                style={{
                  background: 'none',
                  border: 'none',
                  color: '#2563eb',
                  fontWeight: 600,
                  cursor: 'pointer'
                }}
              >
                Register Here
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Login;
