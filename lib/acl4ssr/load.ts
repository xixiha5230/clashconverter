/**
 * Load subscription template files from the repository, with in-memory caching.
 * Template files live under templates/loyalsoldier/ and are shipped inside the
 * Docker image (COPY . .).
 */

import { readFileSync } from 'node:fs';
import path from 'node:path';
import { getAclTemplateVariant } from './variants';

const cache = new Map<string, string>();

export function loadAclTemplate(key: string): string {
  const cached = cache.get(key);
  if (cached !== undefined) {
    return cached;
  }

  const variant = getAclTemplateVariant(key);
  if (!variant) {
    throw new Error(`Unknown subscription template: ${key}`);
  }

  const filePath = path.join(process.cwd(), 'templates', 'loyalsoldier', variant.file);
  const content = readFileSync(filePath, 'utf-8');
  cache.set(key, content);
  return content;
}
