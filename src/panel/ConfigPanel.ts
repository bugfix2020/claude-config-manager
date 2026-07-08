import * as vscode from 'vscode';
import { getWebviewHtml } from './webviewHtml';
import type { ExtensionToWebviewMessage, WebviewToExtensionMessage } from '../shared/protocol';
import type { ClaudeConfigState } from '../shared/types';
import {
  getAutoMaterialize,
  getBranchRules,
  getGlobalInstructions,
  getHooks,
  updateBranchRules,
  updateGlobalInstructions,
  updateHooks
} from '../services/settingsService';
import { getCurrentGitBranch, getWorkspaceRoot } from '../services/workspaceService';
import { materializeLocalClaudeConfig } from '../services/materializeService';
import { openLocalClaudeFile } from '../services/fileOpenService';
import { logError, logInfo, showOutput } from '../output';

let currentPanel: ConfigPanel | undefined;
let lastGeneratedFiles: string[] = [];
let lastSyncAt: string | null = null;
let lastSyncStatus: ClaudeConfigState['lastSyncStatus'] = 'idle';
let lastSyncMessage: string | null = null;

export class ConfigPanel {
  private readonly panel: vscode.WebviewPanel;
  private readonly context: vscode.ExtensionContext;

  static async open(context: vscode.ExtensionContext): Promise<void> {
    if (currentPanel) {
      currentPanel.panel.reveal(vscode.ViewColumn.Beside);
      await currentPanel.postState();
      return;
    }

    currentPanel = new ConfigPanel(context);
    await currentPanel.init();
  }

  private constructor(context: vscode.ExtensionContext) {
    this.context = context;

    this.panel = vscode.window.createWebviewPanel(
      'claudeConfigManager',
      'Claude Config Manager',
      vscode.ViewColumn.Beside,
      {
        enableScripts: true,
        retainContextWhenHidden: true,
        localResourceRoots: [vscode.Uri.joinPath(context.extensionUri, 'webview-dist')]
      }
    );

    this.panel.onDidDispose(() => {
      currentPanel = undefined;
    });

    this.panel.webview.onDidReceiveMessage(async (message: WebviewToExtensionMessage) => {
      await this.handleMessage(message);
    });
  }

  private async init(): Promise<void> {
    this.panel.webview.html = await getWebviewHtml(this.panel.webview, this.context.extensionUri);
  }

  private postMessage(message: ExtensionToWebviewMessage): void {
    this.panel.webview.postMessage(message);
  }

  private async buildState(): Promise<ClaudeConfigState> {
    const workspaceRoot = getWorkspaceRoot();
    const branchName = await getCurrentGitBranch(workspaceRoot);

    return {
      workspaceRoot,
      branchName,
      matchedProfile: null,
      autoMaterialize: getAutoMaterialize(),
      globalInstructions: getGlobalInstructions(),
      branchRules: getBranchRules(),
      hooks: getHooks(),
      generatedFiles: lastGeneratedFiles,
      lastSyncAt,
      lastSyncStatus,
      lastSyncMessage
    };
  }

  private async postState(): Promise<void> {
    this.postMessage({ type: 'state', payload: await this.buildState() });
  }

  private async handleMessage(message: WebviewToExtensionMessage): Promise<void> {
    try {
      if (message.type === 'webviewReady' || message.type === 'getState') {
        await this.postState();
        return;
      }

      if (message.type === 'saveGlobalInstructions') {
        await updateGlobalInstructions(message.payload);
        this.postMessage({ type: 'operationResult', ok: true, message: 'Global instructions saved.' });
        await this.postState();
        return;
      }

      if (message.type === 'saveBranchRules') {
        await updateBranchRules(message.payload);
        this.postMessage({ type: 'operationResult', ok: true, message: 'Branch rules saved.' });
        await this.postState();
        return;
      }

      if (message.type === 'saveHooks') {
        await updateHooks(message.payload);
        this.postMessage({ type: 'operationResult', ok: true, message: 'Hooks saved.' });
        await this.postState();
        return;
      }

      if (message.type === 'syncNow') {
        await this.syncNow();
        return;
      }

      if (message.type === 'openSettings') {
        await vscode.commands.executeCommand('workbench.action.openSettings', 'claudeConfig');
        return;
      }

      if (message.type === 'openLocalClaudeFile') {
        await openLocalClaudeFile();
        return;
      }

      if (message.type === 'showLogs') {
        showOutput();
      }
    } catch (error) {
      logError('Failed to handle webview message.', error);
      this.postMessage({
        type: 'operationResult',
        ok: false,
        message: error instanceof Error ? error.message : String(error)
      });
    }
  }

  async syncNow(): Promise<void> {
    this.postMessage({ type: 'syncStarted' });

    try {
      const result = await materializeLocalClaudeConfig();
      lastGeneratedFiles = result.generatedFiles;
      lastSyncAt = new Date().toISOString();
      lastSyncStatus = 'success';
      lastSyncMessage = result.message;

      logInfo(result.message);
      this.postMessage({ type: 'syncFinished', ok: true, message: result.message });
      await this.postState();
    } catch (error) {
      lastSyncAt = new Date().toISOString();
      lastSyncStatus = 'error';
      lastSyncMessage = error instanceof Error ? error.message : String(error);

      logError('Sync failed.', error);
      this.postMessage({ type: 'syncFinished', ok: false, message: lastSyncMessage });
      await this.postState();
    }
  }
}
