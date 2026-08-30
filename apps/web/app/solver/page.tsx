'use client';

import React, { useState } from 'react';
import { ModelCard, ModelResponseProps } from '@/components/ModelCard';
import { ConsensusSummaryCard } from '@/components/ConsensusSummaryCard';
import { CouncilRoundsAccordion } from '@/components/CouncilRoundsAccordion';
import { DeliberationNodeCanvas, NodeItem } from '@/components/DeliberationNodeCanvas';
import { DisagreementSplitView } from '@/components/DisagreementSplitView';
import { Sparkles, Plus, Trash2, Sliders, Zap, Shield, Scale, Layers, Loader2, CheckCircle2, AlertCircle } from 'lucide-react';

interface OptionInput {
  identifier: string;
  optionText: string;
}

export default function SolverPage() {
  const [questionText, setQuestionText] = useState('What is the time complexity of binary search?');
  const [options, setOptions] = useState<OptionInput[]>([
    { identifier: 'A', optionText: 'O(n)' },
    { identifier: 'B', optionText: 'O(log n)' },
    { identifier: 'C', optionText: 'O(n²)' },
    { identifier: 'D', optionText: 'O(1)' },
  ]);
  const [category, setCategory] = useState('Computer Science');
  const [routingMode, setRoutingMode] = useState('BALANCED');
  const [consensusStrategy, setConsensusStrategy] = useState('HYBRID');
  const [isCouncilMode, setIsCouncilMode] = useState(true);
  
  const [selectedProviders, setSelectedProviders] = useState<Record<string, boolean>>({
    'openai:gpt-4o': true,
    'google:gemini-1.5-pro': true,
    'anthropic:claude-3-5-sonnet': true,
    'deepseek:deepseek-chat': true,
    'mistral:mistral-large': true,
  });

  const [loading, setLoading] = useState(false);
  const [loadingPhase, setLoadingPhase] = useState('Connecting to council...');
  const [modelResponses, setModelResponses] = useState<ModelResponseProps[]>([]);
  const [consensusResult, setConsensusResult] = useState<any>(null);
  const [judgeResult, setJudgeResult] = useState<any>(null);
  const [councilRounds, setCouncilRounds] = useState<any[]>([]);

  const availableModels = [
    { provider: 'openai', modelId: 'gpt-4o', name: 'GPT-4o', accuracy: '94.2%', latency: '1.2s' },
    { provider: 'google', modelId: 'gemini-1.5-pro', name: 'Gemini 1.5 Pro', accuracy: '93.8%', latency: '0.9s' },
    { provider: 'anthropic', modelId: 'claude-3-5-sonnet', name: 'Claude 3.5 Sonnet', accuracy: '95.1%', latency: '1.4s' },
    { provider: 'deepseek', modelId: 'deepseek-chat', name: 'DeepSeek V3', accuracy: '93.0%', latency: '0.8s' },
    { provider: 'mistral', modelId: 'mistral-large', name: 'Mistral Large 2', accuracy: '92.4%', latency: '1.4s' },
    { provider: 'ollama', modelId: 'llama3', name: 'Llama 3.1 8B (Local)', accuracy: '87.5%', latency: '0.7s' },
  ];

  const handleAddOption = () => {
    const nextChar = String.fromCharCode(65 + options.length);
    setOptions([...options, { identifier: nextChar, optionText: '' }]);
  };

  const handleRemoveOption = (index: number) => {
    if (options.length <= 2) return;
    const newOpts = options.filter((_, i) => i !== index);
    const reindexed = newOpts.map((opt, i) => ({
      ...opt,
      identifier: String.fromCharCode(65 + i),
    }));
    setOptions(reindexed);
  };

  const handleOptionChange = (index: number, text: string) => {
    const newOpts = [...options];
    newOpts[index].optionText = text;
    setOptions(newOpts);
  };

  const handleSolve = async () => {
    if (!questionText.trim()) return;
    setLoading(true);
    setLoadingPhase('Connecting to multi-agent council...');
    setConsensusResult(null);
    setJudgeResult(null);
    setCouncilRounds([]);

    const chosenModels = availableModels
      .filter((m) => selectedProviders[`${m.provider}:${m.modelId}`])
      .map((m) => ({ provider: m.provider, modelId: m.modelId, displayName: m.name }));

    const initialThinkingCards: ModelResponseProps[] = chosenModels.map((m) => ({
      model: m.displayName,
      provider: m.provider,
      answer: '...',
      confidence: 0,
      reasoning: 'Model is evaluating candidate options...',
      latencyMs: 0,
      status: 'thinking',
    }));

    setModelResponses(initialThinkingCards);

    // Contextual loading phases
    setTimeout(() => setLoadingPhase('Models are thinking & generating reasoning...'), 400);
    setTimeout(() => setLoadingPhase('Comparing responses & calculating vote entropy...'), 800);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
      let response;
      try {
        response = await fetch(`${apiUrl}/questions/solve`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            questionText,
            options,
            category,
            routingMode,
            consensusStrategy,
            selectedModels: chosenModels,
            isCouncilMode,
            demoMode: true,
          }),
        });
      } catch (e) {
        response = await fetch('/api/questions/solve', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            questionText,
            options,
            category,
            routingMode,
            consensusStrategy,
            selectedModels: chosenModels,
            isCouncilMode,
            demoMode: true,
          }),
        });
      }

      const data = await response.json();

      setLoadingPhase('Consensus reached!');
      setModelResponses(data.modelResponses || []);
      setConsensusResult(data.consensus || null);
      setJudgeResult(data.judge || null);
      setCouncilRounds(data.councilRounds || []);
    } catch (err) {
      console.error(err);
      setLoadingPhase('Error processing question');
    } finally {
      setLoading(false);
    }
  };

  const canvasNodes: NodeItem[] = availableModels
    .filter((m) => selectedProviders[`${m.provider}:${m.modelId}`])
    .map((m) => {
      const match = modelResponses.find((r) => r.provider === m.provider);
      return {
        name: m.name,
        provider: m.provider,
        answer: match?.answer !== '...' ? match?.answer : undefined,
        confidence: match?.confidence,
        status: match?.status === 'thinking' ? 'thinking' : (match?.answer === consensusResult?.finalAnswer ? 'success' : 'disagreed'),
      };
    });

  return (
    <div className="space-y-8 pb-12">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-extrabold text-white tracking-tight flex items-center space-x-3">
          <Sparkles className="w-8 h-8 text-blue-400" />
          <span>Ask the Council</span>
        </h1>
        <p className="text-slate-400 text-sm mt-1">
          Get independent answers from multiple AI models, compare reasoning, and reach a verified consensus.
        </p>
      </div>

      {/* Signature Deliberation Node Canvas */}
      <DeliberationNodeCanvas
        nodes={canvasNodes}
        isProcessing={loading}
        currentPhase={loadingPhase}
        consensusAnswer={consensusResult?.finalAnswer}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Left Column: Question Composer & Controls */}
        <div className="lg:col-span-5 space-y-6">
          <div className="rounded-2xl border border-slate-800 bg-slate-900/80 p-6 glass-panel space-y-5">
            {/* Question Text */}
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Question Composer
              </label>
              <textarea
                rows={3}
                value={questionText}
                onChange={(e) => setQuestionText(e.target.value)}
                placeholder="What would you like the council to solve?"
                className="w-full rounded-xl bg-slate-950 border border-slate-800 p-3.5 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-all leading-relaxed"
              />
            </div>

            {/* MCQ Options */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                  Multiple Choice Options
                </label>
                <button
                  onClick={handleAddOption}
                  className="text-xs text-blue-400 hover:text-blue-300 flex items-center space-x-1 font-semibold"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Add Option</span>
                </button>
              </div>

              <div className="space-y-2">
                {options.map((opt, idx) => (
                  <div key={idx} className="flex items-center space-x-2">
                    <span className="w-7 h-7 rounded-lg bg-blue-600/20 text-blue-400 font-bold text-xs flex items-center justify-center border border-blue-500/30 shrink-0">
                      {opt.identifier}
                    </span>
                    <input
                      type="text"
                      value={opt.optionText}
                      onChange={(e) => handleOptionChange(idx, e.target.value)}
                      placeholder={`Option ${opt.identifier}`}
                      className="flex-1 rounded-lg bg-slate-950 border border-slate-800 px-3 py-2 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:border-blue-500"
                    />
                    {options.length > 2 && (
                      <button
                        onClick={() => handleRemoveOption(idx)}
                        className="text-slate-500 hover:text-red-400 p-1 transition-colors"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* Council Profile Selector (FAST / BALANCED / ACCURATE) */}
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Execution Profile
              </label>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: 'FAST', title: 'FAST', desc: '1-2 Models' },
                  { id: 'BALANCED', title: 'BALANCED', desc: '3 Core Models' },
                  { id: 'ACCURATE', title: 'ACCURATE', desc: '5+ Models + Judge' },
                ].map((mode) => (
                  <button
                    key={mode.id}
                    onClick={() => setRoutingMode(mode.id)}
                    className={`p-2.5 rounded-xl border text-left transition-all ${
                      routingMode === mode.id
                        ? 'bg-blue-600/20 border-blue-500 text-blue-400 font-bold'
                        : 'bg-slate-950 border-slate-800 text-slate-400 hover:bg-slate-900'
                    }`}
                  >
                    <span className="text-xs block font-bold">{mode.title}</span>
                    <span className="text-[10px] text-slate-500 block">{mode.desc}</span>
                  </button>
                ))}
              </div>
            </div>

            {/* Consensus Strategy */}
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Consensus Algorithm
              </label>
              <select
                value={consensusStrategy}
                onChange={(e) => setConsensusStrategy(e.target.value)}
                className="w-full rounded-xl bg-slate-950 border border-slate-800 p-3 text-xs text-slate-200 focus:outline-none focus:border-blue-500"
              >
                <option value="HYBRID">Hybrid Consensus (Recommended)</option>
                <option value="MAJORITY">Simple Majority Vote</option>
                <option value="WEIGHTED">Weighted Voting Strategy</option>
                <option value="JUDGE">Judge Verifier Only</option>
              </select>
            </div>

            {/* Council Mode Toggle */}
            <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800/80">
              <div className="flex items-center space-x-2">
                <Layers className="w-4 h-4 text-indigo-400" />
                <div>
                  <span className="text-xs font-bold text-slate-200 block">3-Round Council Mode</span>
                  <span className="text-[10px] text-slate-400 block">Independent $\rightarrow$ Peer Critique $\rightarrow$ Judge</span>
                </div>
              </div>
              <input
                type="checkbox"
                checked={isCouncilMode}
                onChange={(e) => setIsCouncilMode(e.target.checked)}
                className="w-4 h-4 rounded bg-slate-900 border-slate-700 text-blue-600 focus:ring-blue-500"
              />
            </div>

            {/* Model Cards Selector Grid */}
            <div>
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                Participating AI Providers
              </label>
              <div className="grid grid-cols-2 gap-2">
                {availableModels.map((m) => {
                  const key = `${m.provider}:${m.modelId}`;
                  const isChecked = !!selectedProviders[key];
                  return (
                    <label
                      key={key}
                      className={`flex items-center space-x-2 p-2.5 rounded-xl border text-xs cursor-pointer transition-all ${
                        isChecked
                          ? 'bg-blue-600/10 border-blue-500/30 text-blue-300'
                          : 'bg-slate-950 border-slate-800 text-slate-400 hover:border-slate-700'
                      }`}
                    >
                      <input
                        type="checkbox"
                        checked={isChecked}
                        onChange={(e) =>
                          setSelectedProviders({ ...selectedProviders, [key]: e.target.checked })
                        }
                        className="rounded border-slate-700 text-blue-600 focus:ring-blue-500"
                      />
                      <div>
                        <span className="font-semibold block">{m.name}</span>
                        <span className="text-[10px] text-slate-500">{m.accuracy} • {m.latency}</span>
                      </div>
                    </label>
                  );
                })}
              </div>
            </div>

            {/* Strongest CTA Button */}
            <button
              onClick={handleSolve}
              disabled={loading || !questionText.trim()}
              className="w-full bg-gradient-to-r from-blue-600 via-indigo-600 to-cyan-600 hover:from-blue-500 hover:to-cyan-500 text-white font-bold py-3.5 px-6 rounded-xl shadow-xl shadow-blue-500/25 transition-all flex items-center justify-center space-x-2 disabled:opacity-50 text-base"
            >
              {loading ? (
                <>
                  <Loader2 className="w-5 h-5 animate-spin" />
                  <span>Council is deliberating...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-5 h-5" />
                  <span>ASK THE COUNCIL</span>
                </>
              )}
            </button>
          </div>
        </div>

        {/* Right Column: Live Model Cards & Final Consensus Verdict */}
        <div className="lg:col-span-7 space-y-6">
          {/* Disagreement Split View if models disagree */}
          {consensusResult && (
            <DisagreementSplitView
              voteBreakdown={consensusResult.voteBreakdown || {}}
              disagreementLevel={consensusResult.disagreementLevel}
              judgeResult={judgeResult}
            />
          )}

          {/* Final Consensus Summary Card */}
          {consensusResult && (
            <ConsensusSummaryCard
              finalAnswer={consensusResult.finalAnswer}
              finalAnswerText={
                options.find((o) => o.identifier === consensusResult.finalAnswer)?.optionText
              }
              consensusPercentage={consensusResult.consensusPercentage}
              agreeingCount={consensusResult.agreeingCount}
              totalCount={consensusResult.totalCount}
              disagreementLevel={consensusResult.disagreementLevel}
              consensusConfidence={consensusResult.consensusConfidence}
              summaryReasoning={consensusResult.summaryReasoning}
              strategyUsed={consensusResult.strategyUsed}
              voteBreakdown={consensusResult.voteBreakdown}
              judgeResult={judgeResult}
            />
          )}

          {/* Model Responses Grid */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3 flex items-center justify-between">
              <span>Individual Model Responses</span>
              <span className="text-[11px] text-slate-500">
                {modelResponses.length} Model{modelResponses.length > 1 ? 's' : ''} Evaluated
              </span>
            </h3>

            {modelResponses.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-800 p-12 text-center text-slate-500 space-y-3">
                <Sparkles className="w-8 h-8 text-slate-600 mx-auto" />
                <p className="text-sm">Your first council decision is waiting. Enter a question and click "Ask the Council".</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {modelResponses.map((mr, idx) => (
                  <ModelCard key={idx} {...mr} />
                ))}
              </div>
            )}
          </div>

          {/* Council Mode Multi-Round Accordion */}
          {councilRounds.length > 0 && <CouncilRoundsAccordion rounds={councilRounds} />}
        </div>
      </div>
    </div>
  );
}
