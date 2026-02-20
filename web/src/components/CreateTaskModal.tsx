import React, { useState } from 'react'
import { Modal, Form, Input, Select, InputNumber, Button, message } from 'antd'
import { PlusOutlined } from '@ant-design/icons'
import { devTaskApi, inferenceTaskApi, trainTaskApi, fineTuneTaskApi, evalTaskApi } from '@/api'

interface CreateTaskModalProps {
  type: 'dev' | 'inference' | 'train' | 'finetune' | 'eval'
  onSuccess: () => void
}

const CreateTaskModal: React.FC<CreateTaskModalProps> = ({ type, onSuccess }) => {
  const [open, setOpen] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form] = Form.useForm()

  const getTypeConfig = () => {
    switch (type) {
      case 'dev':
        return {
          title: 'Create Dev Task',
          frameworks: [
            { label: 'CodeServer', value: 'codeserver' },
            { label: 'Jupyter', value: 'jupyter' },
            { label: 'noVNC', value: 'novnc' },
          ],
        }
      case 'inference':
        return {
          title: 'Create Inference Task',
          frameworks: [
            { label: 'VLLM', value: 'vllm' },
            { label: 'LlamaCpp', value: 'llamaCpp' },
            { label: 'TGI', value: 'tgi' },
          ],
        }
      case 'train':
        return {
          title: 'Create Train Task',
          frameworks: [
            { label: 'PyTorch', value: 'pytorch' },
            { label: 'TensorFlow', value: 'tensorflow' },
          ],
        }
      case 'finetune':
        return {
          title: 'Create FineTune Task',
          frameworks: [
            { label: 'LoRA', value: 'lora' },
            { label: 'LlamaFactory', value: 'llamafactory' },
          ],
        }
      case 'eval':
        return {
          title: 'Create Eval Task',
          frameworks: [
            { label: 'OpenCompass', value: 'opencompass' },
            { label: 'LM-Eval', value: 'lmEval' },
          ],
        }
    }
  }

  const handleSubmit = async () => {
    try {
      const values = await form.validateFields()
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

      const apis: Record<string, any> = {
        dev: devTaskApi,
        inference: inferenceTaskApi,
        train: trainTaskApi,
        finetune: fineTuneTaskApi,
        eval: evalTaskApi,
      }

      await apis[type].create(payload)
      message.success('Task created successfully')
      setOpen(false)
      form.resetFields()
      onSuccess()
    } catch (error: any) {
      message.error('Failed to create task: ' + error.message)
    } finally {
      setLoading(false)
    }
  }

  const config = getTypeConfig()

  return (
    <>
      <Button type="primary" icon={<PlusOutlined />} onClick={() => setOpen(true)}>
        Create Task
      </Button>
      <Modal
        title={config.title}
        open={open}
        onCancel={() => setOpen(false)}
        onOk={handleSubmit}
        confirmLoading={loading}
      >
        <Form form={form} layout="vertical" initialValues={{ namespace: 'default' }}>
          <Form.Item name="name" label="Name" rules={[{ required: true }]}>
            <Input placeholder="task-name" />
          </Form.Item>
          <Form.Item name="namespace" label="Namespace">
            <Input placeholder="default" />
          </Form.Item>
          <Form.Item name="framework" label="Framework" rules={[{ required: true }]}>
            <Select options={config.frameworks} placeholder="Select framework" />
          </Form.Item>
          {type === 'inference' && (
            <Form.Item name="model" label="Model">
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
        </Form>
      </Modal>
    </>
  )
}

export default CreateTaskModal
