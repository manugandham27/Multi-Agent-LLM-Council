'use client';

import React, { useState, useEffect } from 'react';
import { Settings, Save, AlertCircle, Shield, Check } from 'lucide-react';

export default function SettingsPage() {
  const [settings, setSettings] = useState<Record<string, string>>({
    demo_mode: 'true',
    default_consensus_strategy: 'HYBRID',
    default_routing_mode: 'BALANCED',
    judge_model_id: 'gpt-4o',
    request_timeout_ms: '15000',
  });
  const [loading, setLoading] = useState(true);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    const fetchSettings = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
        const res = await fetch(`${apiUrl}/settings`);
        const data = await res.json();
        setSettings(data || {});
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };

    fetchSettings();
  }, []);

  const handleSave = async () => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      await fetch(`${apiUrl}/settings`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(settings),
      });
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (e) {
      alert('Failed to save settings');
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center space-x-3">
          <Settings className="w-8 h-8 text-blue-400" />
          <span>Admin & Platform Settings</span>
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Configure default consensus strategies, routing rules, request timeouts, and demo mode.
        </p>
      </div>

      {loading ? (
        <div className="p-12 text-center text-slate-500">Loading settings...</div>
      ) : (
        <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 space-y-6 glass-panel">
          {saved && (
            <div className="p-3 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-semibold flex items-center space-x-2">
              <Check className="w-4 h-4" />
              <span>Settings updated successfully!</span>
            </div>
          )}

          {/* Demo Mode Toggle */}
          <div className="flex items-center justify-between p-4 rounded-xl bg-slate-950 border border-slate-800">
            <div>
              <span className="text-sm font-bold text-slate-200 block">Demo Mode (Simulated LLMs)</span>
              <span className="text-xs text-slate-400 block mt-0.5">
                When active, returns deterministic simulated responses to test UI without consuming API tokens.
              </span>
            </div>
            <input
              type="checkbox"
              checked={settings.demo_mode === 'true'}
              onChange={(e) => setSettings({ ...settings, demo_mode: e.target.checked ? 'true' : 'false' })}
              className="w-5 h-5 rounded bg-slate-900 border-slate-700 text-blue-600 focus:ring-blue-500"
            />
          </div>

          {/* Default Consensus Strategy */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
              Default Consensus Strategy
            </label>
            <select
              value={settings.default_consensus_strategy || 'HYBRID'}
              onChange={(e) => setSettings({ ...settings, default_consensus_strategy: e.target.value })}
              className="w-full rounded-xl bg-slate-950 border border-slate-800 p-3 text-sm text-slate-100 focus:outline-none focus:border-blue-500"
            >
              <option value="HYBRID">Hybrid (Majority + Weighted + Judge)</option>
              <option value="MAJORITY">Simple Majority</option>
              <option value="WEIGHTED">Weighted Voting</option>
              <option value="JUDGE">Judge Verifier Only</option>
            </select>
          </div>

          {/* Default Routing Mode */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
              Default Adaptive Routing Mode
            </label>
            <select
              value={settings.default_routing_mode || 'BALANCED'}
              onChange={(e) => setSettings({ ...settings, default_routing_mode: e.target.value })}
              className="w-full rounded-xl bg-slate-950 border border-slate-800 p-3 text-sm text-slate-100 focus:outline-none focus:border-blue-500"
            >
              <option value="FAST">FAST (1-2 fast models)</option>
              <option value="BALANCED">BALANCED (3 balanced models)</option>
              <option value="ACCURATE">ACCURATE (5+ models + judge)</option>
            </select>
          </div>

          {/* Judge Model ID */}
          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
              Designated Judge Model ID
            </label>
            <input
              type="text"
              value={settings.judge_model_id || 'gpt-4o'}
              onChange={(e) => setSettings({ ...settings, judge_model_id: e.target.value })}
              className="w-full rounded-xl bg-slate-950 border border-slate-800 p-3 text-sm text-slate-100 focus:outline-none focus:border-blue-500"
            />
          </div>

          {/* Save Button */}
          <button
            onClick={handleSave}
            className="w-full bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold py-3 px-6 rounded-xl shadow-lg transition-all flex items-center justify-center space-x-2"
          >
            <Save className="w-5 h-5" />
            <span>Save Application Settings</span>
          </button>
        </div>
      )}
    </div>
  );
}
