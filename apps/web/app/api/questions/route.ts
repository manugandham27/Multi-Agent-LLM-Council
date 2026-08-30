import { NextResponse } from 'next/server';

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url);
  const category = searchParams.get('category');
  const search = searchParams.get('search');

  const sampleItems = [
    {
      id: 'solv_sample_1',
      questionText: 'Which data structure follows LIFO?',
      category: 'Computer Science',
      routingMode: 'BALANCED',
      consensusStrategy: 'HYBRID',
      createdAt: new Date().toISOString(),
      consensusResult: { finalAnswer: 'B', consensusPercentage: 80, agreeingCount: 4, totalCount: 5, disagreementLevel: 'LOW' },
      modelResponses: [
        { modelName: 'GPT-4o', provider: 'openai', answer: 'B', confidence: 0.99 },
        { modelName: 'Gemini 1.5 Pro', provider: 'google', answer: 'B', confidence: 0.98 },
        { modelName: 'Claude 3.5 Sonnet', provider: 'anthropic', answer: 'B', confidence: 0.99 },
        { modelName: 'Llama 3.1 8B', provider: 'ollama', answer: 'B', confidence: 0.95 },
        { modelName: 'Mistral Large 2', provider: 'mistral', answer: 'C', confidence: 0.71 },
      ],
    },
    {
      id: 'solv_sample_2',
      questionText: 'What is the worst-case time complexity of binary search?',
      category: 'Computer Science',
      routingMode: 'BALANCED',
      consensusStrategy: 'HYBRID',
      createdAt: new Date(Date.now() - 3600000).toISOString(),
      consensusResult: { finalAnswer: 'B', consensusPercentage: 100, agreeingCount: 5, totalCount: 5, disagreementLevel: 'LOW' },
      modelResponses: [
        { modelName: 'GPT-4o', provider: 'openai', answer: 'B', confidence: 0.99 },
        { modelName: 'Gemini 1.5 Pro', provider: 'google', answer: 'B', confidence: 0.98 },
        { modelName: 'Claude 3.5 Sonnet', provider: 'anthropic', answer: 'B', confidence: 0.99 },
      ],
    },
  ];

  let items = sampleItems;
  if (category && category !== 'All') {
    items = items.filter((i: any) => i.category === category);
  }
  if (search) {
    items = items.filter((i: any) => i.questionText.toLowerCase().includes(search.toLowerCase()));
  }

  return NextResponse.json({ items, total: items.length });
}
