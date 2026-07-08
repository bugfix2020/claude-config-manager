import type { WebviewToExtensionMessage } from '../shared/protocol';

declare global {
  interface Window {
    acquireVsCodeApi?: () => {
      postMessage: (message: WebviewToExtensionMessage) => void;
      getState: () => unknown;
      setState: (state: unknown) => void;
    };
  }
}

const vscode = window.acquireVsCodeApi ? window.acquireVsCodeApi() : undefined;

export function postMessage(message: WebviewToExtensionMessage): void {
  if (!vscode) {
    console.warn('VS Code API is not available. This page may be running outside VS Code Webview.');
    return;
  }
  vscode.postMessage(message);
}
