'use client';

import React from 'react';
import { AlertCircle, Scale, CheckCircle2, ShieldAlert } from 'lucide-react';

export interface DisagreementSplitProps {
  voteBreakdown: Record<string, number>;
  disagreementLevel: string;
  judgeResult?: {
    judgeModel: string;
    selectedAnswer: string;
    evaluationReasoning: string;
    confidence: number;
  } | null;
}

export const DisagreementSplitView: React.FC<DisagreementSplitProps> = ({
  voteBreakdown,
  disagreementLevel,
  judgeResult,
}) => {
  if (disagreementLevel === 'LOW' && Object.keys(voteBreakdown).length <= 1) return null;

  return (
    <div className="rounded-2xl border border-amber-500/30 bg-amber-950/10 p-6 space-y-4">
      <div className="flex items-center justify-between border-b border-amber-500/20 pb-3">
        <div className="flex items-center space-x-2 text-amber-400">
          <ShieldAlert className="w-5 h-5" />
          <h3 className="text-sm font-bold uppercase tracking-wider">
            Model Disagreement Detected ({disagreementLevel})
          </h3>
        </div>
        <span className="text-xs text-amber-300 font-semibold bg-amber-500/10 px-3 py-1 rounded-full border border-amber-500/20">
          Split Decision
        </span>
      </div>

      <p className="text-xs text-slate-300">
        Participating LLM models did not achieve 100% unanimous agreement. The vote distribution was split across candidate options:
      </p>

      {/* Split Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-3">
        {Object.entries(voteBreakdown).map(([opt, count]) => (
          <div key={opt} className="p-3.5 rounded-xl bg-slate-900 border border-slate-800 space-y-1">
            <div className="flex justify-between items-center font-bold text-slate-100">
              <span>Option {opt}</span>
              <span className="text-amber-400 text-xs">{count} Model{count > 1 ? 's' : ''}</span>
            </div>
            <div className="w-full bg-slate-950 h-2 rounded-full overflow-hidden border border-slate-800">
              <div
                className="h-full bg-gradient-to-r from-amber-500 to-orange-500 rounded-full"
                style={{ width: `${Math.min(count * 30, 100)}%` }}
              />
            </div>
          </div>
        ))}
      </div>

      {/* Judge Resolution Box */}
      {judgeResult && (
        <div className="p-4 rounded-xl bg-indigo-950/30 border border-indigo-500/30 flex items-start space-x-3 mt-3">
          <Scale className="w-5 h-5 text-indigo-400 shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs">
            <div className="font-bold text-indigo-300 flex items-center space-x-2">
              <span>Verified Judge Resolution ({judgeResult.judgeModel})</span>
              <span className="bg-indigo-500/20 text-indigo-300 px-2 py-0.5 rounded border border-indigo-500/30">
                Selected Option {judgeResult.selectedAnswer}
              </span>
            </div>
            <p className="text-slate-300 leading-relaxed italic">
              "{judgeResult.evaluationReasoning}"
            </p>
          </div>
        </div>
      )}
    </div>
  );
};
