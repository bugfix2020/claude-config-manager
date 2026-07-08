import { useEffect } from 'react';
import { App, Button, Space, Tabs, Tag, Typography } from 'antd';
import {
  BranchesOutlined,
  CodeOutlined,
  FileMarkdownOutlined,
  SettingOutlined,
  SyncOutlined,
  ThunderboltOutlined,
  DashboardOutlined,
  FileTextOutlined,
  ApartmentOutlined,
  ApiOutlined,
  FolderOpenOutlined
} from '@ant-design/icons';
import type { ClaudeConfigState } from '../../shared/types';
import { postMessage } from '../vscodeApi';
import { Dashboard } from './Dashboard';
import { GlobalInstructions } from './GlobalInstructions';
import { BranchRules } from './BranchRules';
import { HooksPanel } from './HooksPanel';
import { GeneratedPreview } from './GeneratedPreview';

interface Props {
  state: ClaudeConfigState;
  syncing: boolean;
  isDark: boolean;
}

export function AppShell({ state, syncing, isDark }: Props) {
  const { message } = App.useApp();

  useEffect(() => {
    const success = (event: Event) => {
      message.success((event as CustomEvent<string>).detail);
    };
    const error = (event: Event) => {
      message.error((event as CustomEvent<string>).detail);
    };

    window.addEventListener('ccm:toast-success', success);
    window.addEventListener('ccm:toast-error', error);

    return () => {
      window.removeEventListener('ccm:toast-success', success);
      window.removeEventListener('ccm:toast-error', error);
    };
  }, [message]);

  return (
    <div className="ccm-page ccm-fade-in">
      {/* 头部区域 */}
      <header className="ccm-header">
        <div className="ccm-header-left">
          <Typography.Title level={2} className="ccm-title">
            <ThunderboltOutlined style={{ marginRight: 12 }} />
            Claude Config Manager
          </Typography.Title>
          <Typography.Text className="ccm-subtitle">
            VS Code 配置同步 → Claude Code 本地文件生成器
          </Typography.Text>
        </div>

        <div className="ccm-header-right">
          <Tag className="ccm-tag ccm-tag-purple" icon={<CodeOutlined />}>
            CCM
          </Tag>
          {state.branchName ? (
            <Tag className="ccm-tag ccm-tag-blue" icon={<BranchesOutlined />}>
              {state.branchName}
            </Tag>
          ) : (
            <Tag className="ccm-tag ccm-tag-gray">未检测到分支</Tag>
          )}
          <Button
            className="ccm-btn ccm-btn-secondary"
            icon={<SettingOutlined />}
            onClick={() => postMessage({ type: 'openSettings' })}
          >
            设置
          </Button>
          <Button
            className="ccm-btn ccm-btn-secondary"
            icon={<FileMarkdownOutlined />}
            onClick={() => postMessage({ type: 'openLocalClaudeFile' })}
          >
            CLAUDE.local.md
          </Button>
          <Button
            className="ccm-btn ccm-btn-primary"
            icon={<SyncOutlined spin={syncing} />}
            loading={syncing}
            onClick={() => postMessage({ type: 'syncNow' })}
          >
            {syncing ? '同步中...' : '立即同步'}
          </Button>
        </div>
      </header>

      {/* 主内容区 */}
      <Tabs
        defaultActiveKey="dashboard"
        className="ccm-tabs"
        items={[
          {
            key: 'dashboard',
            label: (
              <span>
                <DashboardOutlined style={{ marginRight: 8 }} />
                仪表盘
              </span>
            ),
            children: <Dashboard state={state} />
          },
          {
            key: 'globalInstructions',
            label: (
              <span>
                <FileTextOutlined style={{ marginRight: 8 }} />
                全局指令
              </span>
            ),
            children: <GlobalInstructions items={state.globalInstructions} />
          },
          {
            key: 'branchRules',
            label: (
              <span>
                <ApartmentOutlined style={{ marginRight: 8 }} />
                分支规则
              </span>
            ),
            children: <BranchRules items={state.branchRules} />
          },
          {
            key: 'hooks',
            label: (
              <span>
                <ApiOutlined style={{ marginRight: 8 }} />
                Hooks
              </span>
            ),
            children: <HooksPanel items={state.hooks} />
          },
          {
            key: 'generated',
            label: (
              <span>
                <FolderOpenOutlined style={{ marginRight: 8 }} />
                生成文件
              </span>
            ),
            children: <GeneratedPreview files={state.generatedFiles} />
          }
        ]}
      />
    </div>
  );
}
