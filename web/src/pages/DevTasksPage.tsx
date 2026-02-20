import React, { useState, useEffect } from 'react'
import { Card, Typography, Table, Tag, Button, Space, Popconfirm, Tooltip, message } from 'antd'
import { DeleteOutlined, LinkOutlined, PlusOutlined } from '@ant-design/icons'
import type { ColumnsType } from 'antd/es/table'
import { devTaskApi } from '@/api'
import type { DevTask } from '@/types'

const { Title } = Typography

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
  namespace: string
  framework: string
  phase: string
  externalURL?: string
  creationTimestamp: string
}

const DevTasksPage: React.FC = () => {
  const [tasks, setTasks] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  const fetchTasks = async () => {
    try {
      const response = await devTaskApi.list()
      setTasks(response.data || [])
    } catch (error: any) {
      message.error('Failed to fetch tasks: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchTasks()
    const interval = setInterval(fetchTasks, 10000)
    return () => clearInterval(interval)
  }, [])

  const handleDelete = async (name: string) => {
    try {
      await devTaskApi.delete(name)
      message.success('Task deleted')
      fetchTasks()
    } catch (error: any) {
      message.error('Failed to delete: ' + error.message)
    }
  }

  const getFramework = (task: any): string => {
    if (task.spec?.codeserver) return 'CodeServer'
    if (task.spec?.jupyter) return 'Jupyter'
    if (task.spec?.novnc) return 'noVNC'
    return '-'
  }

  const columns: ColumnsType<TaskRow> = [
    {
      title: 'Name',
      dataIndex: 'name',
      key: 'name',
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
        ) : (
          '-'
        ),
    },
    {
      title: 'Age',
      dataIndex: 'creationTimestamp',
      key: 'age',
      render: (ts: string) => {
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
      render: (_, record) => (
        <Popconfirm title="Delete this task?" onConfirm={() => handleDelete(record.name)}>
          <Button danger size="small" icon={<DeleteOutlined />} />
        </Popconfirm>
      ),
    },
  ]

  const dataSource: TaskRow[] = tasks.map((t) => ({
    key: t.metadata.name,
    name: t.metadata.name,
    namespace: t.metadata.namespace,
    framework: getFramework(t),
    phase: t.status?.phase || 'pending',
    externalURL: t.status?.externalURL,
    creationTimestamp: t.metadata.creationTimestamp,
  }))

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 16 }}>
        <Title level={4}>Dev Tasks</Title>
        <Button type="primary" icon={<PlusOutlined />} href="/create/dev">
          Create Task
        </Button>
      </div>
      <Card>
        <Table columns={columns} dataSource={dataSource} loading={loading} pagination={{ pageSize: 20 }} />
      </Card>
    </div>
  )
}

export default DevTasksPage
