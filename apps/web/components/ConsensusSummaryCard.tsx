'use client';

import React from 'react';
import { Award, ShieldCheck, AlertCircle, Scale, CheckCircle2, ChevronRight } from 'lucide-react';

export interface ConsensusSummaryProps {
  finalAnswer: string;
  finalAnswerText?: string;
  consensusPercentage: number;
  agreeingCount: number;
  totalCount: number;
  disagreementLevel: 'LOW' | 'MEDIUM' | 'HIGH' | string;
  consensusConfidence: number;
  summaryReasoning: string;
  strategyUsed: string;
  voteBreakdown: Record<string, number>;
  judgeResult?: {
    judgeModel: string;
    selectedAnswer: string;
    evaluationReasoning: string;
    confidence: number;
  } | null;
}

export const ConsensusSummaryCard: React.FC<ConsensusSummaryProps> = ({
  finalAnswer,
  finalAnswerText,
  consensusPercentage,
  agreeingCount,
  totalCount,
  disagreementLevel,
  consensusConfidence,
  summaryReasoning,
  strategyUsed,
  voteBreakdown,
  judgeResult,
}) => {
  const disagreementColors: Record<string, string> = {
    LOW: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30',
    MEDIUM: 'bg-amber-500/10 text-amber-400 border-amber-500/30',
    HIGH: 'bg-red-500/10 text-red-400 border-red-500/30',
  };

  const currentDisagreement = disagreementColors[disagreementLevel] || disagreementColors['LOW'];

  return (
    <div className="rounded-2xl border border-blue-500/30 bg-gradient-to-br from-slate-900 via-slate-900/90 to-slate-950 p-6 md:p-8 shadow-2xl shadow-blue-500/10 relative overflow-hidden">
      {/* Glow highlight background */}
      <div className="absolute -top-24 -right-24 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 mb-6 pb-6 border-b border-slate-800">
        <div className="flex items-center space-x-3">
          <div className="w-12 h-12 rounded-xl bg-blue-600/20 border border-blue-500/30 flex items-center justify-center text-blue-400 shadow-inner">
            <Award className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-blue-400">
              Council Consensus Outcome
            </h3>
            <div className="flex items-center space-x-2 mt-0.5">
              <span className="text-2xl font-bold text-white tracking-tight">
                Option {finalAnswer} {finalAnswerText ? `— ${finalAnswerText}` : ''}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <span className={`px-3 py-1 rounded-full text-xs font-semibold border ${currentDisagreement}`}>
            Disagreement: {disagreementLevel}
          </span>
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-blue-500/10 text-blue-300 border border-blue-500/20">
            Strategy: {strategyUsed}
          </span>
        </div>
      </div>

      {/* Primary KPI Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80">
          <span className="text-slate-400 text-xs font-medium block mb-1">Consensus Rate</span>
          <span className="text-2xl font-extrabold text-blue-400">{consensusPercentage}%</span>
        </div>
        <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80">
          <span className="text-slate-400 text-xs font-medium block mb-1">Agreement Ratio</span>
          <span className="text-2xl font-extrabold text-slate-100">{agreeingCount} / {totalCount}</span>
        </div>
        <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80">
          <span className="text-slate-400 text-xs font-medium block mb-1">Consensus Confidence</span>
          <span className="text-2xl font-extrabold text-emerald-400">{Math.round(consensusConfidence * 100)}%</span>
        </div>
        <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800/80">
          <span className="text-slate-400 text-xs font-medium block mb-1">Status</span>
          <span className="text-sm font-semibold text-emerald-400 flex items-center space-x-1 mt-1">
            <CheckCircle2 className="w-4 h-4" />
            <span>Verified</span>
          </span>
        </div>
      </div>

      {/* Vote Breakdown Visual Bars */}
      <div className="mb-6 p-4 rounded-xl bg-slate-950/40 border border-slate-800/60">
        <h4 className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-3">Vote Breakdown</h4>
        <div className="space-y-2">
          {Object.entries(voteBreakdown).map(([opt, count]) => {
            const pct = Math.round((count / totalCount) * 100);
            const isWinner = opt === finalAnswer;
            return (
              <div key={opt} className="flex items-center space-x-3 text-xs">
                <span className={`w-6 font-bold text-center ${isWinner ? 'text-blue-400' : 'text-slate-400'}`}>{opt}</span>
                <div className="flex-1 bg-slate-900 h-3.5 rounded-full overflow-hidden border border-slate-800 p-0.5">
                  <div
                    className={`h-full rounded-full transition-all duration-500 ${isWinner ? 'bg-gradient-to-r from-blue-500 to-indigo-500' : 'bg-slate-700'}`}
                    style={{ width: `${Math.max(pct, 5)}%` }}
                  />
                </div>
                <span className="w-12 text-right font-medium text-slate-300">{count} vote{count > 1 ? 's' : ''} ({pct}%)</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Synthesized Reason ("Why?") */}
      <div className="p-4 rounded-xl bg-slate-950/80 border border-slate-800/80">
        <h4 className="text-xs font-semibold text-blue-400 uppercase tracking-wider mb-2 flex items-center space-x-1.5">
          <ShieldCheck className="w-4 h-4" />
          <span>Synthesized Council Explanation</span>
        </h4>
        <p className="text-sm text-slate-200 leading-relaxed">
          {summaryReasoning}
        </p>
      </div>

      {/* Optional Judge Verification Panel */}
      {judgeResult && (
        <div className="mt-4 p-4 rounded-xl bg-indigo-950/30 border border-indigo-500/30">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-semibold text-indigo-300 uppercase tracking-wider flex items-center space-x-1.5">
              <Scale className="w-4 h-4 text-indigo-400" />
              <span>Independent Judge Verification ({judgeResult.judgeModel})</span>
            </span>
            <span className="text-xs font-bold text-indigo-400 bg-indigo-500/10 px-2.5 py-0.5 rounded-full border border-indigo-500/20">
              Selected Option {judgeResult.selectedAnswer}
            </span>
          </div>
          <p className="text-xs text-indigo-200 leading-relaxed italic">
            "{judgeResult.evaluationReasoning}"
          </p>
        </div>
      )}
    </div>
  );
};
