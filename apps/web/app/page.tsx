'use client';

import React from 'react';
import Link from 'next/link';
import { Sparkles, LayoutDashboard, Cpu, Scale, ShieldCheck, ArrowRight, Layers, CheckCircle2 } from 'lucide-react';

export default function LandingPage() {
  return (
    <div className="space-y-20 py-10">
      {/* Hero Section */}
      <section className="text-center max-w-4xl mx-auto space-y-6">
        <div className="inline-flex items-center space-x-2 px-3 py-1.5 rounded-full bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Next-Generation Multi-LLM Ensemble Platform</span>
        </div>

        <h1 className="text-4xl sm:text-6xl font-extrabold tracking-tight leading-tight text-white">
          One Question. <br />
          <span className="bg-clip-text text-transparent bg-gradient-to-r from-blue-400 via-indigo-400 to-cyan-300">
            Multiple AI Models.
          </span> <br />
          One Better Answer.
        </h1>

        <p className="text-lg sm:text-xl text-slate-400 max-w-2xl mx-auto leading-relaxed">
          Compare leading AI models, measure agreement, detect disagreement, and reach a transparent consensus using weighted voting and independent judge verification.
        </p>

        <div className="flex flex-wrap items-center justify-center gap-4 pt-4">
          <Link
            href="/solver"
            className="bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-500 hover:to-indigo-500 text-white font-bold px-7 py-3.5 rounded-xl shadow-lg shadow-blue-500/25 transition-all flex items-center space-x-2.5 text-base"
          >
            <span>Try LLM Council</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
          <Link
            href="/dashboard"
            className="bg-slate-900 hover:bg-slate-800 text-slate-200 font-semibold px-6 py-3.5 rounded-xl border border-slate-800 transition-all flex items-center space-x-2 text-base"
          >
            <LayoutDashboard className="w-4 h-4 text-slate-400" />
            <span>View Dashboard</span>
          </Link>
        </div>
      </section>

      {/* Interactive Showcase Preview */}
      <section className="rounded-2xl border border-slate-800 bg-slate-900/60 p-6 md:p-8 glass-panel shadow-2xl space-y-6">
        <div className="flex flex-wrap items-center justify-between border-b border-slate-800 pb-4">
          <div>
            <span className="text-xs uppercase tracking-wider text-blue-400 font-bold">Live Example Solved</span>
            <h3 className="text-xl font-bold text-white mt-1">Which data structure follows LIFO?</h3>
          </div>
          <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/30 text-xs font-semibold">
            Consensus: 80% (4/5 Agreed)
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-5 gap-3">
          {[
            { model: 'GPT-4o', ans: 'B (Stack)', conf: '99%', status: 'success' },
            { model: 'Gemini 1.5 Pro', ans: 'B (Stack)', conf: '98%', status: 'success' },
            { model: 'Claude 3.5 Sonnet', ans: 'B (Stack)', conf: '99%', status: 'success' },
            { model: 'Llama 3.1 8B', ans: 'B (Stack)', conf: '95%', status: 'success' },
            { model: 'Mistral Large 2', ans: 'C (Array)', conf: '71%', status: 'disagreed' },
          ].map((m, i) => (
            <div key={i} className={`p-3.5 rounded-xl border ${m.status === 'disagreed' ? 'border-amber-500/30 bg-amber-950/10' : 'border-slate-800 bg-slate-950/80'}`}>
              <span className="text-xs font-bold text-slate-200 block mb-1">{m.model}</span>
              <span className={`text-sm font-bold block ${m.status === 'disagreed' ? 'text-amber-400' : 'text-blue-400'}`}>
                {m.ans}
              </span>
              <span className="text-[11px] text-slate-500 block mt-1">Conf: {m.conf}</span>
            </div>
          ))}
        </div>

        <div className="p-4 rounded-xl bg-blue-950/20 border border-blue-500/30 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <CheckCircle2 className="w-5 h-5 text-blue-400 shrink-0" />
            <span className="text-sm font-semibold text-slate-200">
              Final Verdict: <strong className="text-white">Option B (Stack)</strong> — Verified by Council Hybrid Strategy
            </span>
          </div>
          <Link href="/solver" className="text-xs font-bold text-blue-400 hover:text-blue-300 flex items-center space-x-1">
            <span>Test Your Question</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        </div>
      </section>

      {/* Feature Cards Grid */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/50 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-blue-500/10 border border-blue-500/20 flex items-center justify-center text-blue-400">
            <Layers className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-white">Multi-Provider Orchestration</h3>
          <p className="text-sm text-slate-400 leading-relaxed">
            Query OpenAI, Google Gemini, Anthropic Claude, DeepSeek, Mistral, and local Ollama models in parallel with strict timeout handling.
          </p>
        </div>

        <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/50 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400">
            <Scale className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-white">Hybrid Consensus & Judge</h3>
          <p className="text-sm text-slate-400 leading-relaxed">
            Combines majority voting, weighted confidence scoring, and an independent Judge model to resolve split decisions accurately.
          </p>
        </div>

        <div className="p-6 rounded-2xl border border-slate-800 bg-slate-900/50 space-y-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-500/10 border border-cyan-500/20 flex items-center justify-center text-cyan-400">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <h3 className="text-lg font-bold text-white">Benchmarking & Analytics</h3>
          <p className="text-sm text-slate-400 leading-relaxed">
            Upload custom MCQ datasets to benchmark ensemble accuracy, measure latency, track model costs, and optimize routing.
          </p>
        </div>
      </section>
    </div>
  );
}
