'use client';

import React from 'react';
import { ShieldCheck, Cpu, Code, Heart } from 'lucide-react';

export const Footer = () => {
  return (
    <footer className="mt-auto border-t border-slate-800/60 bg-slate-950 py-8 text-slate-400 text-sm">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4">
        <div className="flex items-center space-x-2 text-slate-400">
          <ShieldCheck className="w-4 h-4 text-blue-400" />
          <span>Consensus indicates agreement among selected models and does not guarantee factual correctness.</span>
        </div>
        <div className="flex items-center space-x-6 text-xs text-slate-500">
          <span>OpenAI • Gemini • Claude • DeepSeek • Mistral • Ollama</span>
          <span>© 2026 LLM Council Platform</span>
        </div>
      </div>
    </footer>
  );
};
