import * as vscode from 'vscode';
import { ClaudeConfigSource } from './types';

function getArray<T>(config: vscode.WorkspaceConfiguration, key: string): T[] {
  const value = config.get<T[]>(key);
  return Array.isArray(value) ? value : [];
}

function getObject<T extends object>(config: vscode.WorkspaceConfiguration, key: string, fallback: T): T {
  const value = config.get<T>(key);
  if (!value || typeof value !== 'object' || Array.isArray(value)) {
    return fallback;
  }
  return value;
}

export function readClaudeConfig(): ClaudeConfigSource {
  const config = vscode.workspace.getConfiguration('claudeConfig');

  return {
    autoMaterialize: config.get<boolean>('autoMaterialize', true),
    materializeOnStartup: config.get<boolean>('materializeOnStartup', true),
    writeGitInfoExclude: config.get<boolean>('writeGitInfoExclude', true),
    globalInstructions: getArray(config, 'globalInstructions'),
    projectProfiles: getArray(config, 'projectProfiles'),
    branchRules: getArray(config, 'branchRules'),
    hooks: getArray(config, 'hooks'),
    permissions: getObject(config, 'permissions', {}),
    env: getObject(config, 'env', {})
  };
}
