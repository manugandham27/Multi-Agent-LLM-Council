'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { History as HistoryIcon, Search, Filter, Calendar, Award, ChevronRight, CheckCircle2 } from 'lucide-react';

export default function HistoryPage() {
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [category, setCategory] = useState('All');

  const fetchHistory = async () => {
    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      let url = `${apiUrl}/questions?limit=50`;
      if (category !== 'All') url += `&category=${encodeURIComponent(category)}`;
      if (search) url += `&search=${encodeURIComponent(search)}`;

      let res;
      try {
        res = await fetch(url);
        if (!res.ok) throw new Error('Remote fetch failed');
      } catch (e) {
        let fallbackUrl = `/api/questions?limit=50`;
        if (category !== 'All') fallbackUrl += `&category=${encodeURIComponent(category)}`;
        if (search) fallbackUrl += `&search=${encodeURIComponent(search)}`;
        res = await fetch(fallbackUrl);
      }
      const data = await res.json();
      setQuestions(data.items || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [category, search]);

  const categories = ['All', 'Computer Science', 'Programming', 'Mathematics', 'Science', 'General Knowledge'];

  return (
    <div className="space-y-8 pb-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center space-x-3">
            <HistoryIcon className="w-8 h-8 text-blue-400" />
            <span>Question History & Audit Log</span>
          </h1>
          <p className="text-slate-400 text-sm mt-1">
            Review past questions solved by the Council, inspect individual reasoning, and trace consensus calculations.
          </p>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-wrap items-center gap-4 bg-slate-900/80 p-4 rounded-2xl border border-slate-800 glass-panel">
        <div className="flex-1 relative min-w-[240px]">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search question text or category..."
            className="w-full pl-9 pr-4 py-2 rounded-xl bg-slate-950 border border-slate-800 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div className="flex items-center space-x-2">
          <Filter className="w-4 h-4 text-slate-500" />
          <div className="flex space-x-1 overflow-x-auto py-1">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => setCategory(cat)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold whitespace-nowrap transition-all ${
                  category === cat
                    ? 'bg-blue-600/20 text-blue-400 border border-blue-500/30'
                    : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Questions List */}
      {loading ? (
        <div className="p-12 text-center text-slate-500">Loading solved questions history...</div>
      ) : questions.length === 0 ? (
        <div className="p-12 text-center text-slate-500 rounded-2xl border border-dashed border-slate-800">
          No past solved questions found. Try solving your first question!
        </div>
      ) : (
        <div className="space-y-4">
          {questions.map((q) => {
            const consensus = q.consensusResult;
            const modelsCount = q.modelResponses?.length || 0;
            return (
              <Link
                key={q.id}
                href={`/history/${q.id}`}
                className="block p-5 rounded-2xl border border-slate-800 bg-slate-900/60 hover:bg-slate-900 hover:border-slate-700 transition-all space-y-3 glass-panel group"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-xs font-bold text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded-full border border-blue-500/20">
                    {q.category}
                  </span>
                  <div className="flex items-center space-x-3 text-xs text-slate-500">
                    <span className="flex items-center space-x-1">
                      <Calendar className="w-3.5 h-3.5" />
                      <span>{new Date(q.createdAt).toLocaleDateString()}</span>
                    </span>
                  </div>
                </div>

                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-slate-100 text-lg group-hover:text-blue-300 transition-colors">
                    {q.questionText}
                  </h3>
                  <ChevronRight className="w-5 h-5 text-slate-500 group-hover:text-blue-400 transition-transform group-hover:translate-x-1 shrink-0 ml-4" />
                </div>

                <div className="flex flex-wrap items-center justify-between border-t border-slate-800/60 pt-3 text-xs">
                  <div className="flex items-center space-x-4">
                    <span className="text-slate-300 font-medium">
                      Verdict: <strong className="text-blue-400 font-bold">Option {consensus?.finalAnswer || 'N/A'}</strong>
                    </span>
                    <span className="text-slate-400">
                      Consensus: <strong className="text-emerald-400">{consensus?.consensusPercentage || 0}%</strong>
                    </span>
                    <span className="text-slate-400">
                      Models: <strong className="text-slate-200">{modelsCount}</strong>
                    </span>
                  </div>

                  <span className="text-slate-500 capitalize">{q.consensusStrategy} Strategy</span>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}
