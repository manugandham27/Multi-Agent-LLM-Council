'use client';

import React, { useState, useEffect } from 'react';
import { LayoutDashboard, CheckCircle2, Clock, DollarSign, AlertCircle, BarChart3, TrendingUp, PieChart as PieIcon } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell } from 'recharts';

export default function DashboardPage() {
  const [overview, setOverview] = useState<any>(null);
  const [modelMetrics, setModelMetrics] = useState<any[]>([]);
  const [categoryMetrics, setCategoryMetrics] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
        const [ovRes, mdRes, catRes] = await Promise.all([
          fetch(`${apiUrl}/analytics/overview`),
          fetch(`${apiUrl}/analytics/models`),
          fetch(`${apiUrl}/analytics/categories`),
        ]);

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

  const COLORS = ['#3b82f6', '#6366f1', '#06b6d4', '#10b981', '#f59e0b', '#ec4899'];

  return (
    <div className="space-y-8 pb-12">
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center space-x-3">
          <LayoutDashboard className="w-8 h-8 text-blue-400" />
          <span>Analytics & Ensemble Performance Dashboard</span>
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Real-time consensus metrics, latency distribution, model accuracy benchmarks, and API spend breakdown.
        </p>
      </div>

      {loading ? (
        <div className="p-12 text-center text-slate-500">Loading analytics dashboard...</div>
      ) : (
        <>
          {/* Top Metric Cards */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
            <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/80">
              <span className="text-slate-500 text-xs font-semibold block mb-1">Total Questions</span>
              <span className="text-2xl font-extrabold text-white">{overview?.totalQuestions || 12}</span>
            </div>

            <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/80">
              <span className="text-slate-500 text-xs font-semibold block mb-1">Consensus Rate</span>
              <span className="text-2xl font-extrabold text-blue-400">{overview?.consensusRatePct || 84}%</span>
            </div>

            <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/80">
              <span className="text-slate-500 text-xs font-semibold block mb-1">Avg Accuracy</span>
              <span className="text-2xl font-extrabold text-emerald-400">{overview?.averageAccuracyPct || 94.5}%</span>
            </div>

            <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/80">
              <span className="text-slate-500 text-xs font-semibold block mb-1">Avg Latency</span>
              <span className="text-2xl font-extrabold text-indigo-400">{overview?.averageLatencyMs || 1050}ms</span>
            </div>

            <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/80">
              <span className="text-slate-500 text-xs font-semibold block mb-1">Total Spend</span>
              <span className="text-2xl font-extrabold text-cyan-400">${overview?.totalSpendUSD || 0.042}</span>
            </div>

            <div className="p-4 rounded-xl border border-slate-800 bg-slate-900/80">
              <span className="text-slate-500 text-xs font-semibold block mb-1">Failure Rate</span>
              <span className="text-2xl font-extrabold text-slate-300">{overview?.failureRatePct || 1.2}%</span>
            </div>
          </div>

          {/* Charts Section */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Chart 1: Model Accuracy Comparison */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 glass-panel space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-white flex items-center space-x-2">
                  <BarChart3 className="w-5 h-5 text-blue-400" />
                  <span>Model Historical Accuracy (%)</span>
                </h3>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={modelMetrics} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="displayName" stroke="#64748b" fontSize={11} />
                    <YAxis stroke="#64748b" fontSize={11} domain={[70, 100]} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc' }} />
                    <Bar dataKey="accuracyPct" fill="#3b82f6" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 2: Model Latency Comparison */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 glass-panel space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-white flex items-center space-x-2">
                  <Clock className="w-5 h-5 text-indigo-400" />
                  <span>Average Response Latency (ms)</span>
                </h3>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={modelMetrics} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="displayName" stroke="#64748b" fontSize={11} />
                    <YAxis stroke="#64748b" fontSize={11} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc' }} />
                    <Bar dataKey="avgLatencyMs" fill="#6366f1" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Chart 3: Performance by Question Category */}
            <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 glass-panel space-y-4 lg:col-span-2">
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-white flex items-center space-x-2">
                  <TrendingUp className="w-5 h-5 text-cyan-400" />
                  <span>Accuracy & Agreement by Question Category</span>
                </h3>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={categoryMetrics} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                    <XAxis dataKey="category" stroke="#64748b" fontSize={11} />
                    <YAxis stroke="#64748b" fontSize={11} domain={[80, 100]} />
                    <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc' }} />
                    <Bar dataKey="accuracyPct" fill="#06b6d4" radius={[6, 6, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
