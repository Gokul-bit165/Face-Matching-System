import React, { useState } from 'react';
import { getLogs } from './websocket';
import './adminViewer.css';

const AdminViewer = () => {
  const [logs, setLogs] = useState([]);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split('T')[0].replace(/-/g, '')
  );
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const handleFetchLogs = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await getLogs(selectedDate);
      setLogs(response.logs || []);
      
      if (response.logs.length === 0) {
        setError('No logs found for this date');
      }
    } catch (err) {
      setError(err.response?.data?.detail || 'Failed to fetch logs');
      setLogs([]);
    } finally {
      setLoading(false);
    }
  };

  const handleDateChange = (e) => {
    const date = e.target.value.replace(/-/g, '');
    setSelectedDate(date);
  };

  const getStatusColor = (match) => {
    return match ? '#10b981' : '#ef4444';
  };

  const calculateStats = () => {
    if (logs.length === 0) return { total: 0, matches: 0, mismatches: 0, avgDistance: 0 };
    
    const matches = logs.filter(log => log.match).length;
    const mismatches = logs.length - matches;
    const avgDistance = logs.reduce((sum, log) => sum + log.distance, 0) / logs.length;
    
    return {
      total: logs.length,
      matches,
      mismatches,
      avgDistance: avgDistance.toFixed(4)
    };
  };

  const stats = calculateStats();

  return (
    <div className="admin-container">
      <div className="admin-header">
        <h1>📊 Admin Dashboard</h1>
        <p>View verification logs and analytics</p>
      </div>

      <div className="date-selector">
        <label>Select Date:</label>
        <input
          type="date"
          onChange={handleDateChange}
          defaultValue={new Date().toISOString().split('T')[0]}
        />
        <button onClick={handleFetchLogs} disabled={loading}>
          {loading ? '⏳ Loading...' : '🔍 Fetch Logs'}
        </button>
      </div>

      {error && (
        <div className="error-message">
          ⚠️ {error}
        </div>
      )}

      {logs.length > 0 && (
        <>
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-label">Total Verifications</div>
              <div className="stat-value">{stats.total}</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Matches</div>
              <div className="stat-value" style={{ color: '#10b981' }}>
                {stats.matches}
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Mismatches</div>
              <div className="stat-value" style={{ color: '#ef4444' }}>
                {stats.mismatches}
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Avg Distance</div>
              <div className="stat-value">{stats.avgDistance}</div>
            </div>
          </div>

          <div className="logs-table-container">
            <table className="logs-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Timestamp</th>
                  <th>User ID</th>
                  <th>Match Status</th>
                  <th>Distance</th>
                  <th>Threshold</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log, index) => (
                  <tr key={index}>
                    <td>{index + 1}</td>
                    <td>{new Date(log.timestamp).toLocaleString()}</td>
                    <td>{log.user_id}</td>
                    <td>
                      <span
                        className="status-badge"
                        style={{ backgroundColor: getStatusColor(log.match) }}
                      >
                        {log.match ? '✅ Match' : '❌ No Match'}
                      </span>
                    </td>
                    <td>
                      <span style={{ color: log.distance < 0.4 ? '#10b981' : '#ef4444' }}>
                        {log.distance.toFixed(4)}
                      </span>
                    </td>
                    <td>{log.threshold}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
};

export default AdminViewer;
