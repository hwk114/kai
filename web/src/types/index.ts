export interface TaskStatus {
  phase: string
  message?: string
  podName?: string
  serviceURL?: string
  externalURL?: string
  startTime?: string
  endTime?: string
}

export interface ObjectMeta {
  name: string
  namespace: string
  creationTimestamp?: string
  labels?: Record<string, string>
}

export interface DevTask {
  kind: 'DevTask'
  metadata: ObjectMeta
  spec: {
    codeserver?: {
      image?: string
      port?: number
      routing?: { enabled?: boolean }
    }
    jupyter?: {
      image?: string
      port?: number
      routing?: { enabled?: boolean }
    }
    novnc?: {
      image?: string
      port?: number
      routing?: { enabled?: boolean }
    }
    resources?: ResourceSpec
    volumes?: VolumeSpec[]
  }
  status: TaskStatus
}

export interface InferenceTask {
  kind: 'InferenceTask'
  metadata: ObjectMeta
  spec: {
    model?: string
    engine?: string
    vllm?: { image?: string; modelPath?: string; modelName?: string }
    llamaCpp?: { image?: string; modelPath?: string }
    tgi?: { image?: string; modelPath?: string }
    resources?: ResourceSpec
  }
  status: TaskStatus
}

export interface TrainTask {
  kind: 'TrainTask'
  metadata: ObjectMeta
  spec: {
    pytorch?: { image?: string; scriptPath?: string }
    tensorflow?: { image?: string; scriptPath?: string }
    resources?: ResourceSpec
  }
  status: TaskStatus
}

export interface FineTuneTask {
  kind: 'FineTuneTask'
  metadata: ObjectMeta
  spec: {
    lora?: { image?: string; modelPath?: string; trainData?: string; outputDir?: string }
    llamafactory?: { image?: string; modelPath?: string; trainData?: string; outputDir?: string }
    resources?: ResourceSpec
  }
  status: TaskStatus
}

export interface EvalTask {
  kind: 'EvalTask'
  metadata: ObjectMeta
  spec: {
    opencompass?: { image?: string; datasets?: string[] }
    lmEval?: { image?: string; modelPath?: string; tasks?: string[] }
    resources?: ResourceSpec
  }
  status: TaskStatus
}

export interface ResourceSpec {
  cpu?: string
  memory?: string
  gpu?: string
}

export interface VolumeSpec {
  name: string
  type?: string
  capacity?: string
  mountPath?: string
}

export interface TaskListResponse {
  devTasks: DevTask[]
  inferenceTasks: InferenceTask[]
  trainTasks: TrainTask[]
  fineTuneTasks: FineTuneTask[]
  evalTasks: EvalTask[]
}

export interface TaskList<T> {
  items: T[]
}
