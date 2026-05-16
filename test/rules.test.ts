import { describe, expect, it } from 'vitest';
import { analyzeWithRules } from '../src/lib/rules.js';

describe('rule analyzer', () => {
  it('detects road damage', () => {
    const result = analyzeWithRules({ text: 'jalan berlubang parah dan bahaya', files: [], location: 'Pasar' });
    expect(result.category).toBe('road_damage');
    expect(['high', 'critical']).toContain(result.severity);
  });
});
