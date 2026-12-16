import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api';
import {
  Users,
  CheckCircle,
  XCircle,
  Clock,
  Layers,
  Percent,
  Play,
  MessageSquare,
  CalendarCheck,
  Award
} from 'lucide-react';

function Dashboard() {
  const user = JSON.parse(localStorage.getItem('user') || '{}');
  const role = user.role || 'teacher';

  const [data, setData] = useState(null);
  const [studentData, setStudentData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [triggeringCheck, setTriggeringCheck] = useState(false);
  const [checkResult, setCheckResult] = useState('');

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      if (role === 'student') {
        const res = await API.get('/attendance/my-attendance');
        setStudentData(res.data);
      } else {
        const res = await API.get('/attendance/dashboard-summary');
        setData(res.data);
      }
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, [role]);

  const handleRunAutoCheck = async () => {
    setTriggeringCheck(true);
    setCheckResult('');
    try {
      const res = await API.post('/attendance/run-auto-check', { force: true });
      setCheckResult(
        `Auto-check completed: Sent ${res.data.notificationsSent} WhatsApp alert(s), auto-marked ${res.data.studentsMarkedAbsent} absent.`
      );
      fetchDashboardData();
    } catch (err) {
      setCheckResult('Error running auto check: ' + (err.response?.data?.message || err.message));
    } finally {
      setTriggeringCheck(false);
    }
  };

  if (loading) {
    return <div style={{ padding: '24px', textAlign: 'center' }}>Loading dashboard...</div>;
  }

  if (role === 'student') {
    return (
      <div>
        <div style={{ marginBottom: '24px' }}>
          <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#0f172a' }}>
            Student Dashboard
          </h1>
          <p style={{ fontSize: '14px', color: '#64748b', marginTop: '4px' }}>
            Welcome back, <strong>{user.name}</strong>! Here is your current attendance standing.
          </p>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-title">Attendance Rate</div>
            <div
              className="stat-value"
              style={{
                color: (studentData?.stats?.attendancePercentage || 0) >= 75 ? '#10b981' : '#ef4444'
              }}
            >
              {studentData?.stats?.attendancePercentage || 0}%
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-title">Total Eligible Classes</div>
            <div className="stat-value" style={{ color: '#2563eb' }}>
              {studentData?.stats?.totalClasses || 0}
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-title">Present Days</div>
            <div className="stat-value" style={{ color: '#10b981' }}>
              {studentData?.stats?.presentDays || 0}
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-title">Absent Days</div>
            <div className="stat-value" style={{ color: '#ef4444' }}>
              {studentData?.stats?.absentDays || 0}
            </div>
          </div>

          <div className="stat-card">
            <div className="stat-title">Late Days</div>
            <div className="stat-value" style={{ color: '#f59e0b' }}>
              {studentData?.stats?.lateDays || 0}
            </div>
          </div>
        </div>

        {studentData?.student?.batch && (
          <div className="card" style={{ marginBottom: '24px' }}>
            <div className="card-header">
              <h3 className="card-title">Enrolled Batch Details</h3>
            </div>
            <div style={{ fontSize: '14px', display: 'flex', gap: '24px', flexWrap: 'wrap' }}>
              <div><strong>Batch Name:</strong> {studentData.student.batch.batchName}</div>
              <div><strong>Class:</strong> {studentData.student.className}</div>
              <div><strong>Timing:</strong> {studentData.student.batch.startTime}</div>
              <div><strong>Cutoff:</strong> {studentData.student.batch.cutoffTime}</div>
            </div>
          </div>
        )}

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">My Recent Attendance Records</h3>
          </div>
          <div className="table-container">
            {studentData?.attendanceHistory && studentData.attendanceHistory.length > 0 ? (
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Attendance Status</th>
                    <th>Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  {studentData.attendanceHistory.map((rec) => (
                    <tr key={rec._id}>
                      <td><strong>📅 {rec.date}</strong></td>
                      <td>
                        <span className={`badge badge-${rec.status.toLowerCase()}`}>
                          {rec.status}
                        </span>
                      </td>
                      <td style={{ fontSize: '12px', color: '#64748b' }}>{rec.remarks || '-'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
                No attendance sessions recorded yet.
              </p>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#0f172a' }}>
            {role === 'admin' ? 'Admin Dashboard' : 'Teacher Dashboard'}
          </h1>
          <p style={{ fontSize: '14px', color: '#64748b', marginTop: '4px' }}>
            Welcome back, <strong>{user.name}</strong>! Coaching attendance management center.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button
            onClick={handleRunAutoCheck}
            disabled={triggeringCheck}
            className="btn btn-warning"
          >
            <Play size={16} />
            {triggeringCheck ? 'Checking...' : 'Run Cutoff Check'}
          </button>
          <Link to="/attendance" className="btn btn-primary">
            <CalendarCheck size={16} /> Take Attendance
          </Link>
        </div>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {checkResult && <div className="alert alert-info">{checkResult}</div>}

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-title">Total Active Students</div>
          <div className="stat-value" style={{ color: '#2563eb' }}>
            {data?.totalStudents || 0}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-title">Present Today</div>
          <div className="stat-value" style={{ color: '#10b981' }}>
            {data?.presentToday || 0}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-title">Absent Today</div>
          <div className="stat-value" style={{ color: '#ef4444' }}>
            {data?.absentToday || 0}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-title">Late Today</div>
          <div className="stat-value" style={{ color: '#f59e0b' }}>
            {data?.lateToday || 0}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-title">Total Batches</div>
          <div className="stat-value" style={{ color: '#6366f1' }}>
            {data?.totalBatches || 0}
          </div>
        </div>

        {role === 'admin' && (
          <div className="stat-card">
            <div className="stat-title">Registered Teachers</div>
            <div className="stat-value" style={{ color: '#0d9488' }}>
              {data?.totalTeachers || 0}
            </div>
          </div>
        )}
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(360px, 1fr))', gap: '20px' }}>
        <div className="card">
          <div className="card-header">
            <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MessageSquare size={18} color="#2563eb" />
              Recent Parent Responses
            </h3>
            <span style={{ fontSize: '12px', color: '#64748b' }}>
              {data?.recentParentResponses?.length || 0} received
            </span>
          </div>

          <div className="table-container">
            {data?.recentParentResponses && data.recentParentResponses.length > 0 ? (
              <table>
                <thead>
                  <tr>
                    <th>Student</th>
                    <th>Response</th>
                    <th>ETA</th>
                    <th>Note</th>
                  </tr>
                </thead>
                <tbody>
                  {data.recentParentResponses.map((item) => (
                    <tr key={item._id}>
                      <td>
                        <strong>{item.student?.name || 'Student'}</strong>
                        <div style={{ fontSize: '11px', color: '#64748b' }}>
                          Roll: {item.student?.rollNumber || 'N/A'}
                        </div>
                      </td>
                      <td>
                        {item.responseType === 'will_come' && (
                          <span className="badge badge-present">Will Come</span>
                        )}
                        {item.responseType === 'will_be_late' && (
                          <span className="badge badge-late">Will Be Late</span>
                        )}
                        {item.responseType === 'will_not_come' && (
                          <span className="badge badge-absent">Will Not Come</span>
                        )}
                      </td>
                      <td>{item.expectedArrivalTime || '-'}</td>
                      <td style={{ fontSize: '12px', color: '#475569' }}>
                        {item.parentNote || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p style={{ color: '#64748b', fontSize: '14px', textAlign: 'center', padding: '24px' }}>
                No parent responses logged yet.
              </p>
            )}
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title" style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <CheckCircle size={18} color="#10b981" />
              Today's Attendance Status
            </h3>
            <Link to="/attendance" className="btn btn-outline btn-sm">
              Mark / Update
            </Link>
          </div>

          <div className="table-container">
            {data?.todayRecords && data.todayRecords.length > 0 ? (
              <table>
                <thead>
                  <tr>
                    <th>Roll</th>
                    <th>Student Name</th>
                    <th>Status</th>
                    <th>Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  {data.todayRecords.slice(0, 8).map((record) => (
                    <tr key={record._id}>
                      <td>{record.student?.rollNumber || '-'}</td>
                      <td><strong>{record.student?.name || 'Student'}</strong></td>
                      <td>
                        <span className={`badge badge-${record.status.toLowerCase()}`}>
                          {record.status}
                        </span>
                      </td>
                      <td style={{ fontSize: '12px', color: '#64748b' }}>
                        {record.remarks || '-'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p style={{ color: '#64748b', fontSize: '14px', textAlign: 'center', padding: '24px' }}>
                No attendance marked yet for today.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;
