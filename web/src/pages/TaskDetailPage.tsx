import React, { useEffect, useState } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { message, Spin } from 'antd'
import TaskDetail from '@/components/TaskDetail'
import { devTaskApi, inferenceTaskApi, trainTaskApi, fineTuneTaskApi, evalTaskApi } from '@/api'

const TaskDetailPage: React.FC = () => {
  const { type, name } = useParams<{ type: string; name: string }>()
  const navigate = useNavigate()
  const [task, setTask] = useState<any>(null)
  const [loading, setLoading] = useState(true)

  const getApi = () => {
    switch (type) {
      case 'devtasks': return devTaskApi
      case 'inferencetasks': return inferenceTaskApi
      case 'traintasks': return trainTaskApi
      case 'finetunetasks': return fineTuneTaskApi
      case 'evaltasks': return evalTaskApi
      default: return null
    }
  }

  const fetchTask = async () => {
    if (!type || !name) return
    const api = getApi()
    if (!api) return

    try {
      setLoading(true)
      const response = await api.get(name)
      setTask(response.data)
    } catch (error: any) {
      message.error('Failed to fetch task: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!type || !name) return
    const api = getApi()
    if (!api) return

    try {
      await api.delete(name)
      message.success('Task deleted')
      navigate('/')
    } catch (error: any) {
      message.error('Failed to delete task: ' + error.message)
    }
  }

  useEffect(() => {
    fetchTask()
  }, [type, name])

  if (loading) {
    return <Spin />
  }

  const typeName = type?.replace('tasks', 'Task').replace('dev', 'Dev').replace('inference', 'Inference').replace('train', 'Train').replace('finetune', 'FineTune').replace('eval', 'Eval')

  return (
    <TaskDetail 
      task={task} 
      type={typeName || ''} 
      onDelete={handleDelete}
      onRefresh={fetchTask}
    />
  )
}

export default TaskDetailPage
