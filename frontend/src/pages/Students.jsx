import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api';
import { Search, UserPlus, Eye, Edit, Trash2 } from 'lucide-react';

function Students() {
  const [students, setStudents] = useState([]);
  const [batches, setBatches] = useState([]);
  const [search, setSearch] = useState('');
  const [selectedBatch, setSelectedBatch] = useState('');
  const [selectedStatus, setSelectedStatus] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const fetchBatches = async () => {
    try {
      const res = await API.get('/batches');
      setBatches(res.data);
    } catch (err) {
    }
  };

  const fetchStudents = async () => {
    try {
      setLoading(true);
      const params = {};
      if (search) params.search = search;
      if (selectedBatch) params.batch = selectedBatch;
      if (selectedStatus) params.status = selectedStatus;

      const res = await API.get('/students', { params });
      setStudents(res.data);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load students');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBatches();
  }, []);

  useEffect(() => {
    fetchStudents();
  }, [search, selectedBatch, selectedStatus]);

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete student "${name}"? This will also remove their attendance records.`)) {
      try {
        await API.delete(`/students/${id}`);
        fetchStudents();
      } catch (err) {
        alert(err.response?.data?.message || 'Failed to delete student');
      }
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#0f172a' }}>Student Management</h1>
          <p style={{ fontSize: '14px', color: '#64748b', marginTop: '4px' }}>
            Manage student records and batch assignments
          </p>
        </div>

        <Link to="/students/add" className="btn btn-primary">
          <UserPlus size={16} /> Add New Student
        </Link>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card" style={{ padding: '16px', marginBottom: '20px' }}>
        <div className="filter-bar" style={{ margin: 0 }}>
          <div className="search-input" style={{ position: 'relative' }}>
            <input
              type="text"
              className="form-control"
              placeholder="Search by student name or roll number..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div style={{ minWidth: '180px' }}>
            <select
              className="form-control"
              value={selectedBatch}
              onChange={(e) => setSelectedBatch(e.target.value)}
            >
              <option value="">All Batches</option>
              {batches.map((b) => (
                <option key={b._id} value={b._id}>
                  {b.batchName}
                </option>
              ))}
            </select>
          </div>

          <div style={{ minWidth: '140px' }}>
            <select
              className="form-control"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="">All Status</option>
              <option value="Active">Active</option>
              <option value="Inactive">Inactive</option>
            </select>
          </div>
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">Enrolled Students ({students.length})</h3>
        </div>

        <div className="table-container">
          {loading ? (
            <p style={{ textAlign: 'center', padding: '24px' }}>Loading students...</p>
          ) : students.length > 0 ? (
            <table>
              <thead>
                <tr>
                  <th>Roll No</th>
                  <th>Student Name</th>
                  <th>Class</th>
                  <th>Batch</th>
                  <th>Father's Name & Mobile</th>
                  <th>Status</th>
                  <th style={{ textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {students.map((student) => (
                  <tr key={student._id}>
                    <td>
                      <span style={{ fontWeight: '700', color: '#2563eb' }}>
                        #{student.rollNumber}
                      </span>
                    </td>
                    <td>
                      <strong>{student.name}</strong>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>
                        {student.studentMobile || student.email || ''}
                      </div>
                    </td>
                    <td>{student.className}</td>
                    <td>{student.batch?.batchName || 'Unassigned'}</td>
                    <td>
                      <div>{student.fatherName}</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>
                        📞 {student.fatherMobile}
                      </div>
                    </td>
                    <td>
                      <span
                        className="badge"
                        style={{
                          backgroundColor: student.status === 'Active' ? '#dcfce7' : '#fee2e2',
                          color: student.status === 'Active' ? '#15803d' : '#b91c1c'
                        }}
                      >
                        {student.status}
                      </span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <div style={{ display: 'inline-flex', gap: '6px' }}>
                        <Link
                          to={`/students/${student._id}`}
                          className="btn btn-outline btn-sm"
                          title="View Attendance & Profile"
                        >
                          <Eye size={14} /> Profile
                        </Link>
                        <Link
                          to={`/students/edit/${student._id}`}
                          className="btn btn-outline btn-sm"
                          title="Edit Student"
                        >
                          <Edit size={14} /> Edit
                        </Link>
                        <button
                          onClick={() => handleDelete(student._id, student.name)}
                          className="btn btn-outline btn-sm"
                          style={{ color: '#ef4444' }}
                          title="Delete Student"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div style={{ textAlign: 'center', padding: '40px 20px', color: '#64748b' }}>
              <p style={{ fontSize: '15px', marginBottom: '12px' }}>
                No students enrolled yet.
              </p>
              <Link to="/students/add" className="btn btn-primary btn-sm">
                <UserPlus size={14} /> Add First Student
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default Students;
