import React from 'react';

export default function ControlPanel({ lineStatuses, toggleLine }) {
  return (
    <div className="dashboard-section" style={{ height: '100%' }}>
      <h2 style={{ color: '#fff', marginBottom: '30px', marginTop: '10px' }}>Production Line Control</h2>
      <div className="control-grid">
        {Object.entries(lineStatuses).map(([lineId, data]) => (
          <div key={lineId} className="card control-card">
            <div className="control-header">
              <h3>{lineId} - {data.name}</h3>
              <span className={`status-badge ${data.status === 'Running' ? 'bg-running' : 'bg-stopped'}`}>
                {data.status}
              </span>
            </div>
            <div className="control-action">
              <button 
                className={`btn-toggle ${data.status === 'Running' ? 'btn-stop' : 'btn-start'}`}
                onClick={() => toggleLine(lineId)}
              >
                {data.status === 'Running' ? '🛑 Stop Production' : '▶️ Start Production'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}