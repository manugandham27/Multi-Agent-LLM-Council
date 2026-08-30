'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Cpu, Layers, CheckCircle2, Sparkles, AlertCircle } from 'lucide-react';

export interface NodeItem {
  name: string;
  provider: string;
  answer?: string;
  confidence?: number;
  status: 'thinking' | 'success' | 'disagreed' | 'error';
}

export const DeliberationNodeCanvas = ({
  nodes,
  isProcessing,
  currentPhase,
  consensusAnswer,
}: {
  nodes: NodeItem[];
  isProcessing: boolean;
  currentPhase: string;
  consensusAnswer?: string;
}) => {
  return (
    <div className="relative w-full rounded-2xl border border-blue-500/30 bg-slate-950 p-6 md:p-8 overflow-hidden glass-panel shadow-2xl space-y-6">
      {/* Background glow highlight */}
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header Phase Indicator */}
      <div className="flex items-center justify-between border-b border-slate-800/80 pb-4 relative z-10">
        <div className="flex items-center space-x-2">
          <Sparkles className="w-4 h-4 text-blue-400 animate-pulse" />
          <span className="text-xs font-bold uppercase tracking-wider text-blue-400">
            Live Council Convergence Node
          </span>
        </div>
        <div className="flex items-center space-x-2">
          <span className="w-2 h-2 rounded-full bg-blue-400 animate-ping" />
          <span className="text-xs font-semibold text-slate-200">{currentPhase}</span>
        </div>
      </div>

      {/* Canvas Convergence Node Diagram */}
      <div className="relative py-8 flex flex-col md:flex-row items-center justify-between gap-8 relative z-10">
        {/* Left Side: Provider Nodes Stack */}
        <div className="flex flex-col space-y-3 w-full md:w-64">
          {nodes.map((node, idx) => (
            <motion.div
              key={idx}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: idx * 0.1 }}
              className={`p-3 rounded-xl border flex items-center justify-between transition-all ${
                node.status === 'thinking'
                  ? 'border-blue-500/50 bg-blue-950/20 animate-pulse-subtle'
                  : node.status === 'disagreed'
                  ? 'border-amber-500/40 bg-amber-950/20'
                  : 'border-slate-800 bg-slate-900/90'
              }`}
            >
              <div className="flex items-center space-x-2.5">
                <div className="w-7 h-7 rounded-lg bg-blue-600/20 border border-blue-500/30 flex items-center justify-center font-bold text-[10px] text-blue-400 uppercase">
                  {node.provider.slice(0, 2)}
                </div>
                <div>
                  <span className="text-xs font-bold text-slate-200 block">{node.name}</span>
                  <span className="text-[10px] text-slate-500 capitalize">{node.provider}</span>
                </div>
              </div>

              {node.answer ? (
                <span className={`px-2.5 py-0.5 rounded-md text-xs font-bold border ${
                  node.status === 'disagreed'
                    ? 'bg-amber-500/10 text-amber-300 border-amber-500/30'
                    : 'bg-blue-500/10 text-blue-300 border-blue-500/30'
                }`}>
                  Choice: {node.answer}
                </span>
              ) : (
                <span className="text-[10px] text-blue-400 italic">Thinking...</span>
              )}
            </motion.div>
          ))}
        </div>

        {/* Middle: Animated Connecting Beams */}
        <div className="hidden md:flex flex-col items-center justify-center flex-1 px-4 relative">
          <div className="w-full h-0.5 bg-gradient-to-r from-blue-600 via-indigo-500 to-cyan-400 relative overflow-hidden rounded-full">
            {isProcessing && (
              <motion.div
                className="absolute top-0 bottom-0 w-24 bg-white/80 shadow-lg shadow-white"
                animate={{ x: ['-100%', '300%'] }}
                transition={{ repeat: Infinity, duration: 1.5, ease: 'linear' }}
              />
            )}
          </div>
          <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest mt-2">
            Multi-Agent Data Stream
          </span>
        </div>

        {/* Right Side: Central Consensus Engine Node */}
        <div className="w-full md:w-64 flex flex-col items-center text-center p-5 rounded-2xl border border-blue-500/40 bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 shadow-xl">
          <div className="w-14 h-14 rounded-2xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-lg shadow-blue-500/30 mb-3">
            <Layers className="w-7 h-7" />
          </div>
          <span className="text-xs font-bold text-blue-400 uppercase tracking-wider block">
            Consensus Engine
          </span>

          {consensusAnswer ? (
            <motion.div
              initial={{ scale: 0.8, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              className="mt-3 p-3 rounded-xl bg-blue-600/20 border border-blue-500/40 w-full"
            >
              <span className="text-[10px] text-slate-400 uppercase tracking-wider block">Verdict</span>
              <span className="text-xl font-extrabold text-white">Option {consensusAnswer}</span>
            </motion.div>
          ) : (
            <span className="text-xs text-slate-500 italic mt-3">Synthesizing verdict...</span>
          )}
        </div>
      </div>
    </div>
  );
};
