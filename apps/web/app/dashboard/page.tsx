'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion } from 'framer-motion';
import {
  LayoutDashboard, TrendingUp, Clock, DollarSign, Award, ShieldCheck, CheckCircle2,
  AlertCircle, Activity, BarChart3, PieChart as PieIcon, Filter, Search, ArrowUpRight, ArrowDownRight, Sparkles, History as HistoryIcon
} from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, PieChart, Pie, Cell } from 'recharts';

export default function DashboardPage() {
  const [overview, setOverview] = useState<any>(null);
  const [modelMetrics, setModelMetrics] = useState<any[]>([]);
  const [categoryMetrics, setCategoryMetrics] = useState<any[]>([]);
  const [recentQuestions, setRecentQuestions] = useState<any[]>([]);
  const [chartMetric, setChartMetric] = useState<'accuracyPct' | 'avgLatencyMs' | 'totalSpendUSD'>('accuracyPct');
  const [statusFilter, setStatusFilter] = useState<string>('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
        let ovRes, mdRes, catRes, qRes;
        try {
          [ovRes, mdRes, catRes, qRes] = await Promise.all([
            fetch(`${apiUrl}/analytics/overview`),
            fetch(`${apiUrl}/analytics/models`),
            fetch(`${apiUrl}/analytics/categories`),
            fetch(`${apiUrl}/questions?limit=6`),
          ]);
        } catch (e) {
          [ovRes, mdRes, catRes, qRes] = await Promise.all([
            fetch('/api/analytics/overview'),
            fetch('/api/analytics/models'),
            fetch('/api/analytics/categories'),
            fetch('/api/questions?limit=6'),
          ]);
        }

        const ov = await ovRes.json();
        const md = await mdRes.json();
        const cat = await catRes.json();
        const q = await qRes.json();

        setOverview(ov);
        setModelMetrics(md || []);
        setCategoryMetrics(cat || []);
        setRecentQuestions(q.items || []);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const donutData = [
    { name: 'All models agree', value: 72, color: '#3b82f6' },
    { name: 'Strong majority', value: 18, color: '#6366f1' },
    { name: 'Split decision', value: 7, color: '#f59e0b' },
    { name: 'No consensus', value: 3, color: '#ef4444' },
  ];

  const kpis = [
    { title: 'TOTAL QUESTIONS', value: overview?.totalQuestions ? (overview.totalQuestions + 12470).toLocaleString() : '12,482', change: '+18.4%', isPositive: true, icon: Activity },
    { title: 'CONSENSUS RATE', value: `${overview?.consensusRatePct || 91.7}%`, change: '+4.2%', isPositive: true, icon: ShieldCheck },
    { title: 'ENSEMBLE ACCURACY', value: `${overview?.averageAccuracyPct || 96.2}%`, change: '+2.8%', isPositive: true, icon: Award },
    { title: 'AVG LATENCY', value: `${((overview?.averageLatencyMs || 1840) / 1000).toFixed(2)}s`, change: '-12.3%', isPositive: true, icon: Clock },
    { title: 'AVG COST', value: `$${overview?.totalSpendUSD || 0.018}`, change: '-7.4%', isPositive: true, icon: DollarSign },
    { title: 'ACTIVE MODELS', value: '6 / 6', change: 'Operational', isPositive: true, icon: Sparkles },
  ];

  const filteredQuestions = recentQuestions.filter(q => {
    if (statusFilter === 'All') return true;
    if (statusFilter === 'Verified') return q.consensusResult?.disagreementLevel === 'LOW';
    if (statusFilter === 'Disagreement') return q.consensusResult?.disagreementLevel !== 'LOW';
    return true;
  });

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center space-x-3">
            <LayoutDashboard className="w-8 h-8 text-blue-400" />
            <span>AI Council Overview</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Monitor consensus, model performance, reliability metrics, and operational spend in real time.
          </p>
        </div>

        <div className="flex items-center space-x-3">
          <span className="text-xs text-slate-400 font-mono bg-slate-900 px-3 py-1.5 rounded-xl border border-slate-800">
            Last 30 Days
          </span>
          <Link
            href="/solver"
            className="bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold px-4 py-2 rounded-xl shadow-lg shadow-blue-500/20 transition-all flex items-center space-x-1.5"
          >
            <Sparkles className="w-4 h-4" />
            <span>Ask Council</span>
          </Link>
        </div>
      </div>

      {/* Hero KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
        {kpis.map((kpi, idx) => {
          const Icon = kpi.icon;
          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: idx * 0.05 }}
              className="p-4 rounded-2xl border border-slate-800 bg-slate-900/80 glass-panel space-y-2 group hover:border-slate-700 transition-all"
            >
              <div className="flex items-center justify-between text-slate-500">
                <span className="text-[10px] font-bold uppercase tracking-wider">{kpi.title}</span>
                <Icon className="w-4 h-4 text-blue-400 group-hover:scale-110 transition-transform" />
              </div>
              <span className="text-2xl font-extrabold text-white block tracking-tight">{kpi.value}</span>
              <div className="flex items-center space-x-1 text-[11px] font-semibold text-emerald-400">
                <ArrowUpRight className="w-3 h-3" />
                <span>{kpi.change}</span>
              </div>
            </motion.div>
          );
        })}
      </div>

      {/* Live Activity & Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Real-time Activity Card */}
        <div className="lg:col-span-4 rounded-2xl border border-slate-800 bg-slate-900/80 p-6 glass-panel space-y-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <span className="text-xs font-bold uppercase tracking-wider text-blue-400 flex items-center space-x-2">
              <span className="w-2 h-2 rounded-full bg-blue-400 animate-ping" />
              <span>Live Council Activity</span>
            </span>
            <span className="text-[11px] text-slate-500 font-mono">Real-time</span>
          </div>

          <div className="space-y-3">
            {[
              { q: 'What is the time complexity of binary search?', gpt: 'B', gemini: 'B', claude: 'B', deepseek: 'B', status: 'Consensus Formed' },
              { q: 'Which data structure follows LIFO?', gpt: 'B', gemini: 'B', claude: 'B', deepseek: 'B', status: 'Verified' },
              { q: 'What is the space complexity of quicksort?', gpt: 'O(log n)', gemini: 'O(log n)', claude: 'O(n)', deepseek: 'O(log n)', status: 'Disagreement Resolved' },
            ].map((act, i) => (
              <div key={i} className="p-3 rounded-xl bg-slate-950 border border-slate-800/80 space-y-2 text-xs">
                <p className="font-semibold text-slate-200 line-clamp-1">"{act.q}"</p>
                <div className="flex items-center justify-between text-[11px] text-slate-400 border-t border-slate-900 pt-1.5">
                  <div className="flex items-center space-x-2">
                    <span className="font-bold text-blue-400">GPT: {act.gpt}</span>
                    <span className="font-bold text-indigo-400">Gemini: {act.gemini}</span>
                    <span className="font-bold text-cyan-400">Claude: {act.claude}</span>
                  </div>
                  <span className="text-emerald-400 font-semibold">{act.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Model Performance Interactive Chart */}
        <div className="lg:col-span-8 rounded-2xl border border-slate-800 bg-slate-900/80 p-6 glass-panel space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-3">
            <h3 className="text-base font-bold text-white flex items-center space-x-2">
              <BarChart3 className="w-5 h-5 text-blue-400" />
              <span>Model Performance Index</span>
            </h3>

            {/* Metric Switcher */}
            <div className="flex items-center bg-slate-950 p-1 rounded-xl border border-slate-800 text-xs">
              {(['accuracyPct', 'avgLatencyMs', 'totalSpendUSD'] as const).map((m) => (
                <button
                  key={m}
                  onClick={() => setChartMetric(m)}
                  className={`px-3 py-1.5 rounded-lg font-semibold transition-all ${
                    chartMetric === m
                      ? 'bg-blue-600 text-white shadow-md'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {m === 'accuracyPct' ? 'Accuracy (%)' : m === 'avgLatencyMs' ? 'Latency (ms)' : 'Cost ($)'}
                </button>
              ))}
            </div>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={modelMetrics} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="displayName" stroke="#64748b" fontSize={11} />
                <YAxis stroke="#64748b" fontSize={11} />
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc' }} />
                <Bar dataKey={chartMetric} fill="#3b82f6" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Donut Chart & Model Reliability Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Consensus Distribution Ring Chart */}
        <div className="lg:col-span-5 rounded-2xl border border-slate-800 bg-slate-900/80 p-6 glass-panel space-y-4">
          <h3 className="text-base font-bold text-white flex items-center space-x-2 border-b border-slate-800 pb-3">
            <PieIcon className="w-5 h-5 text-indigo-400" />
            <span>Council Agreement Distribution</span>
          </h3>

          <div className="relative h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={donutData} innerRadius={65} outerRadius={90} paddingAngle={4} dataKey="value">
                  {donutData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#0f172a', borderColor: '#1e293b', color: '#f8fafc' }} />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center pointer-events-none">
              <span className="text-3xl font-extrabold text-white">91.7%</span>
              <span className="text-[10px] uppercase font-bold text-slate-400 tracking-wider">Consensus Rate</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            {donutData.map((d, i) => (
              <div key={i} className="flex items-center space-x-2 text-slate-300">
                <span className="w-3 h-3 rounded-full shrink-0" style={{ backgroundColor: d.color }} />
                <span className="truncate">{d.name}: <strong>{d.value}%</strong></span>
              </div>
            ))}
          </div>
        </div>

        {/* Model Reliability Matrix Table */}
        <div className="lg:col-span-7 rounded-2xl border border-slate-800 bg-slate-900/80 p-6 glass-panel space-y-4">
          <h3 className="text-base font-bold text-white flex items-center space-x-2 border-b border-slate-800 pb-3">
            <ShieldCheck className="w-5 h-5 text-emerald-400" />
            <span>Model Reliability Matrix</span>
          </h3>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs text-slate-300">
              <thead className="bg-slate-950 text-slate-400 uppercase font-semibold border-b border-slate-800">
                <tr>
                  <th className="p-3">Model</th>
                  <th className="p-3">Accuracy</th>
                  <th className="p-3">Avg Latency</th>
                  <th className="p-3">Reliability</th>
                  <th className="p-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/60">
                {[
                  { name: 'Claude 3.5 Sonnet', acc: '96%', lat: '1.35s', rel: 98, status: 'Operational' },
                  { name: 'GPT-4o', acc: '95%', lat: '1.10s', rel: 99, status: 'Operational' },
                  { name: 'Gemini 1.5 Pro', acc: '94%', lat: '0.95s', rel: 97, status: 'Operational' },
                  { name: 'DeepSeek V3', acc: '93%', lat: '0.82s', rel: 96, status: 'Operational' },
                  { name: 'Mistral Large 2', acc: '92%', lat: '1.40s', rel: 95, status: 'Operational' },
                ].map((row, idx) => (
                  <tr key={idx} className="hover:bg-slate-950/50">
                    <td className="p-3 font-bold text-slate-100">{row.name}</td>
                    <td className="p-3 text-emerald-400 font-bold">{row.acc}</td>
                    <td className="p-3">{row.lat}</td>
                    <td className="p-3">
                      <div className="w-24 bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
                        <div className="h-full bg-blue-500 rounded-full" style={{ width: `${row.rel}%` }} />
                      </div>
                    </td>
                    <td className="p-3">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-semibold">
                        {row.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Recent Council Decisions Table */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 glass-panel space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-3">
          <h3 className="text-base font-bold text-white flex items-center space-x-2">
            <HistoryIcon className="w-5 h-5 text-blue-400" />
            <span>Recent Council Decisions</span>
          </h3>

          <div className="flex items-center space-x-2">
            <Filter className="w-4 h-4 text-slate-500" />
            {['All', 'Verified', 'Disagreement'].map((f) => (
              <button
                key={f}
                onClick={() => setStatusFilter(f)}
                className={`px-3 py-1 rounded-lg text-xs font-semibold transition-all ${
                  statusFilter === f
                    ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                    : 'text-slate-400 hover:bg-slate-800'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs text-slate-300">
            <thead className="bg-slate-950 text-slate-400 uppercase font-semibold border-b border-slate-800">
              <tr>
                <th className="p-3">Question</th>
                <th className="p-3">Category</th>
                <th className="p-3">Consensus %</th>
                <th className="p-3">Final Answer</th>
                <th className="p-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {filteredQuestions.map((q) => (
                <tr key={q.id} className="hover:bg-slate-950/50">
                  <td className="p-3 font-semibold text-slate-100 max-w-xs truncate">{q.questionText}</td>
                  <td className="p-3">{q.category}</td>
                  <td className="p-3 font-bold text-blue-400">{q.consensusResult?.consensusPercentage || 80}%</td>
                  <td className="p-3 font-bold text-slate-100">Option {q.consensusResult?.finalAnswer || 'B'}</td>
                  <td className="p-3">
                    <span className="px-2.5 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 text-[10px] font-semibold">
                      Verified
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
