import { AnalysisResult, EvidenceInput, IssueCategory, Severity } from './types.js';
import { clamp, createId, normalizeText, nowIso } from './utils.js';

const CATEGORY_RULES: Array<{ category: IssueCategory; words: string[]; recipient: string }> = [
  { category: 'road_damage', words: ['jalan berlubang', 'lubang', 'aspal', 'trotoar', 'retak', 'pothole', 'road'], recipient: 'Public Works / road maintenance office' },
  { category: 'sanitation', words: ['sampah', 'bau', 'limbah', 'kotor', 'trash', 'garbage', 'waste'], recipient: 'Sanitation or environmental service' },
  { category: 'flooding', words: ['banjir', 'genangan', 'drainase', 'selokan', 'flood', 'waterlogging'], recipient: 'Drainage / disaster response unit' },
  { category: 'street_light', words: ['lampu jalan', 'gelap', 'mati', 'street light', 'lighting'], recipient: 'Street lighting maintenance unit' },
  { category: 'hazard', words: ['kabel', 'jatuh', 'bahaya', 'pohon tumbang', 'hazard', 'danger', 'wire'], recipient: 'Emergency response or utility provider' },
  { category: 'public_safety', words: ['kecelakaan', 'rawan', 'crime', 'unsafe', 'keamanan'], recipient: 'Public safety office / local authority' }
];

const SEVERITY_HINTS: Array<{ severity: Severity; score: number; words: string[] }> = [
  { severity: 'critical', score: 4, words: ['korban', 'api', 'tersengat', 'emergency', 'evakuasi', 'critical', 'life-threatening'] },
  { severity: 'high', score: 3, words: ['bahaya', 'besar', 'parah', 'macet', 'risk', 'danger', 'urgent'] },
  { severity: 'medium', score: 2, words: ['mengganggu', 'bau', 'rusak', 'genangan', 'blocked'] },
  { severity: 'low', score: 1, words: ['minor', 'kecil', 'rendah'] }
];

export function analyzeWithRules(input: EvidenceInput, ragContext = [] as AnalysisResult['ragContext']): AnalysisResult {
  const text = normalizeText([input.text, input.location, ...input.files].filter(Boolean).join(' ')).toLowerCase();
  const categoryMatch = CATEGORY_RULES
    .map(rule => ({ ...rule, hits: rule.words.filter(word => text.includes(word)).length }))
    .sort((a, b) => b.hits - a.hits)[0];

  const category = categoryMatch?.hits ? categoryMatch.category : 'other';
  const suggestedRecipient = categoryMatch?.hits ? categoryMatch.recipient : 'Local community coordinator or municipal helpdesk';

  const severityScore = SEVERITY_HINTS.reduce((best, hint) => {
    const hits = hint.words.filter(word => text.includes(word)).length;
    return hits > 0 && hint.score > best ? hint.score : best;
  }, input.files.length > 0 ? 2 : 1);
  const severity = scoreToSeverity(severityScore);

  const confidence = clamp(0.45 + (categoryMatch?.hits ?? 0) * 0.13 + input.files.length * 0.04, 0.45, 0.88);
  const title = buildTitle(category, input.location);

  return {
    id: createId(),
    createdAt: nowIso(),
    category,
    severity,
    confidence: Number(confidence.toFixed(2)),
    title,
    summary: buildSummary(category, severity, input),
    risks: buildRisks(category, severity),
    recommendedActions: buildActions(category),
    missingEvidence: buildMissingEvidence(input),
    privacyWarnings: buildPrivacyWarnings(input),
    suggestedRecipient,
    tags: [category, severity, input.location ? 'geotagged' : 'location_missing'].filter(Boolean),
    source: 'rules',
    evidence: input,
    ragContext
  };
}

function scoreToSeverity(score: number): Severity {
  if (score >= 4) return 'critical';
  if (score >= 3) return 'high';
  if (score >= 2) return 'medium';
  return 'low';
}

function buildTitle(category: IssueCategory, location?: string) {
  const labels: Record<IssueCategory, string> = {
    road_damage: 'Road damage report',
    sanitation: 'Sanitation issue report',
    flooding: 'Flooding or drainage issue',
    street_light: 'Street lighting issue',
    hazard: 'Public hazard report',
    public_safety: 'Public safety concern',
    other: 'Local issue report'
  };
  return location ? `${labels[category]} — ${location}` : labels[category];
}

function buildSummary(category: IssueCategory, severity: Severity, input: EvidenceInput) {
  const location = input.location ? ` at ${input.location}` : '';
  const files = input.files.length ? ` ${input.files.length} evidence file(s) attached.` : ' No media evidence attached yet.';
  return `A ${severity} priority ${category.replace('_', ' ')} issue was reported${location}.${files}`;
}

function buildRisks(category: IssueCategory, severity: Severity) {
  const common = severity === 'critical' || severity === 'high' ? ['Potential injury or service disruption if ignored'] : ['May worsen if not monitored'];
  const map: Partial<Record<IssueCategory, string[]>> = {
    road_damage: ['Motorbike or pedestrian accidents', 'Vehicle damage'],
    sanitation: ['Odor, pests, and public health concerns'],
    flooding: ['Slippery surfaces, blocked access, property damage'],
    street_light: ['Reduced visibility and higher safety risk at night'],
    hazard: ['Immediate safety risk to nearby residents'],
    public_safety: ['Community safety concern requiring verification']
  };
  return [...(map[category] ?? ['Unclear local impact; requires follow-up']), ...common];
}

function buildActions(category: IssueCategory) {
  const base = ['Verify exact location and timestamp', 'Attach privacy-safe evidence', 'Forward the generated report to the suggested recipient'];
  const specific: Partial<Record<IssueCategory, string[]>> = {
    road_damage: ['Mark the area if safe and request road maintenance inspection'],
    sanitation: ['Request cleanup schedule and identify recurring source'],
    flooding: ['Check drainage blockage and monitor water level'],
    street_light: ['Record pole number if visible and request lamp replacement'],
    hazard: ['Keep distance and escalate to emergency/utility provider'],
    public_safety: ['Collect additional witness context without exposing personal data']
  };
  return [...(specific[category] ?? ['Ask local coordinator to classify the issue']), ...base];
}

function buildMissingEvidence(input: EvidenceInput) {
  const missing = [];
  if (!input.location) missing.push('Precise location or landmark');
  if (!input.occurredAt) missing.push('Time the issue was observed');
  if (input.files.length === 0) missing.push('Photo, short video, or audio evidence');
  return missing;
}

function buildPrivacyWarnings(input: EvidenceInput) {
  const warnings = [];
  if (input.files.some(file => /\.(jpg|jpeg|png|webp|mp4|mov)$/i.test(file))) {
    warnings.push('Review media for faces, license plates, house numbers, and private documents before sharing.');
  }
  if (input.reporter) warnings.push('Reporter name is present; remove it from public versions unless consent is explicit.');
  return warnings;
}
