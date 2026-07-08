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

export async function appendLinesIfMissing(
  filePath: string,
  lines: string[],
  marker?: string
): Promise<void> {
  const existing = (await readTextIfExists(filePath)) ?? '';
  const existingLines = existing.split(/\r?\n/);

  // 逐行检测，缺哪个补哪个
  const missing = lines.filter((line) =>
    !existingLines.some((el) => el.trim() === line)
  );

  if (missing.length === 0) {
    return;
  }

  await ensureDir(path.dirname(filePath));

  // 构造追加内容
  const parts: string[] = [];

  // 需要空行分隔
  if (existing.length > 0 && !existing.endsWith('\n')) {
    parts.push('');
  }

  // 如果有 marker 且文件中还没有该标记，加上标记注释
  if (marker && !existing.includes(marker)) {
    parts.push('', marker);
  }

  parts.push(...missing);

  await fs.appendFile(filePath, parts.join('\n') + '\n', 'utf8');
}
