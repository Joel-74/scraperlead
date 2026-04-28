import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const ENV_FILES = ['.env', '.env.local', '.env.example'];

function parseLine(line: string) {
  const trimmed = line.trim();
  if (!trimmed || trimmed.startsWith('#')) {
    return null;
  }

  const separatorIndex = trimmed.indexOf('=');
  if (separatorIndex === -1) {
    return null;
  }

  const key = trimmed.slice(0, separatorIndex).trim();
  let value = trimmed.slice(separatorIndex + 1).trim();

  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    value = value.slice(1, -1);
  }

  return { key, value };
}

export function loadProjectEnv() {
  const moduleDir = dirname(fileURLToPath(import.meta.url));
  const rootDir = resolve(moduleDir, '../../../../');

  for (const filename of ENV_FILES) {
    const filepath = resolve(rootDir, filename);
    if (!existsSync(filepath)) {
      continue;
    }

    const contents = readFileSync(filepath, 'utf8');
    for (const line of contents.split(/\r?\n/u)) {
      const entry = parseLine(line);
      if (!entry || process.env[entry.key] !== undefined) {
        continue;
      }

      process.env[entry.key] = entry.value;
    }
  }
}
