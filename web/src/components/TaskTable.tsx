import React from 'react'
import { Table, Tag, Space, Button, Popconfirm, Tooltip } from 'antd'
import { DeleteOutlined, LinkOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import { useTasks } from '@/hooks/useTasks'
import type { TaskStatus } from '@/types'

const phaseColors: Record<string, string> = {
  pending: 'default',
  creating: 'processing',
  running: 'success',
  completed: 'success',
  failed: 'error',
  terminating: 'warning',
}

interface TaskRow {
  key: string
  name: string
  type: string
  framework: string
  phase: string
  namespace: string
  externalURL?: string
  creationTimestamp?: string
}

const TaskTable: React.FC = () => {
  const { tasks, loading, deleteTask } = useTasks()

  const getFramework = (task: any): string => {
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

  const toRows = (): TaskRow[] => {
    if (!tasks) return []
    const rows: TaskRow[] = []
    
    tasks.devTasks?.forEach((t: any) => rows.push({
      key: `dev-${t.metadata.name}`,
      name: t.metadata.name,
      type: 'DevTask',
      framework: getFramework(t),
      phase: t.status?.phase || 'pending',
      namespace: t.metadata.namespace,
      externalURL: t.status?.externalURL,
      creationTimestamp: t.metadata.creationTimestamp,
    }))
    
    tasks.inferenceTasks?.forEach((t: any) => rows.push({
      key: `inference-${t.metadata.name}`,
      name: t.metadata.name,
      type: 'InferenceTask',
      framework: getFramework(t),
      phase: t.status?.phase || 'pending',
      namespace: t.metadata.namespace,
      externalURL: t.status?.externalURL,
      creationTimestamp: t.metadata.creationTimestamp,
    }))
    
    tasks.trainTasks?.forEach((t: any) => rows.push({
      key: `train-${t.metadata.name}`,
      name: t.metadata.name,
      type: 'TrainTask',
      framework: getFramework(t),
      phase: t.status?.phase || 'pending',
      namespace: t.metadata.namespace,
      creationTimestamp: t.metadata.creationTimestamp,
    }))
    
    tasks.fineTuneTasks?.forEach((t: any) => rows.push({
      key: `finetune-${t.metadata.name}`,
      name: t.metadata.name,
      type: 'FineTuneTask',
      framework: getFramework(t),
      phase: t.status?.phase || 'pending',
      namespace: t.metadata.namespace,
      creationTimestamp: t.metadata.creationTimestamp,
    }))
    
    tasks.evalTasks?.forEach((t: any) => rows.push({
      key: `eval-${t.metadata.name}`,
      name: t.metadata.name,
      type: 'EvalTask',
      framework: getFramework(t),
      phase: t.status?.phase || 'pending',
      namespace: t.metadata.namespace,
      creationTimestamp: t.metadata.creationTimestamp,
    }))

    return rows
  }

  const getTypeApi = (type: string): string => {
    const map: Record<string, string> = {
      DevTask: 'devtasks',
      InferenceTask: 'inferencetasks',
      TrainTask: 'traintasks',
      FineTuneTask: 'finetunetasks',
      EvalTask: 'evaltasks',
    }
    return map[type] || type.toLowerCase()
  }

  const columns: ColumnsType<TaskRow> = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
      render: (text: string, record: TaskRow) => (
        <a href={`/${getTypeApi(record.type)}/${text}`}>{text}</a>
      ),
    },
    {
      title: 'Type',
      dataIndex: 'type',
      key: 'type',
      render: (text: string) => <Tag color="blue">{text}</Tag>,
    },
    {
      title: 'Framework',
      dataIndex: 'framework',
      key: 'framework',
    },
    {
      title: 'Phase',
      dataIndex: 'phase',
      key: 'phase',
      render: (phase: string) => (
        <Tag color={phaseColors[phase] || 'default'}>{phase}</Tag>
      ),
    },
    {
      title: 'Namespace',
      dataIndex: 'namespace',
      key: 'namespace',
    },
    {
      title: 'URL',
      dataIndex: 'externalURL',
      key: 'externalURL',
      render: (url?: string) => 
        url ? (
          <Tooltip title={url}>
            <a href={url} target="_blank" rel="noopener noreferrer">
              <LinkOutlined /> Open
            </a>
          </Tooltip>
        ) : '-',
    },
    {
      title: 'Age',
      dataIndex: 'creationTimestamp',
      key: 'age',
      render: (ts?: string) => {
        if (!ts) return '-'
        const age = Date.now() - new Date(ts).getTime()
        const minutes = Math.floor(age / 60000)
        const hours = Math.floor(minutes / 60)
        const days = Math.floor(hours / 24)
        if (days > 0) return `${days}d`
        if (hours > 0) return `${hours}h`
        return `${minutes}m`
      },
    },
    {
      title: 'Actions',
      key: 'actions',
      render: (_, record: TaskRow) => (
        <Space>
          <Popconfirm
            title="Delete this task?"
            onConfirm={() => deleteTask(getTypeApi(record.type), record.name)}
          >
            <Button danger size="small" icon={<DeleteOutlined />} />
          </Popconfirm>
        </Space>
      ),
    },
  ]

  return (
    <Table
      columns={columns}
      dataSource={toRows()}
      loading={loading}
      pagination={{ pageSize: 20 }}
    />
  )
}

export default TaskTable
