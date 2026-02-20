import React from 'react'
import { Card, Descriptions, Tag, Button, Space, Popconfirm, Typography } from 'antd'
import { DeleteOutlined, LinkOutlined, ReloadOutlined } from '@ant-design/icons'
import type { TaskStatus } from '@/types'

const { Title } = Typography

const phaseColors: Record<string, string> = {
  pending: 'default',
  creating: 'processing',
  running: 'success',
  completed: 'success',
  failed: 'error',
  terminating: 'warning',
}

interface TaskDetailProps {
  task: any
  type: string
  onDelete: () => void
  onRefresh: () => void
}

const TaskDetail: React.FC<TaskDetailProps> = ({ task, type, onDelete, onRefresh }) => {
  if (!task) return null

  const getFramework = (): string => {
    if (task.spec?.codeserver) return 'CodeServer'
    if (task.spec?.jupyter) return 'Jupyter'
    if (task.spec?.novnc) return 'noVNC'
    if (task.spec?.vllm) return 'VLLM'
    if (task.spec?.llamaCpp) return 'LlamaCpp'
    if (task.spec?.tgi) return 'TGI'
    if (task.spec?.pytorch) return 'PyTorch'
    if (task.spec?.tensorflow) return 'TensorFlow'
    if (task.spec?.lora) return 'LoRA'
    if (task.spec?.llamafactory) return 'LlamaFactory'
    if (task.spec?.opencompass) return 'OpenCompass'
    if (task.spec?.lmEval) return 'LM-Eval'
    return '-'
  }

  return (
    <Card>
      <Space style={{ marginBottom: 16 }}>
        <Button icon={<ReloadOutlined />} onClick={onRefresh}>Refresh</Button>
        {task.status?.externalURL && (
          <Button 
            type="primary" 
            icon={<LinkOutlined />}
            href={task.status.externalURL}
            target="_blank"
          >
            Open
          </Button>
        )}
        <Popconfirm title="Delete this task?" onConfirm={onDelete}>
          <Button danger icon={<DeleteOutlined />}>Delete</Button>
        </Popconfirm>
      </Space>

      <Descriptions bordered column={2}>
        <Descriptions.Item label="Name">{task.metadata?.name}</Descriptions.Item>
        <Descriptions.Item label="Namespace">{task.metadata?.namespace}</Descriptions.Item>
        <Descriptions.Item label="Type">
          <Tag color="blue">{type}</Tag>
        </Descriptions.Item>
        <Descriptions.Item label="Framework">
          <Tag color="purple">{getFramework()}</Tag>
        </Descriptions.Item>
        <Descriptions.Item label="Phase">
          <Tag color={phaseColors[task.status?.phase] || 'default'}>
            {task.status?.phase || 'pending'}
          </Tag>
        </Descriptions.Item>
        <Descriptions.Item label="Pod Name">{task.status?.podName || '-'}</Descriptions.Item>
        <Descriptions.Item label="Service URL">{task.status?.serviceURL || '-'}</Descriptions.Item>
        <Descriptions.Item label="External URL">
          {task.status?.externalURL ? (
            <a href={task.status.externalURL} target="_blank" rel="noopener noreferrer">
              {task.status.externalURL}
            </a>
          ) : '-'}
        </Descriptions.Item>
        <Descriptions.Item label="Message" span={2}>
          {task.status?.message || '-'}
        </Descriptions.Item>
      </Descriptions>

      <Title level={5} style={{ marginTop: 24 }}>Spec</Title>
      <pre style={{ background: '#f5f5f5', padding: 16, overflow: 'auto' }}>
        {JSON.stringify(task.spec, null, 2)}
      </pre>
    </Card>
  )
}

export default TaskDetail
