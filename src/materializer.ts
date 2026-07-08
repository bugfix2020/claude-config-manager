import * as path from 'path';
import { ClaudeConfigSource, MaterializeResult } from './types';
import { getWorkspaceInfo } from './git';
import { appendLinesIfMissing, readJsonIfExists, writeJsonFile, writeTextFile } from './fs-utils';
import {
  ClaudeSettingsLocal,
  compileSettingsLocal,
  renderBranchRulesMd,
  renderClaudeLocalMd,
  renderIndexMd,
  renderInstructionsMd,
  selectBranchRules,
  selectProjectProfiles
} from './renderer';

const GENERATED_IGNORE_ENTRIES = [
  'CLAUDE.local.md',
  '.claude/settings.local.json',
  '.claude/.local/'
];

const CCM_MARKER = '# Claude Config Manager local files';

export async function materialize(config: ClaudeConfigSource): Promise<MaterializeResult> {
  const workspace = await getWorkspaceInfo();
  if (!workspace) {
    throw new Error('没有打开 workspace folder，无法生成项目本地 Claude 配置。');
  }

  const warnings: string[] = [];
  const generatedFiles: string[] = [];

  const selectedProfiles = selectProjectProfiles(config.projectProfiles, workspace);
  const selectedBranchRules = selectBranchRules(config.branchRules, selectedProfiles, workspace);

  if (selectedProfiles.length === 0) {
    warnings.push('当前 workspace 没有匹配到任何 projectProfile，只会生成 globalInstructions 和通用 settings。');
  }

  const claudeLocalPath = path.join(workspace.rootPath, 'CLAUDE.local.md');
  const localDir = path.join(workspace.rootPath, '.claude', '.local');
  const indexPath = path.join(localDir, 'index.md');
  const instructionsPath = path.join(localDir, 'instructions.md');
  const branchRulesPath = path.join(localDir, 'branch-rules.md');
  const settingsLocalPath = path.join(workspace.rootPath, '.claude', 'settings.local.json');

  await writeTextFile(claudeLocalPath, renderClaudeLocalMd());
  await writeTextFile(indexPath, renderIndexMd());
  await writeTextFile(instructionsPath, renderInstructionsMd(config.globalInstructions, selectedProfiles));
  await writeTextFile(branchRulesPath, renderBranchRulesMd(selectedBranchRules, workspace));

  generatedFiles.push(claudeLocalPath, indexPath, instructionsPath, branchRulesPath);

  const existingSettings = await readJsonIfExists<ClaudeSettingsLocal>(settingsLocalPath);
  const nextSettings = compileSettingsLocal(existingSettings, config.permissions, config.env, config.hooks);

  if (Object.keys(nextSettings).length > 0) {
    await writeJsonFile(settingsLocalPath, nextSettings);
    generatedFiles.push(settingsLocalPath);
  }

  // 优先写 .gitignore（缺哪个补哪个）
  const gitignorePath = path.join(workspace.rootPath, '.gitignore');
  await appendLinesIfMissing(gitignorePath, GENERATED_IGNORE_ENTRIES, CCM_MARKER);
  generatedFiles.push(gitignorePath);

  // 同时写 .git/info/exclude 作为双重保障
  if (config.writeGitInfoExclude) {
    const gitExcludePath = path.join(workspace.rootPath, '.git', 'info', 'exclude');
    await appendLinesIfMissing(gitExcludePath, GENERATED_IGNORE_ENTRIES, CCM_MARKER);
    generatedFiles.push(gitExcludePath);
  }

  return {
    rootPath: workspace.rootPath,
    selectedProfileIds: selectedProfiles.map((profile) => profile.id),
    generatedFiles,
    warnings
  };
}
