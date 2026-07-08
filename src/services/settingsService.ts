import * as vscode from 'vscode';
import type { BranchRuleItem, HookItem, InstructionItem } from '../shared/types';

const SECTION = 'claudeConfig';

export function getClaudeConfig(): vscode.WorkspaceConfiguration {
  return vscode.workspace.getConfiguration(SECTION);
}

export function getAutoMaterialize(): boolean {
  return getClaudeConfig().get<boolean>('autoMaterialize', true);
}

export function getGlobalInstructions(): InstructionItem[] {
  return getClaudeConfig().get<InstructionItem[]>('globalInstructions', []);
}

export function getBranchRules(): BranchRuleItem[] {
  return getClaudeConfig().get<BranchRuleItem[]>('branchRules', []);
}

export function getHooks(): HookItem[] {
  return getClaudeConfig().get<HookItem[]>('hooks', []);
}

export async function updateGlobalInstructions(items: InstructionItem[]): Promise<void> {
  await getClaudeConfig().update('globalInstructions', items, vscode.ConfigurationTarget.Global);
}

export async function updateBranchRules(items: BranchRuleItem[]): Promise<void> {
  await getClaudeConfig().update('branchRules', items, vscode.ConfigurationTarget.Global);
}

export async function updateHooks(items: HookItem[]): Promise<void> {
  await getClaudeConfig().update('hooks', items, vscode.ConfigurationTarget.Global);
}
