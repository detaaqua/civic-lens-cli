import { AnalysisResult, EvidenceInput, RagHit } from './types.js';
import { analyzeWithRules } from './rules.js';

export async function analyzeWithOptionalAi(input: EvidenceInput, ragContext: RagHit[]): Promise<AnalysisResult> {
  const apiKey = process.env.MIMO_API_KEY;
  const baseUrl = process.env.MIMO_BASE_URL ?? 'https://api.mimov2.xiaomi.com/v1';
  const model = process.env.MIMO_MODEL ?? 'mimo-v2.5';
  if (!apiKey) return analyzeWithRules(input, ragContext);

  try {
    const prompt = buildPrompt(input, ragContext);
    const response = await fetch(`${baseUrl.replace(/\/$/, '')}/chat/completions`, {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model,
        messages: [
          { role: 'system', content: 'You are CivicLens, a civic issue analysis engine. Return strict JSON only.' },
          { role: 'user', content: prompt }
        ],
        temperature: 0.2
      })
    });

    if (!response.ok) throw new Error(`AI request failed: ${response.status}`);
    const data = await response.json() as { choices?: Array<{ message?: { content?: string } }> };
    const content = data.choices?.[0]?.message?.content ?? '';
    const parsed = JSON.parse(extractJson(content)) as Partial<AnalysisResult>;
    const fallback = analyzeWithRules(input, ragContext);
    return {
      ...fallback,
      ...parsed,
      id: fallback.id,
      createdAt: fallback.createdAt,
      source: 'ai',
      evidence: input,
      ragContext
    };
  } catch {
    return analyzeWithRules(input, ragContext);
  }
}

function buildPrompt(input: EvidenceInput, ragContext: RagHit[]) {
  return JSON.stringify({
    task: 'Analyze a hyperlocal civic issue and produce actionable report fields.',
    schema: {
      category: 'road_damage | sanitation | flooding | street_light | hazard | public_safety | other',
      severity: 'low | medium | high | critical',
      confidence: 'number 0-1',
      title: 'short title',
      summary: '2 sentence summary',
      risks: ['risk strings'],
      recommendedActions: ['action strings'],
      missingEvidence: ['missing evidence strings'],
      privacyWarnings: ['privacy warning strings'],
      suggestedRecipient: 'office or stakeholder',
      tags: ['short tags']
    },
    input,
    localPolicyContext: ragContext
  });
}

function extractJson(content: string) {
  const start = content.indexOf('{');
  const end = content.lastIndexOf('}');
  if (start === -1 || end === -1) throw new Error('No JSON found');
  return content.slice(start, end + 1);
}
