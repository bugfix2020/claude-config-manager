import * as path from 'path';
import * as vscode from 'vscode';
import { readClaudeConfig } from './config';
import { materialize } from './materializer';
import { validateConfig } from './validate';
import { registerCommands } from './commands';
import { createClaudeConfigStatusBar } from './statusBar';
import { logInfo, logError } from './output';

let output: vscode.OutputChannel;
let debounceTimer: NodeJS.Timeout | undefined;

function log(message: string): void {
  output.appendLine(`[${new Date().toISOString()}] ${message}`);
}

async function runValidate(): Promise<boolean> {
  const config = readClaudeConfig();
  const result = validateConfig(config);

  output.show(true);

  if (result.errors.length > 0) {
    for (const error of result.errors) {
      log(`ERROR: ${error}`);
    }
  }

  if (result.warnings.length > 0) {
    for (const warning of result.warnings) {
      log(`WARN: ${warning}`);
    }
  }

  if (result.ok) {
    log('配置校验通过。');
    vscode.window.showInformationMessage('Claude Config: 配置校验通过');
  } else {
    vscode.window.showErrorMessage('Claude Config: 配置校验失败，请查看 Output。');
  }

  return result.ok;
}

async function runMaterialize(): Promise<void> {
  const ok = await runValidate();
  if (!ok) {
    return;
  }

  const config = readClaudeConfig();
  const result = await materialize(config);

  output.show(true);
  log(`workspace: ${result.rootPath}`);
  log(`matched profiles: ${result.selectedProfileIds.length > 0 ? result.selectedProfileIds.join(', ') : '(none)'}`);

  for (const warning of result.warnings) {
    log(`WARN: ${warning}`);
  }

  for (const file of result.generatedFiles) {
    log(`generated: ${file}`);
  }

  vscode.window.showInformationMessage('Claude Config: 本地配置已生成');
}

function scheduleMaterialize(): void {
  if (debounceTimer) {
    clearTimeout(debounceTimer);
  }

  debounceTimer = setTimeout(() => {
    runMaterialize().catch((error) => {
      log(`ERROR: ${error instanceof Error ? error.message : String(error)}`);
      vscode.window.showErrorMessage('Claude Config: 自动生成失败，请查看 Output。');
    });
  }, 500);
}

async function openGeneratedFolder(): Promise<void> {
  const folder = vscode.workspace.workspaceFolders?.[0];
  if (!folder) {
    vscode.window.showWarningMessage('没有打开 workspace folder。');
    return;
  }

  const target = vscode.Uri.file(path.join(folder.uri.fsPath, '.claude', '.local'));
  await vscode.commands.executeCommand('vscode.openFolder', folder.uri, false);
  await vscode.env.openExternal(target);
}

async function openSettingsJson(): Promise<void> {
  await vscode.commands.executeCommand('workbench.action.openSettingsJson');
}

export function activate(context: vscode.ExtensionContext): void {
  output = vscode.window.createOutputChannel('Claude Config Manager');
  log('Claude Config Manager activated.');

  context.subscriptions.push(output);

  // Register new commands for React Webview
  registerCommands(context);
  createClaudeConfigStatusBar(context);

  // Register legacy commands
  context.subscriptions.push(
    vscode.commands.registerCommand('claudeConfig.materialize', async () => {
      try {
        await runMaterialize();
      } catch (error) {
        log(`ERROR: ${error instanceof Error ? error.message : String(error)}`);
        vscode.window.showErrorMessage('Claude Config: 生成失败，请查看 Output。');
      }
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('claudeConfig.validate', async () => {
      await runValidate();
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('claudeConfig.openGeneratedFolder', async () => {
      await openGeneratedFolder();
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('claudeConfig.openSettingsJson', async () => {
      await openSettingsJson();
    })
  );

  context.subscriptions.push(
    vscode.workspace.onDidChangeConfiguration((event) => {
      if (!event.affectsConfiguration('claudeConfig')) {
        return;
      }

      const config = readClaudeConfig();
      if (config.autoMaterialize) {
        log('claudeConfig changed. Scheduling materialization.');
        scheduleMaterialize();
      }
    })
  );

  const config = readClaudeConfig();
  if (config.materializeOnStartup) {
    scheduleMaterialize();
  }
}

export function deactivate(): void {
  if (debounceTimer) {
    clearTimeout(debounceTimer);
  }
}
