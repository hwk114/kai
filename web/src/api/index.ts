import axios from 'axios'

const api = axios.create({
  baseURL: '/api/v1',
  timeout: 30000,
})

export const taskApi = {
  listAll: () => api.get('/tasks'),
}

export const devTaskApi = {
  list: () => api.get('/devtasks'),
  get: (name: string) => api.get(`/devtasks/${name}`),
  create: (data: any) => api.post('/devtasks', data),
  delete: (name: string) => api.delete(`/devtasks/${name}`),
  getStatus: (name: string) => api.get(`/devtasks/${name}/status`),
}

export const inferenceTaskApi = {
  list: () => api.get('/inferencetasks'),
  get: (name: string) => api.get(`/inferencetasks/${name}`),
  create: (data: any) => api.post('/inferencetasks', data),
  delete: (name: string) => api.delete(`/inferencetasks/${name}`),
  getStatus: (name: string) => api.get(`/inferencetasks/${name}/status`),
}

export const trainTaskApi = {
  list: () => api.get('/traintasks'),
  get: (name: string) => api.get(`/traintasks/${name}`),
  create: (data: any) => api.post('/traintasks', data),
  delete: (name: string) => api.delete(`/traintasks/${name}`),
  getStatus: (name: string) => api.get(`/traintasks/${name}/status`),
}

export const fineTuneTaskApi = {
  list: () => api.get('/finetunetasks'),
  get: (name: string) => api.get(`/finetunetasks/${name}`),
  create: (data: any) => api.post('/finetunetasks', data),
  delete: (name: string) => api.delete(`/finetunetasks/${name}`),
  getStatus: (name: string) => api.get(`/finetunetasks/${name}/status`),
}

export const evalTaskApi = {
  list: () => api.get('/evaltasks'),
  get: (name: string) => api.get(`/evaltasks/${name}`),
  create: (data: any) => api.post('/evaltasks', data),
  delete: (name: string) => api.delete(`/evaltasks/${name}`),
  getStatus: (name: string) => api.get(`/evaltasks/${name}/status`),
}

export default api
