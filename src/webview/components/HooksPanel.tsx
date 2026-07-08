import { useState } from 'react';
import { App, Button, Popconfirm, Space, Switch, Tag, Tooltip, Typography } from 'antd';
import { ModalForm, ProFormSelect, ProFormSwitch, ProFormText, ProFormTextArea, ProTable } from '@ant-design/pro-components';
import type { ProColumns } from '@ant-design/pro-components';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ApiOutlined,
  InfoCircleOutlined,
  ThunderboltOutlined,
  WindowsOutlined,
  AppleOutlined,
  LinuxOutlined,
  CodeOutlined,
  GlobalOutlined,
  MessageOutlined
} from '@ant-design/icons';
import type { HookItem } from '../../shared/types';
import { postMessage } from '../vscodeApi';

interface Props {
  items: HookItem[];
}

function createId(): string {
  return `hook-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

const EVENT_OPTIONS = [
  { label: 'SessionStart - 会话开始时', value: 'SessionStart' },
  { label: 'SessionEnd - 会话结束时', value: 'SessionEnd' },
  { label: 'PreToolUse - 工具使用前', value: 'PreToolUse' },
  { label: 'PostToolUse - 工具使用后', value: 'PostToolUse' },
  { label: 'Stop - 停止时', value: 'Stop' },
  { label: 'SubagentStop - 子代理停止时', value: 'SubagentStop' },
  { label: 'Notification - 通知时', value: 'Notification' },
  { label: 'UserPromptSubmit - 用户提交时', value: 'UserPromptSubmit' },
  { label: 'ConfigChange - 配置变化时', value: 'ConfigChange' }
];

const TYPE_OPTIONS = [
  { label: 'command - 执行命令', value: 'command' },
  { label: 'http - HTTP 请求', value: 'http' },
  { label: 'prompt - 提示词注入', value: 'prompt' }
];

const PLATFORM_OPTIONS = [
  { label: '全平台', value: 'all' },
  { label: 'Windows', value: 'win32' },
  { label: 'macOS', value: 'darwin' },
  { label: 'Linux', value: 'linux' }
];

export function HooksPanel({ items }: Props) {
  const { message } = App.useApp();
  const [editing, setEditing] = useState<HookItem | null>(null);
  const [open, setOpen] = useState(false);
  const [hookType, setHookType] = useState<string>('command');

  const saveItems = (nextItems: HookItem[]) => {
    postMessage({ type: 'saveHooks', payload: nextItems });
  };

  const getPlatformIcon = (platform?: string) => {
    switch (platform) {
      case 'win32': return <WindowsOutlined style={{ color: '#3b82f6' }} />;
      case 'darwin': return <AppleOutlined style={{ color: '#8b5cf6' }} />;
      case 'linux': return <LinuxOutlined style={{ color: '#f59e0b' }} />;
      default: return <GlobalOutlined style={{ color: '#10b981' }} />;
    }
  };

  const getPlatformLabel = (platform?: string) => {
    switch (platform) {
      case 'win32': return 'Windows';
      case 'darwin': return 'macOS';
      case 'linux': return 'Linux';
      default: return '全平台';
    }
  };

  const getTypeIcon = (type?: string) => {
    switch (type) {
      case 'command': return <CodeOutlined style={{ color: '#10b981' }} />;
      case 'http': return <GlobalOutlined style={{ color: '#3b82f6' }} />;
      case 'prompt': return <MessageOutlined style={{ color: '#f59e0b' }} />;
      default: return <ApiOutlined />;
    }
  };

  const getTypeLabel = (type?: string) => {
    switch (type) {
      case 'command': return '命令';
      case 'http': return 'HTTP';
      case 'prompt': return '提示词';
      default: return '未知';
    }
  };

  const getTargetField = (item: HookItem) => {
    if (item.type === 'command') return item.command;
    if (item.type === 'http') return item.url;
    if (item.type === 'prompt') return item.prompt;
    return item.command;
  };

  const columns: ProColumns<HookItem>[] = [
    {
      title: '名称',
      dataIndex: 'name',
      width: 150,
      render: (_, record) => (
        <Typography.Text strong style={{ color: '#8b5cf6' }}>{record.name}</Typography.Text>
      )
    },
    {
      title: '类型',
      dataIndex: 'type',
      width: 100,
      render: (_, record) => (
        <Tag icon={getTypeIcon(record.type)} color={record.type === 'command' ? 'green' : record.type === 'http' ? 'blue' : 'orange'}>
          {getTypeLabel(record.type)}
        </Tag>
      )
    },
    {
      title: '事件',
      dataIndex: 'event',
      width: 140,
      render: (_, record) => (
        <Tag color="orange" icon={<ThunderboltOutlined />}>{record.event}</Tag>
      )
    },
    {
      title: '平台',
      dataIndex: 'platform',
      width: 100,
      render: (_, record) => (
        <Space size={4}>
          {getPlatformIcon(record.platform)}
          <span>{getPlatformLabel(record.platform)}</span>
        </Space>
      )
    },
    {
      title: '状态',
      dataIndex: 'enabled',
      width: 80,
      render: (_, record) => (
        <Switch
          checked={record.enabled}
          onChange={(checked) => saveItems(items.map((item) => (item.id === record.id ? { ...item, enabled: checked } : item)))}
        />
      )
    },
    {
      title: '目标',
      ellipsis: true,
      render: (_, record) => (
        <Tooltip title={getTargetField(record)}>
          <Typography.Text code style={{ fontSize: 12 }}>
            {(getTargetField(record) || '').substring(0, 40)}
          </Typography.Text>
        </Tooltip>
      )
    },
    {
      title: '操作',
      valueType: 'option',
      width: 100,
      render: (_, record) => (
        <Space size={4}>
          <Tooltip title="编辑">
            <Button type="text" size="small" icon={<EditOutlined />} onClick={() => {
              setEditing(record);
              setHookType(record.type);
              setOpen(true);
            }} />
          </Tooltip>
          <Popconfirm
            title="确认删除"
            description="删除后无法恢复"
            onConfirm={() => { saveItems(items.filter((item) => item.id !== record.id)); message.success('已删除'); }}
            okText="确认"
            cancelText="取消"
          >
            <Tooltip title="删除">
              <Button type="text" size="small" danger icon={<DeleteOutlined />} />
            </Tooltip>
          </Popconfirm>
        </Space>
      )
    }
  ];

  return (
    <div className="ccm-fade-in">
      <div className="ccm-toolbar">
        <div className="ccm-toolbar-left">
          <Typography.Text strong style={{ fontSize: 16 }}>
            <ApiOutlined style={{ marginRight: 8, color: '#f59e0b' }} />
            Hooks 列表
          </Typography.Text>
          <Tag color="orange">{items.length} 个</Tag>
        </div>
        <div className="ccm-toolbar-right">
          <Tooltip title="Claude Code 的事件钩子，支持 command / http / prompt 三种类型">
            <InfoCircleOutlined style={{ color: '#9ca3af' }} />
          </Tooltip>
          <Button
            className="ccm-btn ccm-btn-primary"
            icon={<PlusOutlined />}
            onClick={() => { setEditing(null); setHookType('command'); setOpen(true); }}
          >
            新增 Hook
          </Button>
        </div>
      </div>

      <ProTable<HookItem>
        rowKey="id"
        search={false}
        options={false}
        dataSource={items}
        columns={columns}
        pagination={{ pageSize: 8 }}
        className="ccm-table"
        locale={{
          emptyText: (
            <div className="ccm-empty">
              <div className="ccm-empty-icon"><ApiOutlined /></div>
              <div className="ccm-empty-text">暂无 Hooks</div>
              <div className="ccm-empty-hint">点击"新增 Hook"按钮添加第一个事件钩子</div>
            </div>
          )
        }}
      />

      <ModalForm<HookItem>
        title={
          <span>
            <ApiOutlined style={{ marginRight: 8, color: '#f59e0b' }} />
            {editing ? '编辑 Hook' : '新增 Hook'}
          </span>
        }
        open={open}
        modalProps={{ destroyOnClose: true }}
        initialValues={editing ?? { enabled: true, platform: 'all', type: 'command', event: 'Stop' }}
        onOpenChange={setOpen}
        onFinish={async (values) => {
          const nextItem: HookItem = {
            id: editing?.id ?? createId(),
            name: values.name,
            event: values.event,
            type: values.type,
            command: values.command,
            url: values.url,
            prompt: values.prompt,
            matcher: values.matcher,
            enabled: values.enabled ?? true,
            platform: values.platform ?? 'all'
          };

          const nextItems = editing
            ? items.map((item) => (item.id === editing.id ? nextItem : item))
            : [...items, nextItem];

          saveItems(nextItems);
          setOpen(false);
          message.success('保存成功');
          return true;
        }}
        onValuesChange={(changed) => {
          if (changed.type) { setHookType(changed.type); }
        }}
      >
        <ProFormText name="name" label="Hook 名称" placeholder="例如：停止通知" rules={[{ required: true, message: '请输入名称' }]} />

        <ProFormSelect
          name="type"
          label="Hook 类型"
          options={TYPE_OPTIONS}
          rules={[{ required: true, message: '请选择类型' }]}
          tooltip="command: 执行系统命令; http: 发送 HTTP 请求; prompt: 注入提示词"
        />

        <ProFormSelect
          name="event"
          label="触发事件"
          options={EVENT_OPTIONS}
          rules={[{ required: true, message: '请选择事件' }]}
          fieldProps={{ showSearch: true, allowClear: true }}
        />

        <ProFormText name="matcher" label="匹配器" placeholder="留空则匹配所有" tooltip="用于过滤特定工具或操作的匹配表达式" />

        {hookType === 'command' && (
          <ProFormText
            name="command"
            label="执行命令"
            placeholder="例如：powershell -Command '[console]::beep(800,200)'"
            rules={[{ required: true, message: '请输入命令' }]}
          />
        )}

        {hookType === 'http' && (
          <ProFormText
            name="url"
            label="请求 URL"
            placeholder="https://example.com/webhook"
            rules={[{ required: true, message: '请输入 URL' }]}
          />
        )}

        {hookType === 'prompt' && (
          <ProFormTextArea
            name="prompt"
            label="提示词内容"
            placeholder="输入要注入的提示词..."
            fieldProps={{ rows: 4 }}
            rules={[{ required: true, message: '请输入提示词' }]}
          />
        )}

        <ProFormSelect name="platform" label="目标平台" options={PLATFORM_OPTIONS} />
        <ProFormSwitch name="enabled" label="启用状态" />
      </ModalForm>
    </div>
  );
}
