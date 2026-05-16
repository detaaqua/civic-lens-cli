import { AnalysisResult } from './types.js';

export function renderMarkdown(result: AnalysisResult) {
  const rag = result.ragContext?.length
    ? result.ragContext.map(hit => `- ${hit.file} — score ${hit.score.toFixed(2)}\n  > ${hit.excerpt}`).join('\n')
    : '- No local policy context matched.';

  return `# ${result.title}

**Issue ID:** ${result.id}  
**Created:** ${result.createdAt}  
**Category:** ${result.category}  
**Severity:** ${result.severity}  
**Confidence:** ${Math.round(result.confidence * 100)}%  
**Analysis Source:** ${result.source}

## Summary
${result.summary}

## Suggested Recipient
${result.suggestedRecipient}

## Risks
${result.risks.map(item => `- ${item}`).join('\n')}

## Recommended Actions
${result.recommendedActions.map(item => `- ${item}`).join('\n')}

## Missing Evidence
${result.missingEvidence.length ? result.missingEvidence.map(item => `- ${item}`).join('\n') : '- None'}

## Privacy Review
${result.privacyWarnings.length ? result.privacyWarnings.map(item => `- ${item}`).join('\n') : '- No obvious privacy warnings from available metadata.'}

## Evidence
- Text: ${result.evidence.text ?? 'Not provided'}
- Location: ${result.evidence.location ?? 'Not provided'}
- Occurred at: ${result.evidence.occurredAt ?? 'Not provided'}
- Files: ${result.evidence.files.length ? result.evidence.files.join(', ') : 'None'}

## Local Context Matches
${rag}

## Shareable Message
${renderShareableMessage(result)}
`;
}

export function renderShareableMessage(result: AnalysisResult) {
  return `${result.title}\n\n${result.summary}\n\nPriority: ${result.severity}\nSuggested recipient: ${result.suggestedRecipient}\nNext step: ${result.recommendedActions[0] ?? 'Please verify and follow up.'}`;
}
