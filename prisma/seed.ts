import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding LLM Council database...');

  // 1. Seed Admin & Demo User
  const passwordHash = await bcrypt.hash('password123', 10);
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@llmcouncil.com' },
    update: {},
    create: {
      email: 'admin@llmcouncil.com',
      passwordHash,
      name: 'Council Administrator',
      role: 'admin',
    },
  });

  const demoUser = await prisma.user.upsert({
    where: { email: 'user@llmcouncil.com' },
    update: {},
    create: {
      email: 'user@llmcouncil.com',
      passwordHash,
      name: 'Demo Researcher',
      role: 'user',
    },
  });

  console.log('Created Users:', adminUser.email, demoUser.email);

  // 2. Seed Default Model Configurations
  const defaultModels = [
    { provider: 'openai', modelId: 'gpt-4o', displayName: 'GPT-4o', costPer1kInputTokens: 0.0025, costPer1kOutputTokens: 0.01, historicalAccuracy: 0.95, reliabilityScore: 0.99 },
    { provider: 'openai', modelId: 'gpt-4o-mini', displayName: 'GPT-4o Mini', costPer1kInputTokens: 0.00015, costPer1kOutputTokens: 0.0006, historicalAccuracy: 0.91, reliabilityScore: 0.98 },
    { provider: 'google', modelId: 'gemini-1.5-pro', displayName: 'Gemini 1.5 Pro', costPer1kInputTokens: 0.00125, costPer1kOutputTokens: 0.005, historicalAccuracy: 0.94, reliabilityScore: 0.97 },
    { provider: 'google', modelId: 'gemini-1.5-flash', displayName: 'Gemini 1.5 Flash', costPer1kInputTokens: 0.000075, costPer1kOutputTokens: 0.0003, historicalAccuracy: 0.89, reliabilityScore: 0.96 },
    { provider: 'anthropic', modelId: 'claude-3-5-sonnet', displayName: 'Claude 3.5 Sonnet', costPer1kInputTokens: 0.003, costPer1kOutputTokens: 0.015, historicalAccuracy: 0.96, reliabilityScore: 0.99 },
    { provider: 'anthropic', modelId: 'claude-3-haiku', displayName: 'Claude 3 Haiku', costPer1kInputTokens: 0.00025, costPer1kOutputTokens: 0.00125, historicalAccuracy: 0.88, reliabilityScore: 0.95 },
    { provider: 'deepseek', modelId: 'deepseek-chat', displayName: 'DeepSeek V3', costPer1kInputTokens: 0.00014, costPer1kOutputTokens: 0.00028, historicalAccuracy: 0.93, reliabilityScore: 0.96 },
    { provider: 'mistral', modelId: 'mistral-large', displayName: 'Mistral Large 2', costPer1kInputTokens: 0.002, costPer1kOutputTokens: 0.006, historicalAccuracy: 0.92, reliabilityScore: 0.95 },
    { provider: 'ollama', modelId: 'llama3', displayName: 'Llama 3.1 8B (Local)', costPer1kInputTokens: 0.0, costPer1kOutputTokens: 0.0, historicalAccuracy: 0.87, reliabilityScore: 0.92 },
  ];

  for (const m of defaultModels) {
    await prisma.modelConfig.upsert({
      where: {
        provider_modelId: {
          provider: m.provider,
          modelId: m.modelId,
        },
      },
      update: m,
      create: {
        ...m,
        isEnabled: true,
      },
    });
  }

  console.log('Seeded ModelConfigs.');

  // 3. Seed Default Application Settings
  const settings = [
    { key: 'demo_mode', value: 'true' },
    { key: 'default_consensus_strategy', value: 'HYBRID' },
    { key: 'default_routing_mode', value: 'BALANCED' },
    { key: 'judge_model_id', value: 'gpt-4o' },
    { key: 'request_timeout_ms', value: '15000' },
  ];

  for (const s of settings) {
    await prisma.setting.upsert({
      where: { key: s.key },
      update: { value: s.value },
      create: s,
    });
  }

  // 4. Seed Sample Solved Question for Showcase
  const sampleQuestion = await prisma.question.create({
    data: {
      userId: demoUser.id,
      title: 'Data Structure LIFO Property',
      questionText: 'Which data structure follows the Last-In, First-Out (LIFO) principle?',
      category: 'Computer Science',
      routingMode: 'BALANCED',
      consensusStrategy: 'HYBRID',
      status: 'COMPLETED',
      options: {
        create: [
          { identifier: 'A', optionText: 'Queue' },
          { identifier: 'B', optionText: 'Stack' },
          { identifier: 'C', optionText: 'Array' },
          { identifier: 'D', optionText: 'Tree' },
        ],
      },
      modelResponses: {
        create: [
          { provider: 'openai', modelName: 'GPT-4o', answer: 'B', confidence: 0.99, reasoning: 'A Stack is a linear data structure that follows the Last-In, First-Out (LIFO) principle, where the last element inserted is the first one removed.', latencyMs: 1100, inputTokens: 110, outputTokens: 42, estimatedCost: 0.00069, status: 'success' },
          { provider: 'google', modelName: 'Gemini 1.5 Pro', answer: 'B', confidence: 0.98, reasoning: 'In computer science, a stack pushes elements onto the top and pops from the top, adhering strictly to LIFO operation order.', latencyMs: 950, inputTokens: 105, outputTokens: 38, estimatedCost: 0.00032, status: 'success' },
          { provider: 'anthropic', modelName: 'Claude 3.5 Sonnet', answer: 'B', confidence: 0.99, reasoning: 'The correct answer is B. Stack. Stacks operate under LIFO semantics, contrasting with Queues which follow FIFO.', latencyMs: 1350, inputTokens: 115, outputTokens: 40, estimatedCost: 0.00095, status: 'success' },
          { provider: 'ollama', modelName: 'Llama 3.1 8B (Local)', answer: 'B', confidence: 0.95, reasoning: 'Stack uses push and pop operations corresponding to LIFO structure.', latencyMs: 720, inputTokens: 100, outputTokens: 30, estimatedCost: 0.0, status: 'success' },
          { provider: 'mistral', modelName: 'Mistral Large 2', answer: 'C', confidence: 0.71, reasoning: 'Arrays store elements contiguously but do not strictly enforce LIFO order unless implemented as a stack.', latencyMs: 1400, inputTokens: 108, outputTokens: 35, estimatedCost: 0.00042, status: 'success' },
        ],
      },
      consensusResult: {
        create: {
          finalAnswer: 'B',
          consensusPercentage: 80.0,
          agreeingCount: 4,
          totalCount: 5,
          disagreementLevel: 'LOW',
          consensusConfidence: 0.97,
          summaryReasoning: '80% of models agreed that Stack (Option B) is the data structure that follows the LIFO principle. 4 out of 5 models confirmed B based on standard computer science definition of push/pop stack operations.',
          strategyUsed: 'HYBRID',
        },
      },
      judgeResult: {
        create: {
          judgeModelId: 'gpt-4o',
          selectedAnswer: 'B',
          evaluationReasoning: 'Option B (Stack) is objectively correct. Mistral incorrectly suggested Array (C), which is a storage structure, not a LIFO abstract data type.',
          confidence: 0.99,
        },
      },
    },
  });

  console.log('Sample question created with ID:', sampleQuestion.id);
  console.log('Seeding finished successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
