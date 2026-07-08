import * as vscode from 'vscode';
import { ConfigPanel } from './panel/ConfigPanel';
import { materializeLocalClaudeConfig } from './services/materializeService';
import { openLocalClaudeFile } from './services/fileOpenService';
import { logError, logInfo, showOutput } from './output';

export function registerCommands(context: vscode.ExtensionContext): void {
  context.subscriptions.push(
    vscode.commands.registerCommand('claudeConfigManager.openPanel', async () => {
      await ConfigPanel.open(context);
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('claudeConfigManager.quickActions', async () => {
      const selected = await vscode.window.showQuickPick(
        [
          {
            label: '$(layout) Open Manager Panel',
            description: '打开 React 管理台',
            action: 'openPanel'
          },
          {
            label: '$(sync) Sync Local Claude Config',
            description: '生成 CLAUDE.local.md 和 .claude/settings.local.json',
            action: 'syncNow'
          },
          {
            label: '$(settings-gear) Open VS Code Settings',
            description: '打开 VS Code Settings 并搜索 claudeConfig',
            action: 'openSettings'
          },
          {
            label: '$(file-code) Open CLAUDE.local.md',
            description: '打开当前 workspace 下的 CLAUDE.local.md',
            action: 'openLocalClaudeFile'
          },
          {
            label: '$(output) Show Output Logs',
            description: '查看 Claude Config Manager 输出日志',
            action: 'showLogs'
          }
        ],
        {
          title: 'Claude Config Manager',
          placeHolder: '选择一个操作'
        }
      );

      if (!selected) {
        return;
      }

      await vscode.commands.executeCommand(`claudeConfigManager.${selected.action}`);
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('claudeConfigManager.syncNow', async () => {
      try {
        const result = await materializeLocalClaudeConfig();
        logInfo(result.message);
        vscode.window.showInformationMessage(result.message);
      } catch (error) {
        logError('Sync failed.', error);
        vscode.window.showErrorMessage(error instanceof Error ? error.message : String(error));
      }
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('claudeConfigManager.openSettings', async () => {
      await vscode.commands.executeCommand('workbench.action.openSettings', 'claudeConfig');
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('claudeConfigManager.openLocalClaudeFile', async () => {
      await openLocalClaudeFile();
    })
  );

  context.subscriptions.push(
    vscode.commands.registerCommand('claudeConfigManager.showLogs', () => {
      showOutput();
    })
  );
}
