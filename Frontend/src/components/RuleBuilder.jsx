import React from 'react';

export default function RuleBuilder({ 
  systemConfig, editingLine, setEditingLine, scriptCode, setScriptCode, saveStatus, onSave 
}) {
  
  const getMetricIcon = (metricId) => {
    if (!systemConfig) return '';
    const metric = systemConfig.metrics.find(m => m.id === metricId);
    return metric ? `${metric.icon} ${metric.name}` : metricId;
  };

  const addRule = () => {
    setScriptCode([...(Array.isArray(scriptCode) ? scriptCode : []), {
      id: Date.now(), metric: '', operator: '>', value: 0, status: 'Warning'
    }]);
  };

  const updateRule = (index, field, value) => {
    const newRules = [...scriptCode];
    newRules[index][field] = value;
    setScriptCode(newRules);
  };

  const deleteRule = (index) => {
    setScriptCode(scriptCode.filter((_, i) => i !== index));
  };

  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      
      {/* HEADER */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '25px' }}>
        <div>
          <h2 style={{ color: '#fff', margin: 0, fontSize: '1.5rem' }}>Visual Rule Builder</h2>
          <p style={{ color: '#8b92b2', margin: '5px 0 0 0', fontSize: '0.9rem' }}>Drag and drop sensors to create logic gates.</p>
        </div>
        <div style={{ display: 'flex', gap: '15px', alignItems: 'center' }}>
          {saveStatus && <span style={{ color: '#00e676', fontWeight: 'bold' }}>{saveStatus}</span>}
          <select className="line-selector" value={editingLine} onChange={(e) => setEditingLine(e.target.value)}>
            {Object.entries(systemConfig.lines).map(([id, name]) => (
              <option key={id} value={id}>{id} - {name}</option>
            ))}
          </select>
          <button className="btn-save" onClick={onSave}>🚀 Deploy Rules</button>
        </div>
      </div>

      <div className="dnd-container">
        
        {/* DRAG SIDEBAR */}
        <div className="dnd-sidebar">
          <h3 style={{ marginTop: 0, color: '#fff', fontSize: '0.95rem', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '10px' }}>Sensors</h3>
          {systemConfig.metrics.map(metric => (
            <div 
              key={metric.id}
              className="draggable-pill" 
              draggable 
              onDragStart={(e) => e.dataTransfer.setData('metric', metric.id)}
            >
              <span style={{ fontSize: '1.2rem' }}>{metric.icon}</span> 
              {metric.name} <span style={{ color: '#8b92b2', fontSize: '0.8rem' }}>({metric.unit})</span>
            </div>
          ))}
        </div>

        {/* DROP WORKSPACE */}
        <div className="dnd-workspace">
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
            <h3 style={{ margin: 0, color: '#fff', fontSize: '1.1rem' }}>Active Conditions</h3>
            <button className="btn-add-rule" onClick={addRule}>+ Add Blank Rule</button>
          </div>

          {Array.isArray(scriptCode) && scriptCode.length === 0 && (
             <div style={{ textAlign: 'center', padding: '40px', color: '#6b7280', border: '2px dashed #2a2d40', borderRadius: '10px' }}>
               No rules configured for this line. Click "Add Blank Rule" to start.
             </div>
          )}

          {Array.isArray(scriptCode) && scriptCode.map((rule, index) => (
            <div key={rule.id} className="rule-row">
              <span className="rule-label">IF</span>
              
              <div 
                className={`drop-zone ${rule.metric ? 'filled' : 'empty'}`}
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  updateRule(index, 'metric', e.dataTransfer.getData('metric'));
                }}
              >
                {rule.metric ? getMetricIcon(rule.metric) : 'Drop Sensor Here...'}
              </div>

              <select className="rule-input" value={rule.operator} onChange={(e) => updateRule(index, 'operator', e.target.value)}>
                <option value=">">Greater Than (&gt;)</option>
                <option value="<">Less Than (&lt;)</option>
                <option value="==">Equals (==)</option>
                <option value=">=">Greater or Equal (&ge;)</option>
                <option value="<=">Less or Equal (&le;)</option>
              </select>

              <input type="number" className="rule-input number" value={rule.value} onChange={(e) => updateRule(index, 'value', e.target.value)} />

              <span className="rule-label">THEN</span>

              <select className={`rule-input status-select ${rule.status ? rule.status.toLowerCase() : ''}`} value={rule.status} onChange={(e) => updateRule(index, 'status', e.target.value)}>
                {systemConfig.statuses.map(status => (
                  <option key={status} value={status}>Set {status}</option>
                ))}
              </select>

              <button className="btn-delete-rule" onClick={() => deleteRule(index)} title="Delete Rule">✖</button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}