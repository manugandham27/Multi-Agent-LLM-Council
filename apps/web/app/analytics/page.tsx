'use client';

import React, { useState, useEffect } from 'react';
import { TrendingUp, BarChart3, Clock, DollarSign, Activity, PieChart as PieIcon, ShieldCheck } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, LineChart, Line } from 'recharts';

export default function AnalyticsPage() {
  const [overview, setOverview] = useState<any>(null);
  const [modelMetrics, setModelMetrics] = useState<any[]>([]);
  const [categoryMetrics, setCategoryMetrics] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
        let ovRes, mdRes, catRes;
        try {
          [ovRes, mdRes, catRes] = await Promise.all([
            fetch(`${apiUrl}/analytics/overview`),
            fetch(`${apiUrl}/analytics/models`),
            fetch(`${apiUrl}/analytics/categories`),
          ]);
          if (!ovRes.ok) throw new Error('Remote fetch failed');
        } catch (e) {
          [ovRes, mdRes, catRes] = await Promise.all([
            fetch('/api/analytics/overview'),
            fetch('/api/analytics/models'),
            fetch('/api/analytics/categories'),
          ]);
        }

        const ov = await ovRes.json();
        const md = await mdRes.json();
        const cat = await catRes.json();

        setOverview(ov);
        setModelMetrics(md || []);
        setCategoryMetrics(cat || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const trendData = [
    { day: 'Mon', accuracy: 94, consensus: 88, latency: 1.4, cost: 0.012 },
    { day: 'Tue', accuracy: 95, consensus: 91, latency: 1.2, cost: 0.015 },
    { day: 'Wed', accuracy: 93, consensus: 87, latency: 1.5, cost: 0.014 },
    { day: 'Thu', accuracy: 96, consensus: 93, latency: 1.1, cost: 0.018 },
    { day: 'Fri', accuracy: 97, consensus: 94, latency: 1.0, cost: 0.016 },
    { day: 'Sat', accuracy: 95, consensus: 92, latency: 1.3, cost: 0.013 },
    { day: 'Sun', accuracy: 96, consensus: 92, latency: 1.1, cost: 0.017 },
  ];

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center space-x-3">
          <TrendingUp className="w-8 h-8 text-blue-400" />
          <span>Advanced Ensemble Analytics</span>
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Deep-dive analysis into multi-LLM consensus trends, latency distribution, accuracy benchmarks, and API costs.
        </p>
      </div>

      {loading ? (
        <div className="p-12 text-center text-slate-500">Loading analytics engine...</div>
      ) : (
        <div className="space-y-8">
          {/* Trend Chart 1: Accuracy & Consensus Over Time */}
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 glass-panel space-y-4">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white flex items-center space-x-2">
                <ShieldCheck className="w-5 h-5 text-emerald-400" />
                <span>Accuracy & Consensus Trend Over Time (%)</span>
              </h3>
            </div>

            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={trendData} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                  <XAxis dataKey="day" stroke="#64748b" fontSize={11} />
                  <YAxis stroke="#64748b" fontSize={11} domain={[80, 100]} />
                  <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b' }} />
                  <Line type="monotone" dataKey="accuracy" stroke="#10b981" strokeWidth={3} dot={{ r: 4 }} name="Accuracy (%)" />
                  <Line type="monotone" dataKey="consensus" stroke="#3b82f6" strokeWidth={3} dot={{ r: 4 }} name="Consensus (%)" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Trend Chart 2: Latency vs Spend Trend */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 glass-panel space-y-4">
              <h3 className="text-base font-bold text-white flex items-center space-x-2 border-b border-slate-800 pb-3">
                <Clock className="w-5 h-5 text-indigo-400" />
                <span>Average Response Latency Trend (s)</span>
              </h3>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="day" stroke="#64748b" fontSize={11} />
                    <YAxis stroke="#64748b" fontSize={11} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b' }} />
                    <Line type="monotone" dataKey="latency" stroke="#6366f1" strokeWidth={2.5} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 glass-panel space-y-4">
              <h3 className="text-base font-bold text-white flex items-center space-x-2 border-b border-slate-800 pb-3">
                <DollarSign className="w-5 h-5 text-cyan-400" />
                <span>API Cost Trend ($)</span>
              </h3>
              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={trendData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="day" stroke="#64748b" fontSize={11} />
                    <YAxis stroke="#64748b" fontSize={11} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b' }} />
                    <Line type="monotone" dataKey="cost" stroke="#06b6d4" strokeWidth={2.5} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
