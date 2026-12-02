import { readFileSync } from 'fs';
import { resolve } from 'path';

function readAppVersion(): string {
  const candidates = [
    resolve(__dirname, '../../package.json'),
    resolve(__dirname, '../../../package.json'),
    resolve(__dirname, '../../../../package.json'),
    resolve(process.cwd(), '../package.json'),
    resolve(process.cwd(), 'package.json'),
  ];

  for (const candidate of candidates) {
    try {
      const raw = readFileSync(candidate, 'utf8');
      const parsed: unknown = JSON.parse(raw);
      if (
        typeof parsed === 'object' &&
        parsed !== null &&
        'version' in parsed &&
        typeof (parsed as { version: unknown }).version === 'string'
      ) {
        return (parsed as { version: string }).version;
      }
    } catch {
      continue;
    }
  }

  return '0.1.0';
}

export const APP_VERSION = readAppVersion();
