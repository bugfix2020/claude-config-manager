export interface InstructionItem {
  id: string;
  name: string;
  content: string;
  enabled?: boolean;
  priority?: number;
}

export interface ProjectProfileMatch {
  rootName?: string;
  remoteContains?: string;
}

export interface ProjectProfile {
  id: string;
  name: string;
  enabled?: boolean;
  match: ProjectProfileMatch;
  instructions?: InstructionItem[];
}

export interface BranchRule {
  id: string;
  name: string;
  enabled?: boolean;
  projectProfileId?: string;
  pattern: string;
  content: string;
  priority?: number;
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

export interface HookDefinition {
  id: string;
  enabled?: boolean;
  event: HookEvent;
  matcher?: string;
  type: HookType;
  command?: string;
  url?: string;
  prompt?: string;
  platforms?: NodeJS.Platform[];
}

export interface PermissionConfig {
  allow?: string[];
  deny?: string[];
}

export interface ClaudeConfigSource {
  autoMaterialize: boolean;
  materializeOnStartup: boolean;
  writeGitInfoExclude: boolean;
  globalInstructions: InstructionItem[];
  projectProfiles: ProjectProfile[];
  branchRules: BranchRule[];
  hooks: HookDefinition[];
  permissions: PermissionConfig;
  env: Record<string, string>;
}

export interface WorkspaceInfo {
  rootPath: string;
  rootName: string;
  remoteUrl?: string;
  branchName?: string;
}

export interface MaterializeResult {
  rootPath: string;
  selectedProfileIds: string[];
  generatedFiles: string[];
  warnings: string[];
}
