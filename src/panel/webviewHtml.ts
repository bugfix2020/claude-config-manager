import * as vscode from 'vscode';
import fs from 'node:fs/promises';
import { getNonce } from './nonce';

function isExternalUri(value: string): boolean {
  return (
    value.startsWith('http://') ||
    value.startsWith('https://') ||
    value.startsWith('data:') ||
    value.startsWith('vscode-webview:') ||
    value.startsWith('vscode-resource:')
  );
}

function normalizeAssetPath(value: string): string {
  return value.replace(/^\.\//, '').replace(/^\//, '');
}

export async function getWebviewHtml(
  webview: vscode.Webview,
  extensionUri: vscode.Uri
): Promise<string> {
  const indexUri = vscode.Uri.joinPath(extensionUri, 'webview-dist', 'index.html');
  const indexPath = indexUri.fsPath;
  let html = await fs.readFile(indexPath, 'utf8');

  const nonce = getNonce();

  html = html.replace(/(src|href)="([^"]+)"/g, (_match, attr: string, rawValue: string) => {
    if (isExternalUri(rawValue) || rawValue.startsWith('#')) {
      return `${attr}="${rawValue}"`;
    }

    const normalized = normalizeAssetPath(rawValue);
    const resourceUri = webview.asWebviewUri(
      vscode.Uri.joinPath(extensionUri, 'webview-dist', normalized)
    );

    return `${attr}="${resourceUri.toString()}"`;
  });

  html = html.replace(/<script /g, `<script nonce="${nonce}" `);

  const csp = [
    "default-src 'none'",
    `img-src ${webview.cspSource} https: data:`,
    `font-src ${webview.cspSource}`,
    `style-src ${webview.cspSource} 'unsafe-inline'`,
    `script-src ${webview.cspSource} 'nonce-${nonce}'`
  ].join('; ');

  const cspMeta = `<meta http-equiv="Content-Security-Policy" content="${csp}">`;

  if (html.includes('</head>')) {
    html = html.replace('</head>', `${cspMeta}\n</head>`);
  } else {
    html = `${cspMeta}\n${html}`;
  }

  return html;
}
