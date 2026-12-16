import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import API from '../api';
import { ArrowLeft, Save } from 'lucide-react';

function AddStudent() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [batches, setBatches] = useState([]);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    photo: '',
    fatherName: '',
    motherName: '',
    className: '',
    rollNumber: '',
    batch: '',
    studentMobile: '',
    fatherMobile: '',
    motherMobile: '',
    address: '',
    admissionDate: new Date().toISOString().split('T')[0],
    status: 'Active'
  });

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    const fetchBatches = async () => {
      try {
        const res = await API.get('/batches');
        setBatches(res.data);
        if (!isEdit && res.data.length > 0) {
          setFormData((prev) => ({ ...prev, batch: res.data[0]._id }));
        }
      } catch (err) {
      }
    };

    fetchBatches();

    if (isEdit) {
      const fetchStudent = async () => {
        try {
          const res = await API.get(`/students/${id}`);
          const s = res.data.student;
          setFormData({
            name: s.name || '',
            email: s.email || '',
            photo: s.photo || '',
            fatherName: s.fatherName || '',
            motherName: s.motherName || '',
            className: s.className || '',
            rollNumber: s.rollNumber || '',
            batch: s.batch?._id || s.batch || '',
            studentMobile: s.studentMobile || '',
            fatherMobile: s.fatherMobile || '',
            motherMobile: s.motherMobile || '',
            address: s.address || '',
            admissionDate: s.admissionDate ? s.admissionDate.split('T')[0] : '',
            status: s.status || 'Active'
          });
        } catch (err) {
          setError('Failed to fetch student details');
        }
      };
      fetchStudent();
    }
  }, [id, isEdit]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (isEdit) {
        await API.put(`/students/${id}`, formData);
        setSuccess('Student details updated successfully!');
      } else {
        await API.post('/students', formData);
        setSuccess('New student added successfully!');
      }

      setTimeout(() => {
        navigate('/students');
      }, 800);
    } catch (err) {
      setError(err.response?.data?.message || 'Error saving student');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' }}>
        <Link to="/students" className="btn btn-outline btn-sm">
          <ArrowLeft size={16} /> Back to Students
        </Link>
        <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#0f172a' }}>
          {isEdit ? 'Edit Student Details' : 'Add New Student'}
        </h1>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div className="card">
        <form onSubmit={handleSubmit}>
          <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '16px', color: '#2563eb' }}>
            1. Student Academic & Basic Details
          </h3>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Student Full Name *</label>
              <input
                type="text"
                name="name"
                className="form-control"
                placeholder="e.g. Rahul Sharma"
                value={formData.name}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Student Email (For Student Login)</label>
              <input
                type="email"
                name="email"
                className="form-control"
                placeholder="e.g. rahul@gmail.com"
                value={formData.email}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Roll Number *</label>
              <input
                type="text"
                name="rollNumber"
                className="form-control"
                placeholder="e.g. 101"
                value={formData.rollNumber}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Class / Standard *</label>
              <input
                type="text"
                name="className"
                className="form-control"
                placeholder="e.g. Class 10"
                value={formData.className}
                onChange={handleChange}
                required
              />
            </div>
          </div>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Assigned Batch</label>
              <select
                name="batch"
                className="form-control"
                value={formData.batch}
                onChange={handleChange}
              >
                <option value="">
                  {batches.length > 0 ? 'Select a batch' : 'No batches found (Create batch first)'}
                </option>
                {batches.map((b) => (
                  <option key={b._id} value={b._id}>
                    {b.batchName} ({b.startTime} - {b.cutoffTime})
                  </option>
                ))}
              </select>
              {batches.length === 0 && (
                <Link
                  to="/batches"
                  style={{ fontSize: '12px', color: '#2563eb', display: 'inline-block', marginTop: '4px' }}
                >
                  + Create a batch first in Batches page
                </Link>
              )}
            </div>

            <div className="form-group">
              <label className="form-label">Student Mobile Number</label>
              <input
                type="text"
                name="studentMobile"
                className="form-control"
                placeholder="e.g. 9876543210"
                value={formData.studentMobile}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Admission Date</label>
              <input
                type="date"
                name="admissionDate"
                className="form-control"
                value={formData.admissionDate}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Status</label>
              <select
                name="status"
                className="form-control"
                value={formData.status}
                onChange={handleChange}
              >
                <option value="Active">Active</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <h3 style={{ fontSize: '16px', fontWeight: '600', margin: '20px 0 16px 0', color: '#2563eb' }}>
            2. Parents Contact Information (For WhatsApp Notifications)
          </h3>

          <div className="form-row">
            <div className="form-group">
              <label className="form-label">Father's Name *</label>
              <input
                type="text"
                name="fatherName"
                className="form-control"
                placeholder="e.g. Rajesh Sharma"
                value={formData.fatherName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Father's Mobile Number (WhatsApp) *</label>
              <input
                type="text"
                name="fatherMobile"
                className="form-control"
                placeholder="e.g. 9820000001"
                value={formData.fatherMobile}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Mother's Name</label>
              <input
                type="text"
                name="motherName"
                className="form-control"
                placeholder="e.g. Sunita Sharma"
                value={formData.motherName}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label className="form-label">Mother's Mobile Number</label>
              <input
                type="text"
                name="motherMobile"
                className="form-control"
                placeholder="e.g. 9820000002"
                value={formData.motherMobile}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Residential Address</label>
            <textarea
              name="address"
              className="form-control"
              rows="2"
              placeholder="Full address of student"
              value={formData.address}
              onChange={handleChange}
            ></textarea>
          </div>

          <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              <Save size={16} />
              {loading ? 'Saving...' : isEdit ? 'Update Student Details' : 'Save New Student'}
            </button>
            <Link to="/students" className="btn btn-outline">
              Cancel
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
}

export default AddStudent;
