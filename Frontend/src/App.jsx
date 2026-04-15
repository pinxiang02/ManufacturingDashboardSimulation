import React, { useState, useEffect } from 'react';
import './App.css';

// Hooks
import { useSystemConfig } from './hooks/useSystemConfig';
import { useMachineData } from './hooks/useMachineData';
import { useLineControl } from './hooks/useLineControl';
import { useRuleBuilder } from './hooks/useRuleBuilder';

// Components
import Dashboard from './components/Dashboard';
import Terminal from './components/Terminal';
import ControlPanel from './components/ControlPanel';
import RuleBuilder from './components/RuleBuilder';

function App() {
  const [currentView, setCurrentView] = useState('dashboard');
  const [selectedLine, setSelectedLine] = useState('All');
  const [editingLine, setEditingLine] = useState('');

  // 1. Fetch Master Config
  const systemConfig = useSystemConfig();

  // 2. Initialize editingLine once config loads
  useEffect(() => {
    if (systemConfig && systemConfig.lines && !editingLine) {
      setEditingLine(Object.keys(systemConfig.lines)[0]);
    }
  }, [systemConfig, editingLine]);

  // 3. Init Hooks
  const { machineMap, liveLogs, wsStatus } = useMachineData();
  const { lineStatuses, toggleLine } = useLineControl(currentView === 'control_panel');
  const { scriptCode, setScriptCode, saveStatus, saveScript } = useRuleBuilder(editingLine, currentView === 'rule_engine');

  // Do not render until the config is loaded from the backend
  if (!systemConfig) return <div style={{ padding: '50px', color: '#fff' }}>Loading System Configuration...</div>;

  return (
    <div className="fullscreen-layout">
      {/* SIDEBAR */}
      <aside className="sidebar">
        <div className="sidebar-header"><h2>Mission Control</h2></div>
        
        <div className="sidebar-section-title">Views</div>
        <ul className="nav-menu">
          <li className={currentView === 'dashboard' ? 'active' : ''} onClick={() => setCurrentView('dashboard')}>📊 Dashboard</li>
          <li className={currentView === 'control_panel' ? 'active' : ''} onClick={() => setCurrentView('control_panel')}>🎛️ Process Control</li>
          <li className={currentView === 'rule_engine' ? 'active' : ''} onClick={() => setCurrentView('rule_engine')}>🧩 Rule Builder</li>
        </ul>

        {currentView === 'dashboard' && (
          <>
            <div className="sidebar-section-title" style={{ marginTop: '20px' }}>Filters</div>
            <ul className="nav-menu">
              <li className={selectedLine === 'All' ? 'active' : ''} onClick={() => setSelectedLine('All')}>🌐 Entire Floor</li>
              {/* Dynamically build sidebar from API config */}
              {Object.entries(systemConfig.lines).map(([id, name]) => (
                <li key={id} className={selectedLine === id ? 'active' : ''} onClick={() => setSelectedLine(id)}>
                  ⚙️ {id} - {name}
                </li>
              ))}
            </ul>
          </>
        )}
        <div className="sidebar-footer"><p>Kafka: {wsStatus}</p></div>
      </aside>

      {/* MAIN CONTENT AREA */}
      <main className="main-content">
        {currentView === 'dashboard' && (
          <>
            <Dashboard machineMap={machineMap} selectedLine={selectedLine} />
            <Terminal liveLogs={liveLogs} />
          </>
        )}

        {currentView === 'control_panel' && (
          <ControlPanel lineStatuses={lineStatuses} toggleLine={toggleLine} />
        )}

        {currentView === 'rule_engine' && (
          <RuleBuilder 
            systemConfig={systemConfig}
            editingLine={editingLine}
            setEditingLine={setEditingLine}
            scriptCode={scriptCode}
            setScriptCode={setScriptCode}
            saveStatus={saveStatus}
            onSave={saveScript}
          />
        )}
      </main>
    </div>
  );
}

export default App;