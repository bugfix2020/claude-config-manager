import * as vscode from 'vscode';

let channel: vscode.OutputChannel | undefined;

export function getOutputChannel(): vscode.OutputChannel {
  if (!channel) {
    channel = vscode.window.createOutputChannel('Claude Config Manager');
  }
  return channel;
}

export function logInfo(message: string): void {
  const now = new Date().toISOString();
  getOutputChannel().appendLine(`[${now}] ${message}`);
}

export function logError(message: string, error?: unknown): void {
  const now = new Date().toISOString();
  getOutputChannel().appendLine(`[${now}] ERROR: ${message}`);
  if (error instanceof Error) {
    getOutputChannel().appendLine(error.stack ?? error.message);
  } else if (error) {
    getOutputChannel().appendLine(String(error));
  }
}

export function showOutput(): void {
  getOutputChannel().show(true);
}
