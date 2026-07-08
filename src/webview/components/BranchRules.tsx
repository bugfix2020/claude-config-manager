import { useMemo, useState } from 'react';
import { App, Button, Popconfirm, Space, Switch, Tag, Tooltip, Typography } from 'antd';
import { ModalForm, ProFormDigit, ProFormSwitch, ProFormText, ProFormTextArea, ProTable } from '@ant-design/pro-components';
import type { ProColumns } from '@ant-design/pro-components';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  ApartmentOutlined,
  InfoCircleOutlined,
  BranchesOutlined
} from '@ant-design/icons';
import type { BranchRuleItem } from '../../shared/types';
import { postMessage } from '../vscodeApi';

interface Props {
  items: BranchRuleItem[];
}

function createId(): string {
  return `branch-rule-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function BranchRules({ items }: Props) {
  const { message } = App.useApp();
  const [editing, setEditing] = useState<BranchRuleItem | null>(null);
  const [open, setOpen] = useState(false);

  const sortedItems = useMemo(() => [...items].sort((a, b) => b.priority - a.priority), [items]);

  const saveItems = (nextItems: BranchRuleItem[]) => {
    postMessage({ type: 'saveBranchRules', payload: nextItems });
  };

  const columns: ProColumns<BranchRuleItem>[] = [
    {
      title: '分支模式',
      dataIndex: 'pattern',
      width: 200,
      render: (_, record) => (
        <Tag color="blue" icon={<BranchesOutlined />}>
          {record.pattern}
        </Tag>
      )
    },
    {
      title: '优先级',
      dataIndex: 'priority',
      width: 100,
      sorter: (a, b) => a.priority - b.priority,
      render: (_, record) => (
        <Tag color={record.priority <= 10 ? 'purple' : record.priority <= 50 ? 'blue' : 'default'}>
          {record.priority}
        </Tag>
      )
    },
    {
      title: '状态',
      dataIndex: 'enabled',
      width: 100,
      render: (_, record) => (
        <Switch
          checked={record.enabled}
          onChange={(checked) => saveItems(items.map((item) => (item.id === record.id ? { ...item, enabled: checked } : item)))}
        />
      )
    },
    {
      title: '规则内容',
      dataIndex: 'content',
      ellipsis: true,
      render: (_, record) => (
        <Tooltip title={record.content}>
          <Typography.Text type="secondary" style={{ fontSize: 13 }}>
            {record.content.substring(0, 50)}...
          </Typography.Text>
        </Tooltip>
      )
    },
    {
      title: '操作',
      valueType: 'option',
      width: 120,
      render: (_, record) => (
        <Space>
          <Tooltip title="编辑">
            <Button
              type="text"
              size="small"
              icon={<EditOutlined />}
              onClick={() => {
                setEditing(record);
                setOpen(true);
              }}
            />
          </Tooltip>
          <Popconfirm
            title="确认删除"
            description="删除后无法恢复，确认删除此分支规则？"
            onConfirm={() => {
              saveItems(items.filter((item) => item.id !== record.id));
              message.success('已删除');
            }}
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
            <ApartmentOutlined style={{ marginRight: 8, color: '#3b82f6' }} />
            分支规则列表
          </Typography.Text>
          <Tag color="blue">{items.length} 条规则</Tag>
        </div>
        <div className="ccm-toolbar-right">
          <Tooltip title="分支规则根据当前 Git 分支名匹配，支持 * 通配符，例如 feature/*">
            <InfoCircleOutlined style={{ color: '#9ca3af' }} />
          </Tooltip>
          <Button
            className="ccm-btn ccm-btn-primary"
            icon={<PlusOutlined />}
            onClick={() => {
              setEditing(null);
              setOpen(true);
            }}
          >
            新增规则
          </Button>
        </div>
      </div>

      <ProTable<BranchRuleItem>
        rowKey="id"
        search={false}
        options={false}
        dataSource={sortedItems}
        columns={columns}
        pagination={{ pageSize: 8 }}
        className="ccm-table"
        locale={{
          emptyText: (
            <div className="ccm-empty">
              <div className="ccm-empty-icon">
                <ApartmentOutlined />
              </div>
              <div className="ccm-empty-text">暂无分支规则</div>
              <div className="ccm-empty-hint">点击"新增规则"按钮添加第一条分支规则</div>
            </div>
          )
        }}
      />

      <ModalForm<BranchRuleItem>
        title={
          <span>
            <ApartmentOutlined style={{ marginRight: 8, color: '#3b82f6' }} />
            {editing ? '编辑分支规则' : '新增分支规则'}
          </span>
        }
        open={open}
        modalProps={{ destroyOnClose: true }}
        initialValues={editing ?? { enabled: true, priority: 10 }}
        onOpenChange={setOpen}
        onFinish={async (values) => {
          const nextItem: BranchRuleItem = {
            id: editing?.id ?? createId(),
            pattern: values.pattern,
            content: values.content,
            enabled: values.enabled ?? true,
            priority: values.priority ?? 10
          };

          const nextItems = editing
            ? items.map((item) => (item.id === editing.id ? nextItem : item))
            : [...items, nextItem];

          saveItems(nextItems);
          setOpen(false);
          message.success('保存成功');
          return true;
        }}
      >
        <ProFormText
          name="pattern"
          label="分支模式"
          placeholder="例如：feature/*, hotfix/*, release/*"
          rules={[{ required: true, message: '请输入分支模式' }]}
          tooltip="支持 * 通配符，例如 feature/* 匹配所有 feature/ 开头的分支"
        />
        <ProFormTextArea
          name="content"
          label="规则内容"
          placeholder="输入此分支规则的内容，支持 Markdown 格式..."
          fieldProps={{ rows: 8 }}
          rules={[{ required: true, message: '请输入规则内容' }]}
        />
        <Space size="large">
          <ProFormDigit
            name="priority"
            label="优先级"
            tooltip="数字越小优先级越高"
            min={0}
            max={999}
            width="sm"
          />
          <ProFormSwitch name="enabled" label="启用状态" />
        </Space>
      </ModalForm>
    </div>
  );
}
