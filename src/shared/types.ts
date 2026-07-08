export interface InstructionItem {
  id: string;
  name: string;
  content: string;
  enabled: boolean;
  priority: number;
}

export interface BranchRuleItem {
  id: string;
  pattern: string;
  content: string;
  enabled: boolean;
  priority: number;
}

export type HookEvent =
  | 'PreToolUse'
  | 'PostToolUse'
  | 'Notification'
  | 'Stop'
  | 'SubagentStop'
  | 'UserPromptSubmit'
  | 'SessionStart'
  | 'SessionEnd'
  | 'ConfigChange';

export type HookType = 'command' | 'http' | 'prompt';

export interface HookItem {
  id: string;
  name: string;
  event: HookEvent;
  type: HookType;
  command?: string;
  url?: string;
  prompt?: string;
  matcher?: string;
  enabled: boolean;
  platform?: 'all' | 'win32' | 'darwin' | 'linux';
}

export interface ClaudeConfigState {
  workspaceRoot: string | null;
  branchName: string | null;
  matchedProfile: string | null;
  autoMaterialize: boolean;
  globalInstructions: InstructionItem[];
  branchRules: BranchRuleItem[];
  hooks: HookItem[];
  generatedFiles: string[];
  lastSyncAt: string | null;
  lastSyncStatus: 'idle' | 'success' | 'error';
  lastSyncMessage: string | null;
}
