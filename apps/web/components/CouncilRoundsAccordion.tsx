'use client';

import React, { useState } from 'react';
import { Layers, ChevronDown, ChevronUp, MessageSquare, Shield, Check } from 'lucide-react';

export interface CouncilRoundProps {
  rounds: Array<{
    roundNumber: number;
    title: string;
    details: any;
  }>;
}

export const CouncilRoundsAccordion: React.FC<CouncilRoundProps> = ({ rounds }) => {
  const [activeRound, setActiveRound] = useState<number>(1);

  if (!rounds || rounds.length === 0) return null;

  return (
    <div className="mt-8 rounded-xl border border-slate-800 bg-slate-900/60 p-6">
      <div className="flex items-center space-x-2 mb-4 border-b border-slate-800 pb-3">
        <Layers className="w-5 h-5 text-indigo-400" />
        <h3 className="text-base font-bold text-slate-100">3-Round Council Deliberation Log</h3>
      </div>

      <div className="space-y-3">
        {rounds.map((r) => {
          const isOpen = activeRound === r.roundNumber;
          return (
            <div key={r.roundNumber} className="rounded-lg border border-slate-800 bg-slate-950 overflow-hidden">
              <button
                onClick={() => setActiveRound(isOpen ? 0 : r.roundNumber)}
                className="w-full flex items-center justify-between p-4 text-left hover:bg-slate-900/80 transition-colors"
              >
                <div className="flex items-center space-x-3">
                  <span className="w-7 h-7 rounded-full bg-indigo-600/20 text-indigo-400 font-bold text-xs flex items-center justify-center border border-indigo-500/30">
                    R{r.roundNumber}
                  </span>
                  <span className="font-semibold text-slate-200 text-sm">{r.title}</span>
                </div>
                {isOpen ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
              </button>

              {isOpen && (
                <div className="p-4 border-t border-slate-800 text-xs text-slate-300 space-y-3 bg-slate-950/40">
                  {r.roundNumber === 1 && (
                    <div className="space-y-2">
                      <p className="text-slate-400 font-medium">{r.details?.summary}</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-2 mt-2">
                        {r.details?.submissions?.map((sub: any, idx: number) => (
                          <div key={idx} className="p-2.5 rounded bg-slate-900 border border-slate-800">
                            <div className="flex justify-between font-semibold text-slate-200 mb-1">
                              <span>{sub.model}</span>
                              <span className="text-blue-400">Choice: {sub.answer}</span>
                            </div>
                            <p className="text-slate-400 text-[11px] line-clamp-2">{sub.reasoning}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {r.roundNumber === 2 && (
                    <div className="space-y-2">
                      <p className="text-slate-400 font-medium">{r.details?.summary}</p>
                      <div className="space-y-2 mt-2">
                        {r.details?.peerCritiques?.map((c: any, idx: number) => (
                          <div key={idx} className="p-2.5 rounded bg-slate-900 border border-slate-800 flex items-start space-x-2">
                            <MessageSquare className="w-4 h-4 text-indigo-400 mt-0.5 shrink-0" />
                            <div>
                              <span className="font-semibold text-slate-200">{c.reviewerModel}: </span>
                              <span className="text-slate-300">{c.critique}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {r.roundNumber === 3 && (
                    <div className="p-3 rounded bg-indigo-950/20 border border-indigo-500/30 space-y-1">
                      <div className="font-bold text-indigo-300">
                        Selected: Option {r.details?.selectedAnswer} ({r.details?.judgeModel})
                      </div>
                      <p className="text-slate-300 italic">{r.details?.evaluation}</p>
                    </div>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
