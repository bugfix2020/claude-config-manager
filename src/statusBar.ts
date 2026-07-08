import * as vscode from 'vscode';

export function createClaudeConfigStatusBar(context: vscode.ExtensionContext): vscode.StatusBarItem {
  const item = vscode.window.createStatusBarItem(
    'claudeConfigManager.status',
    vscode.StatusBarAlignment.Right,
    100
  );

  item.name = 'Claude Config Manager';
  item.text = '$(robot) CCM';
  item.tooltip = 'Claude Config Manager';
  item.command = 'claudeConfigManager.quickActions';
  item.show();

  context.subscriptions.push(item);
  return item;
}
