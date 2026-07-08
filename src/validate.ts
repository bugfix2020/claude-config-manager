import { ClaudeConfigSource, HookDefinition } from './types';

export interface ValidationResult {
  ok: boolean;
  errors: string[];
  warnings: string[];
}

const SECRET_PATTERNS = [
  /api[_-]?key/i,
  /token/i,
  /password/i,
  /passwd/i,
  /secret/i,
  /cookie/i,
  /authorization/i,
  /bearer\s+[a-z0-9._-]+/i,
  /sk-[a-zA-Z0-9_-]{10,}/
];

function containsSecretLikeText(text: string): boolean {
  return SECRET_PATTERNS.some((pattern) => pattern.test(text));
}

function validateHook(hook: HookDefinition, errors: string[], warnings: string[]): void {
  if (!hook.id) {
    errors.push('hook 缺少 id');
  }

  if (!hook.event) {
    errors.push(`hook ${hook.id} 缺少 event`);
  }

  if (!hook.type) {
    errors.push(`hook ${hook.id} 缺少 type`);
  }

  if (hook.type === 'command' && !hook.command) {
    errors.push(`hook ${hook.id} type=command 但缺少 command`);
  }

  if (hook.type === 'http' && !hook.url) {
    errors.push(`hook ${hook.id} type=http 但缺少 url`);
  }

  if (hook.type === 'prompt' && !hook.prompt) {
    errors.push(`hook ${hook.id} type=prompt 但缺少 prompt`);
  }

  if (hook.command && containsSecretLikeText(hook.command)) {
    warnings.push(`hook ${hook.id} 的 command 看起来包含敏感信息，请改用环境变量。`);
  }
}

export function validateConfig(config: ClaudeConfigSource): ValidationResult {
  const errors: string[] = [];
  const warnings: string[] = [];

  for (const item of config.globalInstructions) {
    if (!item.id || !item.name || !item.content) {
      errors.push('globalInstructions 中存在缺少 id/name/content 的项目。');
    }
    if (item.content && containsSecretLikeText(item.content)) {
      warnings.push(`global instruction ${item.id} 看起来包含敏感信息，请检查。`);
    }
  }

  for (const profile of config.projectProfiles) {
    if (!profile.id || !profile.name || !profile.match) {
      errors.push('projectProfiles 中存在缺少 id/name/match 的项目。');
    }
    if (!profile.match?.rootName && !profile.match?.remoteContains) {
      warnings.push(`project profile ${profile.id} 没有 rootName 或 remoteContains，可能永远匹配不到。`);
    }
  }

  for (const rule of config.branchRules) {
    if (!rule.id || !rule.name || !rule.pattern || !rule.content) {
      errors.push('branchRules 中存在缺少 id/name/pattern/content 的项目。');
    }
  }

  for (const hook of config.hooks) {
    validateHook(hook, errors, warnings);
  }

  for (const [key, value] of Object.entries(config.env)) {
    if (containsSecretLikeText(key) || containsSecretLikeText(value)) {
      warnings.push(`env.${key} 看起来可能包含敏感信息。不要把 token/password/API key 放进 VS Code Settings Sync。`);
    }
  }

  return {
    ok: errors.length === 0,
    errors,
    warnings
  };
}
