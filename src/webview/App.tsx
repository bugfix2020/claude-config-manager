import { useEffect, useMemo, useState } from 'react';
import { App as AntApp, ConfigProvider, theme } from 'antd';
import type { ExtensionToWebviewMessage } from '../shared/protocol';
import type { ClaudeConfigState } from '../shared/types';
import { postMessage } from './vscodeApi';
import { AppShell } from './components/AppShell';

const initialState: ClaudeConfigState = {
  workspaceRoot: null,
  branchName: null,
  matchedProfile: null,
  autoMaterialize: true,
  globalInstructions: [],
  branchRules: [],
  hooks: [],
  generatedFiles: [],
  lastSyncAt: null,
  lastSyncStatus: 'idle',
  lastSyncMessage: null
};

function detectDarkMode(): boolean {
  // VS Code 在 body 上添加主题 class
  const body = document.body;
  const bodyClasses = body.className;

  // vscode-dark / vscode-light / vscode-high-contrast
  if (bodyClasses.includes('vscode-light')) {
    return false;
  }
  if (bodyClasses.includes('vscode-dark') || bodyClasses.includes('vscode-high-contrast')) {
    return true;
  }

  // 检查 CSS 变量亮度
  const bg = getComputedStyle(document.documentElement).getPropertyValue('--vscode-editor-background').trim();
  if (bg) {
    // 解析 hex 或 rgb
    let r = 0, g = 0, b = 0;
    if (bg.startsWith('#')) {
      const hex = bg.slice(1);
      if (hex.length === 6) {
        r = parseInt(hex.slice(0, 2), 16);
        g = parseInt(hex.slice(2, 4), 16);
        b = parseInt(hex.slice(4, 6), 16);
      }
    } else if (bg.startsWith('rgb')) {
      const match = bg.match(/(\d+)/g);
      if (match && match.length >= 3) {
        r = parseInt(match[0]);
        g = parseInt(match[1]);
        b = parseInt(match[2]);
      }
    }
    const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
    return luminance < 0.5;
  }

  // 默认深色
  return true;
}

export default function App() {
  const [state, setState] = useState<ClaudeConfigState>(initialState);
  const [syncing, setSyncing] = useState(false);
  const [isDark, setIsDark] = useState(true);

  useEffect(() => {
    setIsDark(detectDarkMode());

    // 监听主题变化
    const observer = new MutationObserver(() => {
      setIsDark(detectDarkMode());
    });
    observer.observe(document.body, { attributes: true, attributeFilter: ['class'] });

    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const listener = (event: MessageEvent<ExtensionToWebviewMessage>) => {
      const message = event.data;

      if (message.type === 'state') {
        setState(message.payload);
      }

      if (message.type === 'operationResult') {
        if (message.ok) {
          window.dispatchEvent(new CustomEvent('ccm:toast-success', { detail: message.message }));
        } else {
          window.dispatchEvent(new CustomEvent('ccm:toast-error', { detail: message.message }));
        }
      }

      if (message.type === 'syncStarted') {
        setSyncing(true);
      }

      if (message.type === 'syncFinished') {
        setSyncing(false);
        window.dispatchEvent(
          new CustomEvent(message.ok ? 'ccm:toast-success' : 'ccm:toast-error', {
            detail: message.message
          })
        );
      }
    };

    window.addEventListener('message', listener);
    postMessage({ type: 'webviewReady' });

    return () => window.removeEventListener('message', listener);
  }, []);

  const algorithm = useMemo(() => {
    return isDark ? theme.darkAlgorithm : theme.defaultAlgorithm;
  }, [isDark]);

  return (
    <ConfigProvider
      theme={{
        algorithm,
        token: {
          colorPrimary: '#8b5cf6',
          borderRadius: 8,
          fontFamily: 'var(--vscode-font-family)',
          colorBgContainer: isDark ? undefined : '#ffffff',
          colorBgElevated: isDark ? undefined : '#ffffff'
        }
      }}
    >
      <AntApp>
        <AppShell state={state} syncing={syncing} isDark={isDark} />
      </AntApp>
    </ConfigProvider>
  );
}
