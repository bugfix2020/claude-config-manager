import { useMemo, useState } from 'react';
import { App, Button, Popconfirm, Space, Switch, Tag, Tooltip, Typography } from 'antd';
import { ModalForm, ProFormDigit, ProFormSwitch, ProFormText, ProFormTextArea, ProTable } from '@ant-design/pro-components';
import type { ProColumns } from '@ant-design/pro-components';
import {
  PlusOutlined,
  EditOutlined,
  DeleteOutlined,
  FileTextOutlined,
  InfoCircleOutlined
} from '@ant-design/icons';
import type { InstructionItem } from '../../shared/types';
import { postMessage } from '../vscodeApi';

interface Props {
  items: InstructionItem[];
}

function createId(): string {
  return `instruction-${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

export function GlobalInstructions({ items }: Props) {
  const { message } = App.useApp();
  const [editing, setEditing] = useState<InstructionItem | null>(null);
  const [open, setOpen] = useState(false);

  const sortedItems = useMemo(() => {
    return [...items].sort((a, b) => b.priority - a.priority);
  }, [items]);

  const saveItems = (nextItems: InstructionItem[]) => {
    postMessage({ type: 'saveGlobalInstructions', payload: nextItems });
  };

  const columns: ProColumns<InstructionItem>[] = [
    {
      title: '名称',
      dataIndex: 'name',
      width: 200,
      render: (_, record) => (
        <Typography.Text strong style={{ color: '#8b5cf6' }}>
          {record.name}
        </Typography.Text>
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
          onChange={(checked) => {
            saveItems(items.map((item) => (item.id === record.id ? { ...item, enabled: checked } : item)));
          }}
        />
      )
    },
    {
      title: '内容预览',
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
            description="删除后无法恢复，确认删除此指令？"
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
            <FileTextOutlined style={{ marginRight: 8, color: '#8b5cf6' }} />
            全局指令列表
          </Typography.Text>
          <Tag color="purple">{items.length} 条指令</Tag>
        </div>
        <div className="ccm-toolbar-right">
          <Tooltip title="全局指令会应用到所有项目，适合存放个人编码风格、通用规则等">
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
            新增指令
          </Button>
        </div>
      </div>

      <ProTable<InstructionItem>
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
                <FileTextOutlined />
              </div>
              <div className="ccm-empty-text">暂无全局指令</div>
              <div className="ccm-empty-hint">点击"新增指令"按钮添加第一条指令</div>
            </div>
          )
        }}
      />

      <ModalForm<InstructionItem>
        title={
          <span>
            <FileTextOutlined style={{ marginRight: 8, color: '#8b5cf6' }} />
            {editing ? '编辑全局指令' : '新增全局指令'}
          </span>
        }
        open={open}
        modalProps={{ destroyOnClose: true }}
        initialValues={editing ?? { enabled: true, priority: 10 }}
        onOpenChange={setOpen}
        onFinish={async (values) => {
          const nextItem: InstructionItem = {
            id: editing?.id ?? createId(),
            name: values.name,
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
          name="name"
          label="指令名称"
          placeholder="例如：个人工程风格"
          rules={[{ required: true, message: '请输入指令名称' }]}
        />
        <ProFormTextArea
          name="content"
          label="指令内容"
          placeholder="输入你的指令内容，支持 Markdown 格式..."
          fieldProps={{ rows: 8 }}
          rules={[{ required: true, message: '请输入指令内容' }]}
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
