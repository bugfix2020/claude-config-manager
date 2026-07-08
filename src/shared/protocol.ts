import type { ClaudeConfigState, InstructionItem, BranchRuleItem, HookItem } from './types';

export type WebviewToExtensionMessage =
  | { type: 'webviewReady' }
  | { type: 'getState' }
  | { type: 'saveGlobalInstructions'; payload: InstructionItem[] }
  | { type: 'saveBranchRules'; payload: BranchRuleItem[] }
  | { type: 'saveHooks'; payload: HookItem[] }
  | { type: 'syncNow' }
  | { type: 'openSettings' }
  | { type: 'openLocalClaudeFile' }
  | { type: 'showLogs' };

export type ExtensionToWebviewMessage =
  | { type: 'state'; payload: ClaudeConfigState }
  | { type: 'operationResult'; ok: boolean; message: string }
  | { type: 'syncStarted' }
  | { type: 'syncFinished'; ok: boolean; message: string };
