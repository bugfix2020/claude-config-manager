import * as cp from 'child_process';
import * as path from 'path';
import * as vscode from 'vscode';
import { WorkspaceInfo } from './types';

function execGit(rootPath: string, args: string[]): Promise<string | undefined> {
  return new Promise((resolve) => {
    cp.execFile('git', args, { cwd: rootPath }, (error, stdout) => {
      if (error) {
        resolve(undefined);
        return;
      }
      const value = stdout.trim();
      resolve(value.length > 0 ? value : undefined);
    });
  });
}

export async function getWorkspaceInfo(): Promise<WorkspaceInfo | undefined> {
  const folder = vscode.workspace.workspaceFolders?.[0];
  if (!folder) {
    return undefined;
  }

  const rootPath = folder.uri.fsPath;
  const rootName = path.basename(rootPath);
  const remoteUrl = await execGit(rootPath, ['config', '--get', 'remote.origin.url']);
  const branchName = await execGit(rootPath, ['rev-parse', '--abbrev-ref', 'HEAD']);

  return {
    rootPath,
    rootName,
    remoteUrl,
    branchName
  };
}
