import fs from 'fs-extra';
import fg from 'fast-glob';
import path from 'node:path';
import { RagHit } from './types.js';
import { normalizeText } from './utils.js';

const SUPPORTED = ['**/*.md', '**/*.txt', '**/*.csv'];

export async function queryLocalDocs(query: string, docsDir?: string, limit = 3): Promise<RagHit[]> {
  if (!docsDir || !(await fs.pathExists(docsDir))) return [];
  const files = await fg(SUPPORTED, { cwd: docsDir, absolute: true, onlyFiles: true, ignore: ['**/node_modules/**'] });
  const terms = tokenize(query);
  const hits: RagHit[] = [];

  for (const file of files) {
    const content = await fs.readFile(file, 'utf8');
    const chunks = chunk(content, 650);
    for (const excerpt of chunks) {
      const score = scoreText(excerpt, terms);
      if (score > 0) hits.push({ file: path.relative(process.cwd(), file), score, excerpt: normalizeText(excerpt) });
    }
  }

  return hits.sort((a, b) => b.score - a.score).slice(0, limit);
}

function tokenize(input: string) {
  return normalizeText(input)
    .toLowerCase()
    .split(/[^\p{L}\p{N}]+/u)
    .filter(token => token.length > 2);
}

function scoreText(text: string, terms: string[]) {
  const hay = text.toLowerCase();
  const unique = new Set(terms);
  let score = 0;
  for (const term of unique) {
    if (hay.includes(term)) score += term.length > 5 ? 2 : 1;
  }
  return score / Math.max(1, unique.size);
}

function chunk(text: string, maxChars: number) {
  const paragraphs = text.split(/\n{2,}/g).map(p => p.trim()).filter(Boolean);
  const chunks: string[] = [];
  let current = '';
  for (const paragraph of paragraphs) {
    if ((current + '\n' + paragraph).length > maxChars && current) {
      chunks.push(current);
      current = paragraph;
    } else {
      current = current ? `${current}\n${paragraph}` : paragraph;
    }
  }
  if (current) chunks.push(current);
  return chunks.length ? chunks : [text.slice(0, maxChars)];
}
