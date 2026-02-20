import React from 'react'
import { BrowserRouter, Routes, Route, Link, useLocation } from 'react-router-dom'
import { Layout, Menu, Typography } from 'antd'
import { HomeOutlined, CodeOutlined, CloudServerOutlined, RocketOutlined, AppstoreOutlined, ExperimentOutlined } from '@ant-design/icons'
import { TaskProvider } from '@/hooks/useTasks'
import Dashboard from '@/pages/Dashboard'
import DevTasksPage from '@/pages/DevTasksPage'
import InferenceTasksPage from '@/pages/InferenceTasksPage'
import TrainTasksPage from '@/pages/TrainTasksPage'
import FineTuneTasksPage from '@/pages/FineTuneTasksPage'
import EvalTasksPage from '@/pages/EvalTasksPage'
import TaskDetailPage from '@/pages/TaskDetailPage'
import CreateTaskPage from '@/pages/CreateTaskPage'

const { Header, Content, Sider } = Layout
const { Title } = Typography

const AppContent: React.FC = () => {
  const location = useLocation()
  
  const menuItems = [
    { key: '/', icon: <HomeOutlined />, label: <Link to="/">Dashboard</Link> },
    { key: '/devtasks', icon: <CodeOutlined />, label: <Link to="/devtasks">Dev Tasks</Link> },
    { key: '/inferencetasks', icon: <CloudServerOutlined />, label: <Link to="/inferencetasks">Inference</Link> },
    { key: '/traintasks', icon: <RocketOutlined />, label: <Link to="/traintasks">Train</Link> },
    { key: '/finetunetasks', icon: <AppstoreOutlined />, label: <Link to="/finetunetasks">FineTune</Link> },
    { key: '/evaltasks', icon: <ExperimentOutlined />, label: <Link to="/evaltasks">Eval</Link> },
  ]

  const getSelectedKey = () => {
    const path = location.pathname
    if (path === '/') return '/'
    if (path.startsWith('/devtasks')) return '/devtasks'
    if (path.startsWith('/inferencetasks')) return '/inferencetasks'
    if (path.startsWith('/traintasks')) return '/traintasks'
    if (path.startsWith('/finetunetasks')) return '/finetunetasks'
    if (path.startsWith('/evaltasks')) return '/evaltasks'
    return '/'
  }

  return (
    <Layout style={{ minHeight: '100vh' }}>
      <Header style={{ display: 'flex', alignItems: 'center', background: '#001529' }}>
        <Title level={4} style={{ color: '#fff', margin: 0, marginRight: 40 }}>
          KAI Platform
        </Title>
      </Header>
      <Layout>
        <Sider width={200} theme="light">
          <Menu
            mode="inline"
            selectedKeys={[getSelectedKey()]}
            items={menuItems}
            style={{ height: '100%', borderRight: 0 }}
          />
        </Sider>
        <Layout style={{ padding: '24px' }}>
          <Content style={{ background: '#fff', padding: 24, borderRadius: 8 }}>
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/devtasks" element={<DevTasksPage />} />
              <Route path="/inferencetasks" element={<InferenceTasksPage />} />
              <Route path="/traintasks" element={<TrainTasksPage />} />
              <Route path="/finetunetasks" element={<FineTuneTasksPage />} />
              <Route path="/evaltasks" element={<EvalTasksPage />} />
              <Route path="/create/:type" element={<CreateTaskPage />} />
              <Route path="/:type/:name" element={<TaskDetailPage />} />
            </Routes>
          </Content>
        </Layout>
      </Layout>
    </Layout>
  )
}

const App: React.FC = () => {
  return (
    <BrowserRouter>
      <TaskProvider>
        <AppContent />
      </TaskProvider>
    </BrowserRouter>
  )
}

export default App
