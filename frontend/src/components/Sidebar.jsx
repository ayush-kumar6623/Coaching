import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  UserPlus,
  CalendarCheck,
  Layers,
  BarChart3,
  UserCheck
} from 'lucide-react';

function Sidebar() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const role = user.role || 'teacher';

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <div className="sidebar-brand-icon">🎓</div>
        <div>
          <div className="sidebar-title">Coaching Portal</div>
          <div className="sidebar-subtitle" style={{ textTransform: 'capitalize' }}>
            {role} Workspace
          </div>
        </div>
      </div>

      <nav className="sidebar-nav">
        <NavLink
          to="/dashboard"
          className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
        >
          <LayoutDashboard size={18} />
          <span>Dashboard</span>
        </NavLink>

        {role === 'student' ? (
          <NavLink
            to="/my-attendance"
            className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
          >
            <CalendarCheck size={18} />
            <span>My Attendance</span>
          </NavLink>
        ) : (
          <>
            <NavLink
              to="/attendance"
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <CalendarCheck size={18} />
              <span>Attendance</span>
            </NavLink>

            <NavLink
              to="/students"
              end
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <Users size={18} />
              <span>Students</span>
            </NavLink>

            {role === 'admin' && (
              <NavLink
                to="/students/add"
                className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
              >
                <UserPlus size={18} />
                <span>Add Student</span>
              </NavLink>
            )}

            <NavLink
              to="/batches"
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <Layers size={18} />
              <span>Batches</span>
            </NavLink>

            <NavLink
              to="/reports"
              className={({ isActive }) => `sidebar-link ${isActive ? 'active' : ''}`}
            >
              <BarChart3 size={18} />
              <span>Reports & CSV</span>
            </NavLink>
          </>
        )}
      </nav>
    </aside>
  );
}

export default Sidebar;
