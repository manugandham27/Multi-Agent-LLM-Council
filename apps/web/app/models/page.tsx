'use client';

import React, { useState, useEffect } from 'react';
import { Cpu, CheckCircle2, AlertCircle, RefreshCw, ToggleLeft, ToggleRight, DollarSign, Clock, Zap } from 'lucide-react';

export default function ModelsPage() {
  const [models, setModels] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [testingId, setTestingId] = useState<string | null>(null);

  const fetchModels = async () => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const res = await fetch(`${apiUrl}/models`);
      const data = await res.json();
      setModels(data || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchModels();
  }, []);

  const handleToggle = async (id: string, currentEnabled: boolean) => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      await fetch(`${apiUrl}/models/${id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isEnabled: !currentEnabled }),
      });
      fetchModels();
    } catch (e) {
      console.error(e);
    }
  };

  const handleTestConnection = async (id: string) => {
    setTestingId(id);
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      const res = await fetch(`${apiUrl}/models/${id}/test`, { method: 'POST' });
      const data = await res.json();
      alert(`Connection test for ${data.displayName}: ${data.status.toUpperCase()} (${data.latencyMs}ms)`);
    } catch (e) {
      alert('Connection test failed');
    } finally {
      setTestingId(null);
    }
  };

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center space-x-3">
            <Cpu className="w-8 h-8 text-blue-400" />
            <span>Model Registry & Comparison</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Manage provider credentials, measure model reliability, test latencies, and configure token pricing.
          </p>
        </div>

        <button
          onClick={fetchModels}
          className="bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 px-4 py-2 rounded-xl text-xs font-semibold flex items-center space-x-2 transition-all"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh Status</span>
        </button>
      </div>

      {loading ? (
        <div className="p-12 text-center text-slate-500">Loading model registry...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {models.map((m) => (
            <div
              key={m.id}
              className={`rounded-2xl border p-6 space-y-4 bg-slate-900/80 backdrop-blur-sm transition-all ${
                m.isEnabled ? 'border-slate-800' : 'border-slate-800/40 opacity-60'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-xl bg-blue-600/10 border border-blue-500/20 flex items-center justify-center font-bold text-xs uppercase text-blue-400">
                    {m.provider.slice(0, 2)}
                  </div>
                  <div>
                    <h3 className="font-bold text-slate-100 text-base">{m.displayName}</h3>
                    <span className="text-xs text-slate-400 capitalize">{m.provider} • {m.modelId}</span>
                  </div>
                </div>

                <button
                  onClick={() => handleToggle(m.id, m.isEnabled)}
                  className="text-slate-400 hover:text-white transition-colors"
                >
                  {m.isEnabled ? (
                    <ToggleRight className="w-8 h-8 text-blue-500" />
                  ) : (
                    <ToggleLeft className="w-8 h-8 text-slate-600" />
                  )}
                </button>
              </div>

              {/* Model Stats */}
              <div className="grid grid-cols-2 gap-3 py-3 border-t border-b border-slate-800/60 text-xs">
                <div>
                  <span className="text-slate-500 block mb-0.5">Historical Acc.</span>
                  <span className="font-bold text-slate-200 text-sm">
                    {Math.round((m.historicalAccuracy || 0.95) * 100)}%
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block mb-0.5">Avg Latency</span>
                  <span className="font-bold text-slate-200 text-sm">{m.avgLatencyMs || 850}ms</span>
                </div>
                <div>
                  <span className="text-slate-500 block mb-0.5">Input Cost / 1k</span>
                  <span className="font-semibold text-slate-300">${m.costPer1kInputTokens}</span>
                </div>
                <div>
                  <span className="text-slate-500 block mb-0.5">Output Cost / 1k</span>
                  <span className="font-semibold text-slate-300">${m.costPer1kOutputTokens}</span>
                </div>
              </div>

              {/* Action */}
              <div className="flex items-center justify-between pt-1">
                <span className="text-xs text-slate-400">
                  Total Solved: <strong className="text-slate-200">{m.totalAnswered || 0}</strong>
                </span>

                <button
                  onClick={() => handleTestConnection(m.id)}
                  disabled={testingId === m.id}
                  className="bg-blue-600/10 hover:bg-blue-600/20 text-blue-400 border border-blue-500/30 text-xs font-semibold px-3 py-1.5 rounded-lg transition-all flex items-center space-x-1.5"
                >
                  <Zap className="w-3.5 h-3.5" />
                  <span>{testingId === m.id ? 'Testing...' : 'Test Connection'}</span>
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
