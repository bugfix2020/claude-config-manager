import { Card, Col, Descriptions, Row, Statistic, Tag, Typography } from 'antd';
import {
  FileTextOutlined,
  ApartmentOutlined,
  ApiOutlined,
  CheckCircleOutlined,
  CloseCircleOutlined,
  ClockCircleOutlined,
  FolderOutlined,
  BranchesOutlined,
  ThunderboltOutlined,
  SyncOutlined
} from '@ant-design/icons';
import type { ClaudeConfigState } from '../../shared/types';

interface Props {
  state: ClaudeConfigState;
}

export function Dashboard({ state }: Props) {
  const getStatusIcon = () => {
    switch (state.lastSyncStatus) {
      case 'success':
        return <CheckCircleOutlined style={{ color: '#10b981' }} />;
      case 'error':
        return <CloseCircleOutlined style={{ color: '#ef4444' }} />;
      default:
        return <ClockCircleOutlined style={{ color: '#9ca3af' }} />;
    }
  };

  const getStatusClass = () => {
    switch (state.lastSyncStatus) {
      case 'success':
        return 'ccm-status-success';
      case 'error':
        return 'ccm-status-error';
      default:
        return 'ccm-status-idle';
    }
  };

  const getStatusDotClass = () => {
    switch (state.lastSyncStatus) {
      case 'success':
        return 'ccm-status-dot-success';
      case 'error':
        return 'ccm-status-dot-error';
      default:
        return 'ccm-status-dot-idle';
    }
  };

  return (
    <div className="ccm-fade-in">
      {/* 统计卡片 */}
      <Row gutter={[16, 16]} style={{ marginBottom: 24 }}>
        <Col xs={24} sm={8}>
          <Card className="ccm-card ccm-stat-card">
            <div className="ccm-stat-value">{state.globalInstructions.length}</div>
            <div className="ccm-stat-label">
              <FileTextOutlined style={{ marginRight: 8 }} />
              全局指令
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card className="ccm-card ccm-stat-card">
            <div className="ccm-stat-value">{state.branchRules.length}</div>
            <div className="ccm-stat-label">
              <ApartmentOutlined style={{ marginRight: 8 }} />
              分支规则
            </div>
          </Card>
        </Col>
        <Col xs={24} sm={8}>
          <Card className="ccm-card ccm-stat-card">
            <div className="ccm-stat-value">{state.hooks.length}</div>
            <div className="ccm-stat-label">
              <ApiOutlined style={{ marginRight: 8 }} />
              Hooks
            </div>
          </Card>
        </Col>
      </Row>

      {/* 工作区状态 */}
      <Card className="ccm-card">
        <div className="ccm-card-header">
          <h3 className="ccm-card-title">
            <FolderOutlined style={{ marginRight: 8 }} />
            工作区状态
          </h3>
        </div>
        <div className="ccm-card-body">
          <Descriptions column={1} size="middle">
            <Descriptions.Item label={
              <span>
                <FolderOutlined style={{ marginRight: 8, color: '#8b5cf6' }} />
                工作区根目录
              </span>
            }>
              {state.workspaceRoot ? (
                <Typography.Text code style={{ fontSize: 13 }}>
                  {state.workspaceRoot}
                </Typography.Text>
              ) : (
                <Typography.Text type="secondary">未打开工作区</Typography.Text>
              )}
            </Descriptions.Item>

            <Descriptions.Item label={
              <span>
                <BranchesOutlined style={{ marginRight: 8, color: '#3b82f6' }} />
                Git 分支
              </span>
            }>
              {state.branchName ? (
                <Tag className="ccm-tag ccm-tag-blue">
                  {state.branchName}
                </Tag>
              ) : (
                <Typography.Text type="secondary">未知</Typography.Text>
              )}
            </Descriptions.Item>

            <Descriptions.Item label={
              <span>
                <ThunderboltOutlined style={{ marginRight: 8, color: '#f59e0b' }} />
                自动同步
              </span>
            }>
              {state.autoMaterialize ? (
                <Tag className="ccm-tag ccm-tag-green">已启用</Tag>
              ) : (
                <Tag className="ccm-tag ccm-tag-gray">已禁用</Tag>
              )}
            </Descriptions.Item>

            <Descriptions.Item label={
              <span>
                <SyncOutlined style={{ marginRight: 8, color: '#8b5cf6' }} />
                最后同步状态
              </span>
            }>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <span className={`ccm-status ${getStatusClass()}`}>
                  <span className={`ccm-status-dot ${getStatusDotClass()}`} />
                  {state.lastSyncStatus === 'success' ? '成功' : state.lastSyncStatus === 'error' ? '失败' : '等待中'}
                </span>
                {state.lastSyncMessage && (
                  <Typography.Text type="secondary" style={{ fontSize: 13 }}>
                    {state.lastSyncMessage}
                  </Typography.Text>
                )}
              </div>
            </Descriptions.Item>

            <Descriptions.Item label={
              <span>
                <ClockCircleOutlined style={{ marginRight: 8, color: '#6b7280' }} />
                最后同步时间
              </span>
            }>
              {state.lastSyncAt ? (
                <Typography.Text>
                  {new Date(state.lastSyncAt).toLocaleString('zh-CN')}
                </Typography.Text>
              ) : (
                <Typography.Text type="secondary">从未同步</Typography.Text>
              )}
            </Descriptions.Item>
          </Descriptions>
        </div>
      </Card>
    </div>
  );
}
