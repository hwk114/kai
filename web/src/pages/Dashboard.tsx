import React from 'react'
import { Card, Typography } from 'antd'
import { AppstoreOutlined, CodeOutlined, CloudServerOutlined, RocketOutlined, ExperimentOutlined } from '@ant-design/icons'
import { useTasks } from '@/hooks/useTasks'

const { Title, Text } = Typography

const Dashboard: React.FC = () => {
  const { tasks } = useTasks()

  const stats = [
    {
      title: 'Dev Tasks',
      count: tasks?.devTasks?.length || 0,
      icon: <CodeOutlined style={{ fontSize: 32, color: '#1890ff' }} />,
      color: '#e6f7ff',
    },
    {
      title: 'Inference Tasks',
      count: tasks?.inferenceTasks?.length || 0,
      icon: <CloudServerOutlined style={{ fontSize: 32, color: '#52c41a' }} />,
      color: '#f6ffed',
    },
    {
      title: 'Train Tasks',
      count: tasks?.trainTasks?.length || 0,
      icon: <RocketOutlined style={{ fontSize: 32, color: '#722ed1' }} />,
      color: '#f9f0ff',
    },
    {
      title: 'FineTune Tasks',
      count: tasks?.fineTuneTasks?.length || 0,
      icon: <AppstoreOutlined style={{ fontSize: 32, color: '#fa8c16' }} />,
      color: '#fff7e6',
    },
    {
      title: 'Eval Tasks',
      count: tasks?.evalTasks?.length || 0,
      icon: <ExperimentOutlined style={{ fontSize: 32, color: '#eb2f96' }} />,
      color: '#fff0f6',
    },
  ]

  return (
    <div>
      <Title level={4}>Dashboard</Title>
      <div style={{ display: 'flex', gap: 16, marginBottom: 24, flexWrap: 'wrap' }}>
        {stats.map((stat) => (
          <Card 
            key={stat.title} 
            style={{ minWidth: 180, background: stat.color }}
            bodyStyle={{ display: 'flex', alignItems: 'center', gap: 16 }}
          >
            {stat.icon}
            <div>
              <Text type="secondary">{stat.title}</Text>
              <Title level={3} style={{ margin: 0 }}>{stat.count}</Title>
            </div>
          </Card>
        ))}
      </div>
    </div>
  )
}

export default Dashboard
