import React, { useState, useEffect } from 'react';
import API from '../api';
import { BarChart3, Download, Calendar, Filter } from 'lucide-react';

function Reports() {
  const [reportType, setReportType] = useState('daily');
  const [batches, setBatches] = useState([]);
  const [selectedBatch, setSelectedBatch] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [month, setMonth] = useState(new Date().toISOString().slice(0, 7));
  const [reportData, setReportData] = useState([]);
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchBatches = async () => {
      try {
        const res = await API.get('/batches');
        setBatches(res.data);
      } catch (err) {
      }
    };
    fetchBatches();
  }, []);

  const fetchReport = async () => {
    try {
      setLoading(true);
      setError('');
      setReportData([]);
      setSummary(null);

      let url = '';
      let params = {};

      if (reportType === 'daily') {
        url = '/reports/daily';
        params = { date, batchId: selectedBatch };
      } else if (reportType === 'monthly') {
        url = '/reports/monthly';
        params = { month, batchId: selectedBatch };
      } else if (reportType === 'absent') {
        url = '/reports/absent';
        params = { date, batchId: selectedBatch };
      }

      const res = await API.get(url, { params });

      if (reportType === 'daily') {
        setReportData(res.data.data);
        setSummary(res.data.summary);
      } else if (reportType === 'monthly') {
        setReportData(res.data.data);
      } else if (reportType === 'absent') {
        setReportData(res.data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to fetch report');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [reportType, date, month, selectedBatch]);

  const handleExportCSV = () => {
    if (!reportData || reportData.length === 0) {
      alert('No data available to export');
      return;
    }

    let csvContent = 'data:text/csv;charset=utf-8,';

    if (reportType === 'daily') {
      csvContent += 'Roll Number,Student Name,Batch,Attendance Status,Remarks\n';
      reportData.forEach((row) => {
        csvContent += `"${row.rollNumber}","${row.studentName}","${row.batchName}","${row.status}","${row.remarks || ''}"\n`;
      });
    } else if (reportType === 'monthly') {
      csvContent += 'Roll Number,Student Name,Batch,Total Classes,Present,Absent,Late,Leave,Attendance %\n';
      reportData.forEach((row) => {
        csvContent += `"${row.rollNumber}","${row.studentName}","${row.batchName}",${row.totalClasses},${row.present},${row.absent},${row.late},${row.leave},${row.percentage}%\n`;
      });
    } else if (reportType === 'absent') {
      csvContent += 'Roll Number,Student Name,Batch,Parent Mobile,Date,Remarks\n';
      reportData.forEach((row) => {
        csvContent += `"${row.rollNumber}","${row.studentName}","${row.batchName}","${row.fatherMobile}","${row.date}","${row.remarks || ''}"\n`;
      });
    }

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `attendance_report_${reportType}_${date || month}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
        <div>
          <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#0f172a' }}>Attendance Reports</h1>
          <p style={{ fontSize: '14px', color: '#64748b', marginTop: '4px' }}>
            Daily, monthly and absent summaries with one-click CSV export
          </p>
        </div>

        <button onClick={handleExportCSV} className="btn btn-success">
          <Download size={16} /> Export to CSV
        </button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <div className="card" style={{ padding: '16px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '16px', alignItems: 'center' }}>
          <div>
            <label className="form-label">Report View</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <button
                type="button"
                className={`btn btn-sm ${reportType === 'daily' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setReportType('daily')}
              >
                Daily Report
              </button>
              <button
                type="button"
                className={`btn btn-sm ${reportType === 'monthly' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setReportType('monthly')}
              >
                Monthly Report
              </button>
              <button
                type="button"
                className={`btn btn-sm ${reportType === 'absent' ? 'btn-primary' : 'btn-outline'}`}
                onClick={() => setReportType('absent')}
              >
                Absent Students List
              </button>
            </div>
          </div>

          <div style={{ minWidth: '180px' }}>
            <label className="form-label">Batch Filter</label>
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

          {reportType === 'monthly' ? (
            <div style={{ width: '180px' }}>
              <label className="form-label">Select Month</label>
              <input
                type="month"
                className="form-control"
                value={month}
                onChange={(e) => setMonth(e.target.value)}
              />
            </div>
          ) : (
            <div style={{ width: '180px' }}>
              <label className="form-label">Select Date</label>
              <input
                type="date"
                className="form-control"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </div>
          )}
        </div>
      </div>

      {summary && reportType === 'daily' && (
        <div className="stats-grid" style={{ marginBottom: '20px' }}>
          <div className="stat-card">
            <div className="stat-title">Total Students</div>
            <div className="stat-value">{summary.total}</div>
          </div>
          <div className="stat-card">
            <div className="stat-title">Present</div>
            <div className="stat-value" style={{ color: '#10b981' }}>{summary.present}</div>
          </div>
          <div className="stat-card">
            <div className="stat-title">Absent</div>
            <div className="stat-value" style={{ color: '#ef4444' }}>{summary.absent}</div>
          </div>
          <div className="stat-card">
            <div className="stat-title">Late</div>
            <div className="stat-value" style={{ color: '#f59e0b' }}>{summary.late}</div>
          </div>
          <div className="stat-card">
            <div className="stat-title">Approved Leave</div>
            <div className="stat-value" style={{ color: '#6366f1' }}>{summary.leave}</div>
          </div>
        </div>
      )}

      <div className="card">
        <div className="card-header">
          <h3 className="card-title">
            {reportType === 'daily' && `Daily Attendance Sheet (${date})`}
            {reportType === 'monthly' && `Monthly Performance Report (${month})`}
            {reportType === 'absent' && `Students Absent on ${date}`}
          </h3>
          <span style={{ fontSize: '12px', color: '#64748b' }}>
            {reportData.length} entries found
          </span>
        </div>

        <div className="table-container">
          {loading ? (
            <p style={{ textAlign: 'center', padding: '24px' }}>Generating report...</p>
          ) : reportData.length > 0 ? (
            <table>
              {reportType === 'daily' && (
                <>
                  <thead>
                    <tr>
                      <th>Roll No</th>
                      <th>Student Name</th>
                      <th>Batch</th>
                      <th>Status</th>
                      <th>Remarks</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportData.map((row) => (
                      <tr key={row.studentId}>
                        <td><strong>#{row.rollNumber}</strong></td>
                        <td>{row.studentName}</td>
                        <td>{row.batchName}</td>
                        <td>
                          <span className={`badge badge-${row.status.toLowerCase()}`}>
                            {row.status}
                          </span>
                        </td>
                        <td style={{ fontSize: '12px', color: '#64748b' }}>
                          {row.remarks || '-'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </>
              )}

              {reportType === 'monthly' && (
                <>
                  <thead>
                    <tr>
                      <th>Roll No</th>
                      <th>Student Name</th>
                      <th>Batch</th>
                      <th>Total Classes</th>
                      <th>Present</th>
                      <th>Absent</th>
                      <th>Late</th>
                      <th>Leave</th>
                      <th>Attendance %</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportData.map((row) => (
                      <tr key={row.studentId}>
                        <td><strong>#{row.rollNumber}</strong></td>
                        <td>{row.studentName}</td>
                        <td>{row.batchName}</td>
                        <td>{row.totalClasses}</td>
                        <td style={{ color: '#10b981', fontWeight: 600 }}>{row.present}</td>
                        <td style={{ color: '#ef4444', fontWeight: 600 }}>{row.absent}</td>
                        <td style={{ color: '#f59e0b', fontWeight: 600 }}>{row.late}</td>
                        <td style={{ color: '#6366f1', fontWeight: 600 }}>{row.leave}</td>
                        <td>
                          <span
                            className="badge"
                            style={{
                              backgroundColor: row.percentage >= 75 ? '#dcfce7' : '#fee2e2',
                              color: row.percentage >= 75 ? '#15803d' : '#b91c1c'
                            }}
                          >
                            {row.percentage}%
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </>
              )}

              {reportType === 'absent' && (
                <>
                  <thead>
                    <tr>
                      <th>Roll No</th>
                      <th>Student Name</th>
                      <th>Batch</th>
                      <th>Parent WhatsApp Mobile</th>
                      <th>Date</th>
                      <th>Absence Note / Reason</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportData.map((row) => (
                      <tr key={row.attendanceId}>
                        <td><strong>#{row.rollNumber}</strong></td>
                        <td><strong>{row.studentName}</strong></td>
                        <td>{row.batchName}</td>
                        <td style={{ color: '#2563eb' }}>📞 {row.fatherMobile}</td>
                        <td>{row.date}</td>
                        <td style={{ fontSize: '12px', color: '#ef4444' }}>
                          {row.remarks || 'Absent (No remarks)'}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </>
              )}
            </table>
          ) : (
            <p style={{ textAlign: 'center', padding: '32px', color: '#64748b' }}>
              No records found for the chosen filters.
            </p>
          )}
        </div>
      </div>
    </div>
  );
}

export default Reports;
