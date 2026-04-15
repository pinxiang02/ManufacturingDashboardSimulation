import React, { useEffect, useRef } from 'react';

export default function Terminal({ liveLogs }) {
  const terminalEndRef = useRef(null);

  useEffect(() => {
    terminalEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [liveLogs]);

  return (
    <div className="terminal-section">
      <div className="terminal-header">
        <h3>Live Kafka Data Stream (Raw & Enriched)</h3>
      </div>
      <div className="terminal-feed">
        {liveLogs.map((log) => (
          <div key={log.id} className="terminal-line">
            <span className="term-time">[{log.time}]</span>
            <span className={`term-status ${log.status.toLowerCase()}`}> [ {log.status.padEnd(8)} ] </span>
            <span className="term-text">{log.text}</span>
          </div>
        ))}
        <div ref={terminalEndRef} />
      </div>
    </div>
  );
}