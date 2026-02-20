import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react'
import { message } from 'antd'
import { taskApi, devTaskApi, inferenceTaskApi, trainTaskApi, fineTuneTaskApi, evalTaskApi } from '@/api'
import type { TaskListResponse, DevTask, InferenceTask, TrainTask, FineTuneTask, EvalTask } from '@/types'

interface TaskContextType {
  tasks: TaskListResponse | null
  loading: boolean
  refresh: () => Promise<void>
  deleteTask: (type: string, name: string) => Promise<void>
}

const TaskContext = createContext<TaskContextType | null>(null)

export const useTasks = () => {
  const context = useContext(TaskContext)
  if (!context) {
    throw new Error('useTasks must be used within TaskProvider')
  }
  return context
}

export const TaskProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [tasks, setTasks] = useState<TaskListResponse | null>(null)
  const [loading, setLoading] = useState(true)

  const refresh = async () => {
    try {
      setLoading(true)
      const response = await taskApi.listAll()
      setTasks(response.data)
    } catch (error: any) {
      message.error('Failed to fetch tasks: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const deleteTask = async (type: string, name: string) => {
    try {
      switch (type) {
        case 'devtasks':
          await devTaskApi.delete(name)
          break
        case 'inferencetasks':
          await inferenceTaskApi.delete(name)
          break
        case 'traintasks':
          await trainTaskApi.delete(name)
          break
        case 'finetunetasks':
          await fineTuneTaskApi.delete(name)
          break
        case 'evaltasks':
          await evalTaskApi.delete(name)
          break
      }
      message.success('Task deleted successfully')
      await refresh()
    } catch (error: any) {
      message.error('Failed to delete task: ' + error.message)
    }
  }

  useEffect(() => {
    refresh()
    const interval = setInterval(refresh, 10000)
    return () => clearInterval(interval)
  }, [])

  return (
    <TaskContext.Provider value={{ tasks, loading, refresh, deleteTask }}>
      {children}
    </TaskContext.Provider>
  )
}
