import React, { useMemo } from 'react';

export default function Dashboard({ machineMap, selectedLine }) {
  const { displayedMachines, avgOee, maxTemp, maxVib } = useMemo(() => {
    const allMachines = Object.values(machineMap).sort((a, b) => a.machine_id.localeCompare(b.machine_id));
    const displayed = selectedLine === 'All' ? allMachines : allMachines.filter(m => m.machine_id.startsWith(selectedLine));
    
    const count = displayed.length || 1;
    const oee = displayed.reduce((sum, m) => sum + m.calculated_metrics.oee_percentage, 0) / count;
    const temp = Math.max(0, ...displayed.map(m => m.raw_metrics.temperature_celsius));
    const vib = Math.max(0, ...displayed.map(m => m.raw_metrics.vibration_mms));

    return {
      displayedMachines: displayed,
      avgOee: displayed.length ? oee.toFixed(1) : 0,
      maxTemp: displayed.length ? temp.toFixed(1) : 0,
      maxVib: displayed.length ? vib.toFixed(2) : 0
    };
  }, [machineMap, selectedLine]);

  return (
    <div className="dashboard-section">
      <div className="dashboard-grid">
        <div className="col-1">
          <div className="card module-sales">
            <h3>{selectedLine === 'All' ? 'Floor Overview' : `${selectedLine} Overview`}</h3>
            <div className="kpi-block highlight">
              <span className="value">{avgOee}</span><span className="suffix">%</span>
              <p className="subtitle">Average OEE</p>
            </div>
            <div className="kpi-block">
              <span className="value">{displayedMachines.length}</span>
              <p className="subtitle">Machines Tracking</p>
            </div>
          </div>
        </div>

        <div className="col-2">
           <div className="card module-deals">
            <h3>Detailed Status</h3>
            <ul className="list-deals">
              <li className="table-header">
                <span>ID</span><span>Status</span><span>Temp</span><span>OEE</span>
              </li>
              {displayedMachines.map(m => (
                <li key={m.machine_id}>
                  <span style={{ fontWeight:'600', color: m.calculated_metrics.status === 'Running' ? '#fff' : '#ff5252' }}>
                    {m.machine_id}
                  </span>
                  <span>{m.calculated_metrics.status}</span>
                  <span>{m.raw_metrics.temperature_celsius}°C</span>
                  <span style={{ fontWeight:'600', color: '#fff' }}>{m.calculated_metrics.oee_percentage}%</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="col-3">
          <div className="top-row">
            <div className="card module-social">
              <h3>Peak Heat</h3>
              <div className="split-kpi"><div><span className="value">{maxTemp}</span><span className="suffix">°C</span></div></div>
            </div>
            <div className="card module-website">
              <h3>Peak Vibration</h3>
              <div className="split-kpi"><div><span className="value">{maxVib}</span><span className="suffix">mm/s</span></div></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}