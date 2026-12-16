import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import API from '../api';
import {
  CalendarCheck,
  Send,
  Save,
  CheckCircle,
  AlertTriangle,
  Clock,
  MessageSquare,
  Layers
} from 'lucide-react';

function Attendance() {
  const [batches, setBatches] = useState([]);
  const [selectedBatch, setSelectedBatch] = useState('');
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [attendanceList, setAttendanceList] = useState([]);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [sendingAlerts, setSendingAlerts] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchBatches = async () => {
      try {
        const res = await API.get('/batches');
        setBatches(res.data);
        if (res.data.length > 0) {
          setSelectedBatch(res.data[0]._id);
        }
      } catch (err) {
        setError('Failed to fetch batches');
      }
    };
    fetchBatches();
  }, []);

  const fetchAttendance = async () => {
    if (!selectedBatch || !selectedDate) return;

    try {
      setLoading(true);
      setError('');
      setMessage('');
      const res = await API.get('/attendance', {
        params: { batchId: selectedBatch, date: selectedDate }
      });
      setAttendanceList(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load attendance');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, [selectedBatch, selectedDate]);

  const handleStatusChange = (index, newStatus) => {
    const updated = [...attendanceList];
    updated[index].status = newStatus;
    setAttendanceList(updated);
  };

  const handleRemarksChange = (index, newRemarks) => {
    const updated = [...attendanceList];
    updated[index].remarks = newRemarks;
    setAttendanceList(updated);
  };

  const handleMarkAllPresent = () => {
    const updated = attendanceList.map((item) => ({
      ...item,
      status: 'Present'
    }));
    setAttendanceList(updated);
    setMessage('Marked all students as Present. Click Save Attendance to apply.');
  };

  const handleSaveAttendance = async () => {
    try {
      setSaving(true);
      setError('');
      setMessage('');

      const payload = {
        batchId: selectedBatch,
        date: selectedDate,
        attendanceData: attendanceList.map((item) => ({
          studentId: item.student._id,
          status: item.status === 'Unmarked' ? 'Absent' : item.status,
          remarks: item.remarks
        }))
      };

      await API.post('/attendance/mark-batch', payload);
      setMessage('Attendance successfully saved to database!');
      fetchAttendance();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save attendance');
    } finally {
      setSaving(false);
    }
  };

  const handleSendAbsentAlerts = async () => {
    try {
      setSendingAlerts(true);
      setError('');
      setMessage('');

      const res = await API.post('/attendance/send-alerts', {
        batchId: selectedBatch,
        date: selectedDate
      });

      setMessage(res.data.message || 'WhatsApp notifications processed.');
      fetchAttendance();
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to send WhatsApp alerts');
    } finally {
      setSendingAlerts(false);
    }
  };

  const currentBatchObj = batches.find((b) => b._id === selectedBatch);

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#0f172a' }}>Daily Attendance</h1>
          <p style={{ fontSize: '14px', color: '#64748b', marginTop: '4px' }}>
            Mark student attendance, review parent arrival times, and trigger WhatsApp notifications
          </p>
        </div>

        <div style={{ display: 'flex', gap: '10px' }}>
          <button onClick={handleMarkAllPresent} className="btn btn-outline">
            <CheckCircle size={16} /> Mark All Present
          </button>
          <button
            onClick={handleSendAbsentAlerts}
            disabled={sendingAlerts}
            className="btn btn-warning"
          >
            <Send size={16} />
            {sendingAlerts ? 'Sending...' : 'Send Absent Alerts (WhatsApp)'}
          </button>
          <button
            onClick={handleSaveAttendance}
            disabled={saving}
            className="btn btn-primary"
          >
            <Save size={16} />
            {saving ? 'Saving...' : 'Save Attendance'}
          </button>
        </div>
      </div>

      {message && <div className="alert alert-success">{message}</div>}
      {error && <div className="alert alert-danger">{error}</div>}

      {batches.length === 0 ? (
        <div className="card" style={{ padding: '32px', textAlign: 'center' }}>
          <Layers size={40} color="#2563eb" style={{ margin: '0 auto 12px' }} />
          <h3 style={{ fontSize: '18px', fontWeight: 600, color: '#0f172a' }}>No Batches Created Yet</h3>
          <p style={{ color: '#64748b', fontSize: '14px', marginTop: '6px', marginBottom: '16px' }}>
            Please create at least one batch before taking attendance.
          </p>
          <Link to="/batches" className="btn btn-primary">
            Go to Batches Management
          </Link>
        </div>
      ) : (
        <div className="card" style={{ padding: '16px' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
            <div style={{ flex: 1, minWidth: '220px' }}>
              <label className="form-label">Select Batch</label>
              <select
                className="form-control"
                value={selectedBatch}
                onChange={(e) => setSelectedBatch(e.target.value)}
              >
                {batches.map((b) => (
                  <option key={b._id} value={b._id}>
                    {b.batchName} ({b.startTime} - Cutoff: {b.cutoffTime})
                  </option>
                ))}
              </select>
            </div>

            <div style={{ width: '200px' }}>
              <label className="form-label">Select Date</label>
              <input
                type="date"
                className="form-control"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
              />
            </div>

            {currentBatchObj && (
              <div style={{ marginTop: '22px', fontSize: '13px', color: '#475569' }}>
                <strong>Class Start:</strong> {currentBatchObj.startTime} |{' '}
                <strong>Cutoff:</strong> {currentBatchObj.cutoffTime}
              </div>
            )}
          </div>
        </div>
      )}

      {batches.length > 0 && (
        <div className="card">
          <div className="card-header">
            <h3 className="card-title">
              Students in Batch ({attendanceList.length})
            </h3>
            <span style={{ fontSize: '12px', color: '#64748b' }}>
              Date: {selectedDate}
            </span>
          </div>

          <div className="table-container">
            {loading ? (
              <p style={{ textAlign: 'center', padding: '24px' }}>Loading batch attendance...</p>
            ) : attendanceList.length > 0 ? (
              <table>
                <thead>
                  <tr>
                    <th>Roll</th>
                    <th>Student Name</th>
                    <th>Parent Info</th>
                    <th>Parent Response</th>
                    <th>Mark Attendance</th>
                    <th>Remarks</th>
                  </tr>
                </thead>
                <tbody>
                  {attendanceList.map((item, index) => (
                    <tr key={item.student._id}>
                      <td>
                        <strong style={{ color: '#2563eb' }}>#{item.student.rollNumber}</strong>
                      </td>
                      <td>
                        <strong>{item.student.name}</strong>
                        <div style={{ fontSize: '12px', color: '#64748b' }}>
                          {item.student.className}
                        </div>
                      </td>
                      <td>
                        <div>{item.student.fatherName}</div>
                        <div style={{ fontSize: '12px', color: '#64748b' }}>
                          📱 {item.student.fatherMobile}
                        </div>
                      </td>
                      <td>
                        {item.parentResponse ? (
                          <div>
                            {item.parentResponse.responseType === 'will_come' && (
                              <span className="badge badge-present">Parent: Will Come</span>
                            )}
                            {item.parentResponse.responseType === 'will_be_late' && (
                              <span className="badge badge-late">
                                Late (ETA: {item.parentResponse.expectedArrivalTime || 'N/A'})
                              </span>
                            )}
                            {item.parentResponse.responseType === 'will_not_come' && (
                              <span className="badge badge-absent">Parent: Won't Come</span>
                            )}
                            {item.parentResponse.parentNote && (
                              <div style={{ fontSize: '11px', color: '#475569', marginTop: '2px' }}>
                                "{item.parentResponse.parentNote}"
                              </div>
                            )}
                          </div>
                        ) : item.notificationSent ? (
                          <span className="badge badge-unmarked">Alert Sent (No reply)</span>
                        ) : (
                          <span style={{ fontSize: '12px', color: '#94a3b8' }}>-</span>
                        )}
                      </td>
                      <td>
                        <div className="attendance-radio-group">
                          {['Present', 'Absent', 'Late', 'Leave'].map((statusOption) => (
                            <button
                              key={statusOption}
                              type="button"
                              className={`attendance-radio-btn ${
                                item.status === statusOption ? `selected-${statusOption}` : ''
                              }`}
                              onClick={() => handleStatusChange(index, statusOption)}
                            >
                              {statusOption}
                            </button>
                          ))}
                        </div>
                      </td>
                      <td>
                        <input
                          type="text"
                          className="form-control"
                          placeholder="Optional remarks"
                          style={{ padding: '4px 8px', fontSize: '12px' }}
                          value={item.remarks || ''}
                          onChange={(e) => handleRemarksChange(index, e.target.value)}
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            ) : (
              <p style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
                No active students assigned to this batch.
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Attendance;
