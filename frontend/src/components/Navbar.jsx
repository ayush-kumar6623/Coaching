import React from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../api';
import { LogOut, User } from 'lucide-react';

function Navbar() {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const handleLogout = async () => {
    try {
      await API.post('/auth/logout');
    } catch (err) {
    } finally {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      navigate('/login');
    }
  };

  const todayDate = new Date().toLocaleDateString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric'
  });

  return (
    <header className="navbar">
      <div className="navbar-left">
        <span className="navbar-page-title">Coaching System</span>
        <span style={{ fontSize: '13px', color: '#64748b' }}>📅 {todayDate}</span>
      </div>

      <div className="navbar-right">
        <div className="user-badge">
          <User size={16} color="#64748b" />
          <span style={{ fontSize: '14px', fontWeight: 600, color: '#0f172a' }}>
            {user.name || 'User'}
          </span>
          <span className={`user-role-tag ${user.role || 'user'}`}>
            {user.role || 'user'}
          </span>
        </div>

        <button onClick={handleLogout} className="btn-logout" title="Sign Out">
          <LogOut size={14} />
          Logout
        </button>
      </div>
    </header>
  );
}

export default Navbar;
