export type EvidenceInput = {
  text?: string;
  files: string[];
  location?: string;
  reporter?: string;
  occurredAt?: string;
};

export type IssueCategory =
  | 'road_damage'
  | 'sanitation'
  | 'flooding'
  | 'street_light'
  | 'hazard'
  | 'public_safety'
  | 'other';

export type Severity = 'low' | 'medium' | 'high' | 'critical';

export type AnalysisResult = {
  id: string;
  createdAt: string;
  category: IssueCategory;
  severity: Severity;
  confidence: number;
  title: string;
  summary: string;
  risks: string[];
  recommendedActions: string[];
  missingEvidence: string[];
  privacyWarnings: string[];
  suggestedRecipient: string;
  tags: string[];
  source: 'ai' | 'rules';
  evidence: EvidenceInput;
  ragContext?: RagHit[];
};

export type RagHit = {
  file: string;
  score: number;
  excerpt: string;
};

export type ReportFormat = 'markdown' | 'json';
