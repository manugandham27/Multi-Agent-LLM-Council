'use client';

import React, { useState } from 'react';
import { CheckCircle2, AlertCircle, Clock, DollarSign, ChevronDown, ChevronUp, Loader2 } from 'lucide-react';

export interface ModelResponseProps {
  model: string;
  provider: string;
  answer: string;
  confidence: number;
  reasoning: string;
  latencyMs: number;
  inputTokens?: number;
  outputTokens?: number;
  estimatedCost?: number;
  status: 'thinking' | 'success' | 'timeout' | 'error' | 'not_configured' | 'simulated';
  errorMessage?: string;
}

export const ModelCard: React.FC<ModelResponseProps> = ({
  model,
  provider,
  answer,
  confidence,
  reasoning,
  latencyMs,
  estimatedCost,
  status,
  errorMessage,
}) => {
  const [expanded, setExpanded] = useState(false);

  const providerColors: Record<string, string> = {
    openai: 'from-emerald-500/20 to-teal-500/10 border-emerald-500/30 text-emerald-400',
    google: 'from-blue-500/20 to-indigo-500/10 border-blue-500/30 text-blue-400',
    anthropic: 'from-amber-500/20 to-orange-500/10 border-amber-500/30 text-amber-400',
    deepseek: 'from-cyan-500/20 to-blue-500/10 border-cyan-500/30 text-cyan-400',
    mistral: 'from-purple-500/20 to-pink-500/10 border-purple-500/30 text-purple-400',
    ollama: 'from-slate-500/20 to-zinc-500/10 border-slate-500/30 text-slate-300',
  };

  const currentTheme = providerColors[provider.toLowerCase()] || 'from-blue-500/20 to-indigo-500/10 border-blue-500/30 text-blue-400';

  return (
    <div className={`rounded-xl border p-4 transition-all duration-300 bg-slate-900/80 backdrop-blur-sm ${
      status === 'thinking'
        ? 'border-blue-500/50 shadow-lg shadow-blue-500/10 animate-pulse-subtle'
        : status === 'error' || status === 'timeout'
        ? 'border-red-500/30 bg-red-950/10'
        : 'border-slate-800 hover:border-slate-700'
    }`}>
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center space-x-2.5">
          <div className={`w-8 h-8 rounded-lg bg-gradient-to-br ${currentTheme} flex items-center justify-center font-bold text-xs uppercase border`}>
            {provider.slice(0, 2)}
          </div>
          <div>
            <h4 className="font-semibold text-slate-100 text-sm">{model}</h4>
            <span className="text-[11px] text-slate-400 capitalize">{provider}</span>
          </div>
        </div>

        {/* Status Pill */}
        {status === 'thinking' && (
          <span className="flex items-center space-x-1.5 px-2.5 py-1 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 text-xs font-medium">
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
            <span>Thinking...</span>
          </span>
        )}

        {(status === 'success' || status === 'simulated') && (
          <div className="flex items-center space-x-2">
            <span className="px-3 py-1 rounded-lg bg-blue-600/20 text-blue-300 border border-blue-500/30 text-sm font-bold">
              Answer: {answer}
            </span>
          </div>
        )}

        {(status === 'error' || status === 'timeout') && (
          <span className="flex items-center space-x-1 px-2.5 py-1 rounded-full bg-red-500/10 text-red-400 border border-red-500/20 text-xs font-medium">
            <AlertCircle className="w-3.5 h-3.5" />
            <span>{status === 'timeout' ? 'Timeout' : 'Failed'}</span>
          </span>
        )}

        {status === 'not_configured' && (
          <span className="text-xs text-slate-500 italic">Not configured</span>
        )}
      </div>

      {/* Metrics Row */}
      {(status === 'success' || status === 'simulated') && (
        <div className="grid grid-cols-3 gap-2 py-2 border-t border-b border-slate-800/60 text-xs text-slate-400 mb-3">
          <div className="flex items-center space-x-1">
            <span className="text-slate-500">Conf:</span>
            <span className="font-semibold text-slate-200">{Math.round(confidence * 100)}%</span>
          </div>
          <div className="flex items-center space-x-1">
            <Clock className="w-3.5 h-3.5 text-slate-500" />
            <span>{(latencyMs / 1000).toFixed(1)}s</span>
          </div>
          <div className="flex items-center space-x-1">
            <DollarSign className="w-3.5 h-3.5 text-slate-500" />
            <span>${(estimatedCost || 0.0005).toFixed(4)}</span>
          </div>
        </div>
      )}

      {/* Reasoning Snippet & Expand */}
      {reasoning && (
        <div>
          <p className="text-xs text-slate-300 line-clamp-2 leading-relaxed">
            "{reasoning}"
          </p>
          {reasoning.length > 80 && (
            <button
              onClick={() => setExpanded(!expanded)}
              className="mt-2 text-[11px] text-blue-400 hover:text-blue-300 flex items-center space-x-1 font-medium"
            >
              <span>{expanded ? 'Show Less' : 'Full Reasoning'}</span>
              {expanded ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />}
            </button>
          )}
          {expanded && (
            <div className="mt-2 p-2.5 rounded-lg bg-slate-950/80 border border-slate-800 text-xs text-slate-300 font-mono leading-relaxed">
              {reasoning}
            </div>
          )}
        </div>
      )}
    </div>
  );
};
