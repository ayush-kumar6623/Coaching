import React, { useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import API from '../api';
import { CheckCircle2, Clock, AlertCircle, Send } from 'lucide-react';

function ParentResponse() {
  const { token } = useParams();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [submitting, setSubmitting] = useState(false);

  const [selectedOption, setSelectedOption] = useState('');
  const [expectedArrivalTime, setExpectedArrivalTime] = useState('');
  const [parentNote, setParentNote] = useState('');

  useEffect(() => {
    const fetchDetails = async () => {
      try {
        setLoading(true);
        const res = await API.get(`/parent/details/${token}`);
        setData(res.data);
        if (res.data.alreadyResponded && res.data.response) {
          setSelectedOption(res.data.response.responseType);
          setExpectedArrivalTime(res.data.response.expectedArrivalTime || '');
          setParentNote(res.data.response.parentNote || '');
        }
      } catch (err) {
        setError(err.response?.data?.message || 'Invalid or expired response link');
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchDetails();
    }
  }, [token]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedOption) {
      alert('Please select one of the three options');
      return;
    }

    if ((selectedOption === 'will_be_late' || selectedOption === 'will_come') && !expectedArrivalTime) {
      alert('Please provide expected arrival time');
      return;
    }

    try {
      setSubmitting(true);
      await API.post('/parent/respond', {
        token,
        responseType: selectedOption,
        expectedArrivalTime,
        parentNote
      });
      setSubmitted(true);
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to submit response');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="parent-response-wrapper">
        <div className="parent-card">
          <p>Loading attendance verification link...</p>
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="parent-response-wrapper">
        <div className="parent-card">
          <AlertCircle size={48} color="#ef4444" style={{ margin: '0 auto 16px' }} />
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#0f172a' }}>Link Invalid</h2>
          <p style={{ color: '#64748b', marginTop: '8px' }}>
            {error || 'This link is no longer valid or has expired.'}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="parent-response-wrapper">
      <div className="parent-card">
        <div style={{ marginBottom: '20px' }}>
          <div
            style={{
              width: '48px',
              height: '48px',
              backgroundColor: '#2563eb',
              color: '#ffffff',
              borderRadius: '12px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '24px',
              margin: '0 auto 12px'
            }}
          >
            🎓
          </div>
          <h2 style={{ fontSize: '20px', fontWeight: '700', color: '#0f172a' }}>
            Coaching Attendance System
          </h2>
          <p style={{ fontSize: '13px', color: '#64748b' }}>
            Daily Attendance Confirmation for Parents
          </p>
        </div>

        <div
          style={{
            backgroundColor: '#f1f5f9',
            padding: '14px',
            borderRadius: '8px',
            textAlign: 'left',
            marginBottom: '20px',
            fontSize: '14px'
          }}
        >
          <div><strong>Student:</strong> {data.student.name} (Roll: #{data.student.rollNumber})</div>
          <div><strong>Class:</strong> {data.student.className} - {data.student.batchName}</div>
          <div><strong>Date:</strong> 📅 {data.date}</div>
        </div>

        {submitted ? (
          <div style={{ padding: '20px 0' }}>
            <CheckCircle2 size={54} color="#10b981" style={{ margin: '0 auto 12px' }} />
            <h3 style={{ fontSize: '18px', fontWeight: '700', color: '#0f172a' }}>
              Response Recorded
            </h3>
            <p style={{ color: '#475569', fontSize: '14px', marginTop: '8px', lineHeight: '1.5' }}>
              Your response has been sent to the coaching dashboard.
            </p>
            <div style={{ marginTop: '16px', fontSize: '12px', color: '#64748b', fontStyle: 'italic' }}>
              Note: The teacher will mark physical attendance when your child arrives.
            </div>
          </div>
        ) : (
          <form onSubmit={handleSubmit}>
            <p style={{ fontSize: '14px', fontWeight: '600', color: '#334155', marginBottom: '12px' }}>
              Please confirm your child's attendance status today:
            </p>

            <div className="parent-options">
              <button
                type="button"
                className={`parent-option-btn btn-option-come ${
                  selectedOption === 'will_come' ? 'selected' : ''
                }`}
                onClick={() => setSelectedOption('will_come')}
              >
                1. My Child Will Come
              </button>

              <button
                type="button"
                className={`parent-option-btn btn-option-late ${
                  selectedOption === 'will_be_late' ? 'selected' : ''
                }`}
                onClick={() => setSelectedOption('will_be_late')}
              >
                2. My Child Will Be Late
              </button>

              <button
                type="button"
                className={`parent-option-btn btn-option-not-come ${
                  selectedOption === 'will_not_come' ? 'selected' : ''
                }`}
                onClick={() => setSelectedOption('will_not_come')}
              >
                3. My Child Will Not Come
              </button>
            </div>

            {(selectedOption === 'will_come' || selectedOption === 'will_be_late') && (
              <div style={{ textAlign: 'left', marginBottom: '16px' }}>
                <label className="form-label">
                  Expected Arrival Time *
                </label>
                <input
                  type="time"
                  className="form-control"
                  value={expectedArrivalTime}
                  onChange={(e) => setExpectedArrivalTime(e.target.value)}
                  required
                />
              </div>
            )}

            {selectedOption && (
              <div style={{ textAlign: 'left', marginBottom: '20px' }}>
                <label className="form-label">
                  {selectedOption === 'will_not_come' ? 'Reason for Absence (Optional)' : 'Additional Note (Optional)'}
                </label>
                <textarea
                  className="form-control"
                  rows="2"
                  placeholder="Optional note"
                  value={parentNote}
                  onChange={(e) => setParentNote(e.target.value)}
                ></textarea>
              </div>
            )}

            <button
              type="submit"
              className="btn btn-primary"
              style={{ width: '100%', justifyContent: 'center', padding: '12px' }}
              disabled={submitting || !selectedOption}
            >
              <Send size={16} />
              {submitting ? 'Submitting...' : 'Send Response to Teacher'}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

export default ParentResponse;
