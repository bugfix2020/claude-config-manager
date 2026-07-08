import * as vscode from 'vscode';
import fs from 'node:fs/promises';
import { getLocalClaudePath, getWorkspaceRoot } from './workspaceService';

export async function openLocalClaudeFile(): Promise<void> {
  const workspaceRoot = getWorkspaceRoot();
  if (!workspaceRoot) {
    vscode.window.showWarningMessage('No workspace folder opened.');
    return;
  }

  const file = getLocalClaudePath(workspaceRoot);

  try {
    await fs.access(file);
  } catch {
    await fs.writeFile(file, '# Claude Local Config\n\n', 'utf8');
  }

  const doc = await vscode.workspace.openTextDocument(vscode.Uri.file(file));
  await vscode.window.showTextDocument(doc, vscode.ViewColumn.One);
}
