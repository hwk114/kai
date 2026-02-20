import React, { useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { Card, Typography, Form, Input, Select, Button, message, Space } from 'antd'
import { devTaskApi, inferenceTaskApi, trainTaskApi, fineTuneTaskApi, evalTaskApi } from '@/api'

const { Title } = Typography

const typeConfigs: Record<string, { title: string; frameworks: { label: string; value: string }[] }> = {
  dev: {
    title: 'Create Dev Task',
    frameworks: [
      { label: 'CodeServer', value: 'codeserver' },
      { label: 'Jupyter', value: 'jupyter' },
      { label: 'noVNC', value: 'novnc' },
    ],
  },
  inference: {
    title: 'Create Inference Task',
    frameworks: [
      { label: 'VLLM', value: 'vllm' },
      { label: 'LlamaCpp', value: 'llamaCpp' },
      { label: 'TGI', value: 'tgi' },
    ],
  },
  train: {
    title: 'Create Train Task',
    frameworks: [
      { label: 'PyTorch', value: 'pytorch' },
      { label: 'TensorFlow', value: 'tensorflow' },
    ],
  },
  finetune: {
    title: 'Create FineTune Task',
    frameworks: [
      { label: 'LoRA', value: 'lora' },
      { label: 'LlamaFactory', value: 'llamafactory' },
    ],
  },
  eval: {
    title: 'Create Eval Task',
    frameworks: [
      { label: 'OpenCompass', value: 'opencompass' },
      { label: 'LM-Eval', value: 'lmEval' },
    ],
  },
}

const apis: Record<string, any> = {
  dev: devTaskApi,
  inference: inferenceTaskApi,
  train: trainTaskApi,
  finetune: fineTuneTaskApi,
  eval: evalTaskApi,
}

const CreateTaskPage: React.FC = () => {
  const { type } = useParams<{ type: string }>()
  const navigate = useNavigate()
  const [loading, setLoading] = useState(false)
  const [form] = Form.useForm()

  const config = typeConfigs[type || ''] || typeConfigs.dev

  const handleSubmit = async (values: any) => {
    if (!type) return
    try {
      setLoading(true)

      const payload: any = {
        name: values.name,
        namespace: values.namespace || 'default',
      }

      if (type === 'dev') {
        payload[values.framework] = {}
      } else if (type === 'inference') {
        payload.model = values.model
        payload[values.framework] = { modelPath: values.modelPath }
      } else if (type === 'train') {
        payload[values.framework] = { scriptPath: values.scriptPath }
      } else if (type === 'finetune') {
        payload[values.framework] = {
          modelPath: values.modelPath,
          trainData: values.trainData,
          outputDir: values.outputDir,
        }
      } else if (type === 'eval') {
        payload[values.framework] = {}
      }

      await apis[type].create(payload)
      message.success('Task created successfully')
      navigate(`/${type}tasks`)
    } catch (error: any) {
      message.error('Failed to create task: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <Title level={4}>{config.title}</Title>
      <Card style={{ maxWidth: 600 }}>
        <Form form={form} layout="vertical" onFinish={handleSubmit} initialValues={{ namespace: 'default' }}>
          <Form.Item name="name" label="Name" rules={[{ required: true, message: 'Please enter task name' }]}>
            <Input placeholder="task-name" />
          </Form.Item>
          <Form.Item name="namespace" label="Namespace">
            <Input placeholder="default" />
          </Form.Item>
          <Form.Item name="framework" label="Framework" rules={[{ required: true, message: 'Please select framework' }]}>
            <Select options={config.frameworks} placeholder="Select framework" />
          </Form.Item>
          {type === 'inference' && (
            <Form.Item name="model" label="Model" rules={[{ required: true, message: 'Please enter model' }]}>
              <Input placeholder="hf://model/name" />
            </Form.Item>
          )}
          {(type === 'inference' || type === 'finetune') && (
            <Form.Item name="modelPath" label="Model Path">
              <Input placeholder="/models/model-name" />
            </Form.Item>
          )}
          {type === 'train' && (
            <Form.Item name="scriptPath" label="Script Path">
              <Input placeholder="/scripts/train.py" />
            </Form.Item>
          )}
          {type === 'finetune' && (
            <>
              <Form.Item name="trainData" label="Train Data">
                <Input placeholder="/data/train.jsonl" />
              </Form.Item>
              <Form.Item name="outputDir" label="Output Directory">
                <Input placeholder="/output" />
              </Form.Item>
            </>
          )}
          <Form.Item>
            <Space>
              <Button type="primary" htmlType="submit" loading={loading}>
                Create
              </Button>
              <Button onClick={() => navigate(-1)}>Cancel</Button>
            </Space>
          </Form.Item>
        </Form>
      </Card>
    </div>
  )
}

export default CreateTaskPage
