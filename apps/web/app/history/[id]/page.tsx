'use client';

import React, { useState, useEffect } from 'react';
import { useParams } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft, History, Award, Clock, DollarSign, Scale, CheckCircle2 } from 'lucide-react';
import { ConsensusSummaryCard } from '@/components/ConsensusSummaryCard';
import { ModelCard } from '@/components/ModelCard';

export default function QuestionDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const [question, setQuestion] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!id) return;
    const fetchDetail = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';
        const res = await fetch(`${apiUrl}/questions/${id}`);
        const data = await res.json();
        setQuestion(data);
      } catch (e) {
        console.error(e);
      } finally {
        setLoading(false);
      }
    };

    fetchDetail();
  }, [id]);

  if (loading) return <div className="p-12 text-center text-slate-500">Loading question detail...</div>;
  if (!question) return <div className="p-12 text-center text-slate-500">Question not found.</div>;

  const consensus = question.consensusResult;
  const judge = question.judgeResult;
  const options = question.options || [];
  const responses = question.modelResponses || [];

  const voteBreakdown: Record<string, number> = {};
  responses.forEach((r: any) => {
    if (r.answer) voteBreakdown[r.answer] = (voteBreakdown[r.answer] || 0) + 1;
  });

  return (
    <div className="space-y-8 pb-12">
      <div>
        <Link href="/history" className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center space-x-1 mb-4">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to History</span>
        </Link>
        <span className="text-xs font-bold text-blue-400 bg-blue-500/10 px-2.5 py-1 rounded-full border border-blue-500/20">
          {question.category}
        </span>
        <h1 className="text-3xl font-extrabold text-white tracking-tight mt-2">
          {question.questionText}
        </h1>
      </div>

      {/* Options List */}
      <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 space-y-2">
        <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">Submitted Options</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
          {options.map((o: any) => (
            <div key={o.id} className="p-2.5 rounded-lg bg-slate-950 border border-slate-800 flex items-center space-x-2 text-xs">
              <span className="w-6 h-6 rounded bg-blue-600/20 text-blue-400 font-bold flex items-center justify-center border border-blue-500/30">
                {o.identifier}
              </span>
              <span className="text-slate-200 font-medium">{o.optionText}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Final Consensus Summary */}
      {consensus && (
        <ConsensusSummaryCard
          finalAnswer={consensus.finalAnswer}
          finalAnswerText={options.find((o: any) => o.identifier === consensus.finalAnswer)?.optionText}
          consensusPercentage={consensus.consensusPercentage}
          agreeingCount={consensus.agreeingCount}
          totalCount={consensus.totalCount}
          disagreementLevel={consensus.disagreementLevel}
          consensusConfidence={consensus.consensusConfidence}
          summaryReasoning={consensus.summaryReasoning}
          strategyUsed={consensus.strategyUsed}
          voteBreakdown={voteBreakdown}
          judgeResult={judge ? {
            judgeModel: judge.judgeModelId,
            selectedAnswer: judge.selectedAnswer,
            evaluationReasoning: judge.evaluationReasoning,
            confidence: judge.confidence,
          } : null}
        />
      )}

      {/* Individual Model Breakdown */}
      <div>
        <h3 className="text-sm font-bold uppercase tracking-wider text-slate-400 mb-4">
          Individual Model Evaluation Logs ({responses.length})
        </h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {responses.map((r: any) => (
            <ModelCard
              key={r.id}
              model={r.modelName}
              provider={r.provider}
              answer={r.answer}
              confidence={r.confidence}
              reasoning={r.reasoning}
              latencyMs={r.latencyMs}
              estimatedCost={r.estimatedCost}
              status={r.status}
              errorMessage={r.errorMessage}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
