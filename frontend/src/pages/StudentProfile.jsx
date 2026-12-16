import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import API from '../api';
import {
  ArrowLeft,
  User,
  Phone,
  Mail,
  MapPin,
  Calendar,
  CheckCircle,
  XCircle,
  Clock,
  Layers,
  Edit
} from 'lucide-react';

function StudentProfile() {
  const { id } = useParams();
  const [profile, setProfile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const res = await API.get(`/students/${id}`);
      setProfile(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load student profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProfile();
  }, [id]);

  if (loading) {
    return <div style={{ padding: '24px', textAlign: 'center' }}>Loading student profile...</div>;
  }

  if (error || !profile) {
    return (
      <div style={{ padding: '24px' }}>
        <div className="alert alert-danger">{error || 'Student not found'}</div>
        <Link to="/students" className="btn btn-outline">
          <ArrowLeft size={16} /> Back to Students
        </Link>
      </div>
    );
  }

  const { student, stats, attendanceHistory } = profile;

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <Link to="/students" className="btn btn-outline btn-sm">
            <ArrowLeft size={16} /> Back
          </Link>
          <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#0f172a' }}>
            {student.name}'s Profile
          </h1>
        </div>

        <Link to={`/students/edit/${student._id}`} className="btn btn-outline btn-sm">
          <Edit size={14} /> Edit Student
        </Link>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-title">Attendance Rate</div>
          <div
            className="stat-value"
            style={{
              color: stats.attendancePercentage >= 75 ? '#10b981' : '#ef4444'
            }}
          >
            {stats.attendancePercentage}%
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-title">Total Eligible Classes</div>
          <div className="stat-value" style={{ color: '#2563eb' }}>
            {stats.totalClasses}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-title">Present Days</div>
          <div className="stat-value" style={{ color: '#10b981' }}>
            {stats.presentDays}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-title">Absent Days</div>
          <div className="stat-value" style={{ color: '#ef4444' }}>
            {stats.absentDays}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-title">Late Days</div>
          <div className="stat-value" style={{ color: '#f59e0b' }}>
            {stats.lateDays}
          </div>
        </div>

        <div className="stat-card">
          <div className="stat-title">Approved Leaves</div>
          <div className="stat-value" style={{ color: '#6366f1' }}>
            {stats.leaveDays}
          </div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '20px', marginBottom: '24px' }}>
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Student Academic Information</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '14px' }}>
            <div>
              <strong>Roll Number:</strong> #{student.rollNumber}
            </div>
            <div>
              <strong>Class:</strong> {student.className}
            </div>
            <div>
              <strong>Assigned Batch:</strong> {student.batch?.batchName || 'Unassigned'}
            </div>
            <div>
              <strong>Timing:</strong> {student.batch?.startTime || '-'} - {student.batch?.cutoffTime || '-'}
            </div>
            <div>
              <strong>Student Mobile:</strong> {student.studentMobile || 'Not provided'}
            </div>
            <div>
              <strong>Admission Date:</strong>{' '}
              {student.admissionDate ? new Date(student.admissionDate).toLocaleDateString() : 'N/A'}
            </div>
            <div>
              <strong>Status:</strong>{' '}
              <span className={`badge ${student.status === 'Active' ? 'badge-present' : 'badge-absent'}`}>
                {student.status}
              </span>
            </div>
          </div>
        </div>

        <div className="card">
          <div className="card-header">
            <h3 className="card-title">Parent Contact Information</h3>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '14px' }}>
            <div>
              <strong>Father's Name:</strong> {student.fatherName}
            </div>
            <div>
              <strong>Father's Mobile (WhatsApp):</strong>{' '}
              <span style={{ color: '#2563eb', fontWeight: 600 }}>📞 {student.fatherMobile}</span>
            </div>
            <div>
              <strong>Mother's Name:</strong> {student.motherName || 'Not provided'}
            </div>
            <div>
              <strong>Mother's Mobile:</strong> {student.motherMobile || 'Not provided'}
            </div>
            <div>
              <strong>Residential Address:</strong> {student.address || 'Not provided'}
            </div>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Complete Attendance Record History</h3>
          <span style={{ fontSize: '12px', color: '#64748b' }}>
            {attendanceHistory.length} recorded session(s)
          </span>
        </div>

        <div className="table-container">
          {attendanceHistory.length > 0 ? (
            <table>
              <thead>
                <tr>
                  <th>Session Date</th>
                  <th>Attendance Status</th>
                  <th>Remarks</th>
                  <th>Marked At</th>
                </tr>
              </thead>
              <tbody>
                {attendanceHistory.map((rec) => (
                  <tr key={rec._id}>
                    <td>
                      <strong>📅 {rec.date}</strong>
                    </td>
                    <td>
                      <span className={`badge badge-${rec.status.toLowerCase()}`}>
                        {rec.status}
                      </span>
                    </td>
                    <td>{rec.remarks || '-'}</td>
                    <td style={{ fontSize: '12px', color: '#64748b' }}>
                      {new Date(rec.updatedAt || rec.createdAt).toLocaleTimeString()}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <p style={{ textAlign: 'center', padding: '24px', color: '#64748b' }}>
              No attendance records logged for this student yet.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default StudentProfile;
