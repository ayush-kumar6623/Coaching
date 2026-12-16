import React, { useState, useEffect } from 'react';
import API from '../api';
import { Layers, Plus, Edit, Trash2, Clock, Calendar } from 'lucide-react';

const ALL_DAYS = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

function Batches() {
  const [batches, setBatches] = useState([]);
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    batchName: '',
    className: '',
    startTime: '09:00',
    cutoffTime: '09:30',
    days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
    teacher: ''
  });

  const fetchBatches = async () => {
    try {
      setLoading(true);
      const res = await API.get('/batches');
      setBatches(res.data);
      setError('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch batches');
    } finally {
      setLoading(false);
    }
  };

  const fetchTeachers = async () => {
    try {
      const res = await API.get('/auth/teachers');
      setTeachers(res.data);
    } catch (err) {
    }
  };

  useEffect(() => {
    fetchBatches();
    fetchTeachers();
  }, []);

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({
      batchName: '',
      className: '',
      startTime: '09:00',
      cutoffTime: '09:30',
      days: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
      teacher: teachers[0]?._id || ''
    });
    setShowForm(true);
    setError('');
    setSuccess('');
  };

  const handleOpenEdit = (batch) => {
    setEditingId(batch._id);
    setFormData({
      batchName: batch.batchName,
      className: batch.className,
      startTime: batch.startTime,
      cutoffTime: batch.cutoffTime,
      days: batch.days || [],
      teacher: batch.teacher?._id || ''
    });
    setShowForm(true);
    setError('');
    setSuccess('');
  };

  const handleDayToggle = (day) => {
    setFormData((prev) => {
      const exists = prev.days.includes(day);
      if (exists) {
        return { ...prev, days: prev.days.filter((d) => d !== day) };
      } else {
        return { ...prev, days: [...prev.days, day] };
      }
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
      if (editingId) {
        await API.put(`/batches/${editingId}`, formData);
        setSuccess('Batch updated successfully!');
      } else {
        await API.post('/batches', formData);
        setSuccess('New batch created successfully!');
      }
      setShowForm(false);
      fetchBatches();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save batch');
    }
  };

  const handleDelete = async (id, name) => {
    if (window.confirm(`Are you sure you want to delete batch "${name}"?`)) {
      try {
        await API.delete(`/batches/${id}`);
        setSuccess('Batch deleted successfully!');
        fetchBatches();
      } catch (err) {
        setError(err.response?.data?.message || 'Failed to delete batch');
      }
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#0f172a' }}>Batch Management</h1>
          <p style={{ fontSize: '14px', color: '#64748b', marginTop: '4px' }}>
            Configure class timings, attendance cutoffs and weekly schedules
          </p>
        </div>

        <button onClick={handleOpenAdd} className="btn btn-primary">
          <Plus size={16} /> Add New Batch
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {showForm && (
        <div className="card" style={{ borderColor: '#2563eb', marginBottom: '24px' }}>
          <div className="card-header">
            <h3 className="card-title">
              {editingId ? 'Edit Batch Configuration' : 'Create New Batch'}
            </h3>
            <button
              onClick={() => setShowForm(false)}
              className="btn btn-outline btn-sm"
            >
              Close
            </button>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-row">
              <div className="form-group">
                <label className="form-label">Batch Name *</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Morning Batch A"
                  value={formData.batchName}
                  onChange={(e) => setFormData({ ...formData, batchName: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Class / Grade *</label>
                <input
                  type="text"
                  className="form-control"
                  placeholder="e.g. Class 10"
                  value={formData.className}
                  onChange={(e) => setFormData({ ...formData, className: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Class Start Time (24h) *</label>
                <input
                  type="time"
                  className="form-control"
                  value={formData.startTime}
                  onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
                  required
                />
              </div>

              <div className="form-group">
                <label className="form-label">Attendance Cutoff Time (24h) *</label>
                <input
                  type="time"
                  className="form-control"
                  value={formData.cutoffTime}
                  onChange={(e) => setFormData({ ...formData, cutoffTime: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Assigned Teacher</label>
              <select
                className="form-control"
                value={formData.teacher}
                onChange={(e) => setFormData({ ...formData, teacher: e.target.value })}
              >
                <option value="">Select a teacher (optional)</option>
                {teachers.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.name} ({t.email})
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label className="form-label">Active Weekly Class Days</label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {ALL_DAYS.map((day) => {
                  const isChecked = formData.days.includes(day);
                  return (
                    <button
                      key={day}
                      type="button"
                      onClick={() => handleDayToggle(day)}
                      className={`btn btn-sm ${isChecked ? 'btn-primary' : 'btn-outline'}`}
                    >
                      {day}
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginTop: '16px' }}>
              <button type="submit" className="btn btn-primary">
                {editingId ? 'Update Batch' : 'Create Batch'}
              </button>
              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="btn btn-outline"
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">All Coaching Batches ({batches.length})</h3>
        </div>

        <div className="table-container">
          {loading ? (
            <p style={{ textAlign: 'center', padding: '24px' }}>Loading batches...</p>
          ) : batches.length > 0 ? (
            <table>
              <thead>
                <tr>
                  <th>Batch Name</th>
                  <th>Class</th>
                  <th>Start Time</th>
                  <th>Cutoff Time</th>
                  <th>Enrolled Students</th>
                  <th>Days</th>
                  <th style={{ textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {batches.map((batch) => (
                  <tr key={batch._id}>
                    <td>
                      <strong>{batch.batchName}</strong>
                      {batch.teacher && (
                        <div style={{ fontSize: '11px', color: '#64748b' }}>
                          Teacher: {batch.teacher.name}
                        </div>
                      )}
                    </td>
                    <td>{batch.className}</td>
                    <td>
                      <span className="badge badge-present">⏰ {batch.startTime}</span>
                    </td>
                    <td>
                      <span className="badge badge-late">⚠️ {batch.cutoffTime}</span>
                    </td>
                    <td>
                      <strong>{batch.studentCount || 0}</strong> students
                    </td>
                    <td>
                      <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                        {batch.days &&
                          batch.days.map((d) => (
                            <span
                              key={d}
                              style={{
                                fontSize: '11px',
                                background: '#f1f5f9',
                                padding: '2px 6px',
                                borderRadius: '4px'
                              }}
                            >
                              {d.slice(0, 3)}
                            </span>
                          ))}
                      </div>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <div style={{ display: 'inline-flex', gap: '6px' }}>
                        <button
                          onClick={() => handleOpenEdit(batch)}
                          className="btn btn-outline btn-sm"
                          title="Edit Batch"
                        >
                          <Edit size={14} /> Edit
                        </button>
                        <button
                          onClick={() => handleDelete(batch._id, batch.batchName)}
                          className="btn btn-outline btn-sm"
                          style={{ color: '#ef4444' }}
                          title="Delete Batch"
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
            <p style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
              No batches created yet. Click "Add New Batch" above.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Batches;
