import * as vscode from 'vscode';
import path from 'node:path';
import { execFile } from 'node:child_process';
import { promisify } from 'node:util';

const execFileAsync = promisify(execFile);

export function getWorkspaceRoot(): string | null {
  const folders = vscode.workspace.workspaceFolders;
  if (!folders || folders.length === 0) {
    return null;
  }
  return folders[0].uri.fsPath;
}

export async function getCurrentGitBranch(workspaceRoot: string | null): Promise<string | null> {
  if (!workspaceRoot) {
    return null;
  }

  try {
    const result = await execFileAsync('git', ['rev-parse', '--abbrev-ref', 'HEAD'], {
      cwd: workspaceRoot,
      windowsHide: true
    });
    return result.stdout.trim() || null;
  } catch {
    return null;
  }
}

export function getLocalClaudePath(workspaceRoot: string): string {
  return path.join(workspaceRoot, 'CLAUDE.local.md');
}
