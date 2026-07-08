import { Empty, List, Typography, Tag, Space, Button, Tooltip } from 'antd';
import {
  FolderOpenOutlined,
  FileMarkdownOutlined,
  FileTextOutlined,
  FileOutlined,
  CopyOutlined,
  CheckOutlined
} from '@ant-design/icons';
import { useState } from 'react';

interface Props {
  files: string[];
}

export function GeneratedPreview({ files }: Props) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);

  const getFileIcon = (file: string) => {
    if (file.endsWith('.md')) {
      return <FileMarkdownOutlined style={{ color: '#8b5cf6' }} />;
    }
    if (file.endsWith('.json')) {
      return <FileTextOutlined style={{ color: '#3b82f6' }} />;
    }
    return <FileOutlined style={{ color: '#6b7280' }} />;
  };

  const getFileTypeTag = (file: string) => {
    if (file.endsWith('.md')) {
      return <Tag color="purple">Markdown</Tag>;
    }
    if (file.endsWith('.json')) {
      return <Tag color="blue">JSON</Tag>;
    }
    if (file.includes('exclude')) {
      return <Tag color="orange">Git 配置</Tag>;
    }
    return <Tag color="default">文件</Tag>;
  };

  const getFileName = (file: string) => {
    const parts = file.replace(/\\/g, '/').split('/');
    return parts[parts.length - 1];
  };

  const getRelativePath = (file: string) => {
    // 尝试提取相对路径
    const match = file.match(/[\/\\]([^\/\\]+[\/\\].*)$/);
    return match ? match[1] : file;
  };

  const copyToClipboard = async (text: string, index: number) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  if (!files.length) {
    return (
      <div className="ccm-fade-in">
        <div className="ccm-empty">
          <div className="ccm-empty-icon">
            <FolderOpenOutlined />
          </div>
          <div className="ccm-empty-text">暂无生成文件</div>
          <div className="ccm-empty-hint">点击"立即同步"按钮生成 Claude Code 本地文件</div>
        </div>
      </div>
    );
  }

  return (
    <div className="ccm-fade-in">
      <div className="ccm-toolbar">
        <div className="ccm-toolbar-left">
          <Typography.Text strong style={{ fontSize: 16 }}>
            <FolderOpenOutlined style={{ marginRight: 8, color: '#10b981' }} />
            生成文件列表
          </Typography.Text>
          <Tag color="green">{files.length} 个文件</Tag>
        </div>
      </div>

      <List
        className="ccm-card"
        bordered
        dataSource={files}
        renderItem={(file, index) => (
          <List.Item
            style={{
              padding: '16px 20px',
              borderBottom: index < files.length - 1 ? '1px solid rgba(107, 114, 128, 0.2)' : 'none'
            }}
          >
            <Space style={{ width: '100%', justifyContent: 'space-between' }}>
              <Space>
                {getFileIcon(file)}
                <div>
                  <div>
                    <Typography.Text strong>{getFileName(file)}</Typography.Text>
                    {getFileTypeTag(file)}
                  </div>
                  <div>
                    <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                      {getRelativePath(file)}
                    </Typography.Text>
                  </div>
                </div>
              </Space>
              <Tooltip title="复制路径">
                <Button
                  type="text"
                  size="small"
                  icon={copiedIndex === index ? <CheckOutlined style={{ color: '#10b981' }} /> : <CopyOutlined />}
                  onClick={() => copyToClipboard(file, index)}
                />
              </Tooltip>
            </Space>
          </List.Item>
        )}
      />
    </div>
  );
}
