import * as fs from 'fs/promises';
import * as path from 'path';

export async function pathExists(filePath: string): Promise<boolean> {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

export async function ensureDir(dirPath: string): Promise<void> {
  await fs.mkdir(dirPath, { recursive: true });
}

export async function readTextIfExists(filePath: string): Promise<string | undefined> {
  if (!(await pathExists(filePath))) {
    return undefined;
  }
  return fs.readFile(filePath, 'utf8');
}

export async function writeTextFile(filePath: string, content: string): Promise<void> {
  await ensureDir(path.dirname(filePath));
  await fs.writeFile(filePath, content, 'utf8');
}

export async function readJsonIfExists<T>(filePath: string): Promise<T | undefined> {
  const text = await readTextIfExists(filePath);
  if (!text) {
    return undefined;
  }
  return JSON.parse(text) as T;
}

export async function writeJsonFile(filePath: string, value: unknown): Promise<void> {
  await writeTextFile(filePath, `${JSON.stringify(value, null, 2)}\n`);
}

export async function appendLinesIfMissing(filePath: string, lines: string[]): Promise<void> {
  const existing = (await readTextIfExists(filePath)) ?? '';
  const nextLines: string[] = [];

  for (const line of lines) {
    if (!existing.split(/\r?\n/).includes(line)) {
      nextLines.push(line);
    }
  }

  if (nextLines.length === 0) {
    return;
  }

  await ensureDir(path.dirname(filePath));
  const prefix = existing.length > 0 && !existing.endsWith('\n') ? '\n' : '';
  await fs.appendFile(filePath, `${prefix}${nextLines.join('\n')}\n`, 'utf8');
}
