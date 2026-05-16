import crypto from 'node:crypto';
import path from 'node:path';
import fs from 'fs-extra';

export function createId(prefix = 'issue') {
  return `${prefix}_${crypto.randomBytes(5).toString('hex')}`;
}

export function nowIso() {
  return new Date().toISOString();
}

export async function ensureDirFor(filePath: string) {
  await fs.ensureDir(path.dirname(filePath));
}

export function normalizeText(text = '') {
  return text.replace(/\s+/g, ' ').trim();
}

export function clamp(value: number, min: number, max: number) {
  return Math.max(min, Math.min(max, value));
}
