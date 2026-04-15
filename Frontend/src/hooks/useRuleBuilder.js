import { useState, useEffect, useCallback } from 'react';

export function useRuleBuilder(editingLine, isActive) {
  const [scriptCode, setScriptCode] = useState([]);
  const [saveStatus, setSaveStatus] = useState('');

  const loadScript = useCallback(async (line) => {
    if (!line) return;
    try {
      const res = await fetch(`http://localhost:8000/api/scripts/${line}`);
      const data = await res.json();
      setScriptCode(data.rules || []);
    } catch (err) {
      console.error("Failed to load rules", err);
    }
  }, []);

  const saveScript = async () => {
    setSaveStatus('Saving...');
    try {
      await fetch(`http://localhost:8000/api/scripts/${editingLine}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rules: scriptCode })
      });
      setSaveStatus('✅ Rules Deployed');
      setTimeout(() => setSaveStatus(''), 3000);
    } catch (err) {
      setSaveStatus('❌ Save Failed');
    }
  };

  useEffect(() => {
    if (isActive) loadScript(editingLine);
  }, [isActive, editingLine, loadScript]);

  return { scriptCode, setScriptCode, saveStatus, saveScript };
}