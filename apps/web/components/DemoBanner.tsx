'use client';

import React from 'react';
import { AlertTriangle } from 'lucide-react';

export const DemoBanner = ({ isDemo = true }: { isDemo?: boolean }) => {
  if (!isDemo) return null;

  return (
    <div className="bg-amber-500/10 border-b border-amber-500/20 text-amber-300 text-xs py-2 px-4 text-center flex items-center justify-center space-x-2">
      <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
      <span>
        <strong>Demo Mode Active</strong> — LLM API responses are deterministically simulated for evaluation. Configure API keys in Settings to call live models.
      </span>
    </div>
  );
};
